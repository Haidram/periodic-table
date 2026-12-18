// Cloudflare Worker for periodictablefree.com.
//
// Static pages are served straight from ./dist (see wrangler.jsonc). This script handles legacy
// calculator redirects and /api/*:
//   - /api/contact: the Contact page form. It validates the submission and emails it to
//     CONTACT_TO through Cloudflare Email Routing, then redirects the visitor to
//     /contact/thanks (the email itself is sent in the background).
//   - /api/compound-name: name suggestions from the molar mass calculator, stored in the
//     CORRECTIONS KV namespace for review (see handleCompoundName).
//
// Setup (once):
//   1. Cloudflare dashboard > periodictablefree.com > Email > Email Routing: enable it and
//      verify the inbox you want messages delivered to.
//   2. npx wrangler secret put CONTACT_TO   (that verified inbox; kept out of the repo)
import { EmailMessage } from 'cloudflare:email';

const LIMITS = { name: 100, email: 254, topic: 50, message: 5000 };
const TOPICS = new Set(['Data correction', 'Feature suggestion', 'Bug report', 'Teaching or partnership', 'Other']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: Fetcher, CONTACT_EMAIL: any, CONTACT_TO: string, CONTACT_FROM: string }} env
   * @param {ExecutionContext} ctx
   */
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (
      pathname === '/articles/molar-mass-calculator' ||
      pathname === '/articles/molar-mass-calculator/' ||
      pathname === '/molar-mass-calculator' ||
      pathname === '/molar-mass-calculator/'
    ) {
      return new Response(null, {
        status: 301,
        headers: { Location: 'https://periodictablefree.com/learn/molar-mass-calculator' },
      });
    }
    if (pathname === '/api/contact') return handleContact(request, env, ctx);
    if (pathname === '/api/compound-name') return handleCompoundName(request, env);
    return env.ASSETS.fetch(request);
  },
};

/**
 * Compound name suggestions from the molar mass calculator. Each distinct
 * (formula, suggested name) pair is one KV key; repeats only raise its count, so
 * the review list stays short. The whole record lives in the key's metadata,
 * which lets `scripts/compound-corrections.mjs` read everything with one list call.
 * Nothing here changes the site: approved names are added to src/data/compounds.ts by hand.
 * No personal data is stored (no IP, no email).
 */
const NAME_LIMITS = { formula: 120, name: 100, note: 300 };
const FORMULA_RE = /^[A-Za-z0-9()[\]·]+$/;
const NAME_RE = /^[\p{L}\p{N} ()[\],'’\-–+·]+$/u;

async function handleCompoundName(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  }
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false, error: 'Forbidden' }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Bad request' }, 400);
  }
  const field = (k) => String(body?.[k] ?? '').trim().replace(/\s+/g, ' ');

  // Honeypot: pretend it worked.
  if (field('website')) return json({ ok: true });

  const formula = field('formula').replace(/\s+/g, '');
  const current = field('current').slice(0, NAME_LIMITS.name);
  const name = field('name');
  const note = field('note').slice(0, NAME_LIMITS.note);

  if (!formula || formula.length > NAME_LIMITS.formula || !FORMULA_RE.test(formula)) {
    return json({ ok: false, error: 'That formula could not be read.' }, 400);
  }
  if (!name || name.length > NAME_LIMITS.name || !NAME_RE.test(name)) {
    return json({ ok: false, error: 'Please enter a compound name using letters, numbers, brackets and hyphens only.' }, 400);
  }
  if (/https?:|www\.|@/i.test(name + ' ' + note)) {
    return json({ ok: false, error: 'Please leave out links and email addresses.' }, 400);
  }
  if (current && current.toLowerCase() === name.toLowerCase()) {
    return json({ ok: false, error: 'That is the name already shown.' }, 400);
  }
  if (!env.CORRECTIONS) {
    console.error('CORRECTIONS KV namespace is not bound');
    return json({ ok: false, error: 'Suggestions are not available right now. Please try again later.' }, 503);
  }

  const key = `name:${formula}|${name.toLowerCase()}`;
  const today = new Date().toISOString().slice(0, 10);
  const { metadata } = await env.CORRECTIONS.getWithMetadata(key);
  const record = metadata
    ? { ...metadata, count: (metadata.count ?? 1) + 1, last: today, note: metadata.note || note }
    : { formula, current, name, note, count: 1, first: today, last: today };
  // Metadata is limited to 1024 bytes; the field limits above keep a record well under it.
  await env.CORRECTIONS.put(key, '', { metadata: record });
  return json({ ok: true });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

async function handleContact(request, env, ctx) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  // Only accept posts from our own pages.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return text('Forbidden', 403);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return text('Bad Request', 400);
  }
  const field = (k) => String(form.get(k) ?? '').trim();

  const thanks = Response.redirect(new URL('/contact/thanks', request.url).toString(), 303);

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (field('bot-field')) return thanks;

  const name = field('name');
  const email = field('email');
  const topic = TOPICS.has(field('topic')) ? field('topic') : 'Other';
  const message = field('message');

  if (!name || !email || !message) return text('Please fill in your name, email and message, then try again.', 400);
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return text('Your message is too long. Please shorten it and try again.', 400);
  }
  if (!EMAIL_RE.test(email)) return text('Please enter a valid email address and try again.', 400);

  if (!env.CONTACT_TO) {
    console.error('CONTACT_TO secret is not set');
    return text('Sorry, the contact form is not available right now. Please try again later.', 503);
  }

  const raw = buildMime({
    from: env.CONTACT_FROM,
    to: env.CONTACT_TO,
    replyTo: email,
    subject: `[Contact] ${topic}: ${name}`,
    body: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}\n`,
    domain: env.CONTACT_FROM.split('@')[1],
  });

  // Delivery through Email Routing takes several seconds, so send in the background
  // and redirect right away. A failed send is only logged; the visitor still sees thanks.
  ctx.waitUntil(
    env.CONTACT_EMAIL.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, raw)).catch((err) => {
      console.error('Contact email failed:', err);
    }),
  );

  return thanks;
}

function text(body, status) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

/** Strip line breaks so visitor input can't inject extra email headers. */
const oneLine = (s) => s.replace(/[\r\n]+/g, ' ');

/** RFC 2047 encoded-word, so names and topics with non-ASCII characters survive. */
const encodeHeader = (s) => `=?UTF-8?B?${base64(oneLine(s))}?=`;

function base64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function buildMime({ from, to, replyTo, subject, body, domain }) {
  const headers = [
    `From: "Periodic Table Contact Form" <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${oneLine(replyTo)}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
  ];
  const encoded = base64(body).replace(/.{76}/g, '$&\r\n');
  return `${headers.join('\r\n')}\r\n\r\n${encoded}\r\n`;
}
