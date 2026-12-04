/**
 * Hindi & Hinglish memory tricks for the Learn page.
 *
 * Each set is one sentence; each cue (a word or a sound from it) recalls one
 * element symbol, in table order. `approx` marks cues that only sound like the
 * symbol instead of spelling it. Add new sets here (lanthanides, actinides,
 * period 7) and they appear on /learn automatically.
 */

export interface Cue {
  /** The word or sound from the sentence. */
  word: string;
  symbol: string;
  /** Sound-alike cue rather than a letter-for-letter match. */
  approx?: boolean;
}

export interface MnemonicSet {
  /** URL fragment, e.g. /learn#group-2 */
  id: string;
  /** Short label for the jump navigation. */
  short: string;
  title: string;
  /** Section the set belongs to, used to group the page. */
  section: 'main' | 'transition';
  /** Where the set sits on the table, shown under the element name. */
  place: string;
  sentence: string;
  cues: Cue[];
  note?: string;
}

export const MNEMONIC_SECTIONS = {
  main: { title: 'Main-group elements', blurb: 'Groups 1, 2 and 13 to 18, read top to bottom.' },
  transition: { title: 'Transition series', blurb: 'Groups 3 to 12, read left to right across each period.' },
} as const;

export const MNEMONICS: MnemonicSet[] = [
  {
    id: 'group-1',
    short: 'Group 1',
    title: 'Group 1 – Hydrogen and Alkali Metals',
    section: 'main',
    place: 'Group 1',
    sentence: 'Helina ki Rab se Fariyad',
    cues: [
      { word: 'He', symbol: 'H', approx: true },
      { word: 'li', symbol: 'Li' },
      { word: 'na', symbol: 'Na' },
      { word: 'ki', symbol: 'K' },
      { word: 'Rab', symbol: 'Rb' },
      { word: 'se', symbol: 'Cs', approx: true },
      { word: 'Fariyad', symbol: 'Fr' },
    ],
    note: 'Hydrogen sits in group 1 but is not an alkali metal.',
  },
  {
    id: 'group-2',
    short: 'Group 2',
    title: 'Group 2 – Alkaline Earth Metals',
    section: 'main',
    place: 'Group 2',
    sentence: 'Beta Mange Car Scooter Baap Razi',
    cues: [
      { word: 'Beta', symbol: 'Be' },
      { word: 'Mange', symbol: 'Mg' },
      { word: 'Car', symbol: 'Ca' },
      { word: 'Scooter', symbol: 'Sr' },
      { word: 'Baap', symbol: 'Ba' },
      { word: 'Razi', symbol: 'Ra' },
    ],
  },
  {
    id: 'group-13',
    short: 'Group 13',
    title: 'Group 13 – Boron Family',
    section: 'main',
    place: 'Group 13',
    sentence: 'Bring Aloo Gajar In Thela',
    cues: [
      { word: 'Bring', symbol: 'B' },
      { word: 'Aloo', symbol: 'Al' },
      { word: 'Gajar', symbol: 'Ga' },
      { word: 'In', symbol: 'In' },
      { word: 'Thela', symbol: 'Tl' },
    ],
  },
  {
    id: 'group-14',
    short: 'Group 14',
    title: 'Group 14 – Carbon Family',
    section: 'main',
    place: 'Group 14',
    sentence: 'Kahe Shiv Ji Sune Parvati',
    cues: [
      { word: 'Kahe', symbol: 'C', approx: true },
      { word: 'Shiv', symbol: 'Si' },
      { word: 'Ji', symbol: 'Ge', approx: true },
      { word: 'Sune', symbol: 'Sn' },
      { word: 'Parvati', symbol: 'Pb', approx: true },
    ],
  },
  {
    id: 'group-15',
    short: 'Group 15',
    title: 'Group 15 – Nitrogen Family',
    section: 'main',
    place: 'Group 15',
    sentence: 'Nayi Padosan Ane Se Sab Bigde',
    cues: [
      { word: 'Nayi', symbol: 'N' },
      { word: 'Padosan', symbol: 'P' },
      { word: 'Ane Se', symbol: 'As' },
      { word: 'Sab', symbol: 'Sb' },
      { word: 'Bigde', symbol: 'Bi' },
    ],
  },
  {
    id: 'group-16',
    short: 'Group 16',
    title: 'Group 16 – Oxygen Family',
    section: 'main',
    place: 'Group 16',
    sentence: 'Oos Se Tepo',
    cues: [
      { word: 'Oo', symbol: 'O' },
      { word: 's', symbol: 'S' },
      { word: 'Se', symbol: 'Se' },
      { word: 'Te', symbol: 'Te' },
      { word: 'po', symbol: 'Po' },
    ],
  },
  {
    id: 'group-17',
    short: 'Group 17',
    title: 'Group 17 – Halogens',
    section: 'main',
    place: 'Group 17',
    sentence: 'Fir Kal Bahar Aai Aunty',
    cues: [
      { word: 'Fir', symbol: 'F' },
      { word: 'Kal', symbol: 'Cl', approx: true },
      { word: 'Bahar', symbol: 'Br' },
      { word: 'Aai', symbol: 'I' },
      { word: 'Aunty', symbol: 'At' },
    ],
  },
  {
    id: 'group-18',
    short: 'Group 18',
    title: 'Group 18 – Noble Gases',
    section: 'main',
    place: 'Group 18',
    sentence: 'He Nani Aram Kr Zinda Rahegi',
    cues: [
      { word: 'He', symbol: 'He' },
      { word: 'Nani', symbol: 'Ne' },
      { word: 'Aram', symbol: 'Ar' },
      { word: 'Kr', symbol: 'Kr' },
      { word: 'Zinda', symbol: 'Xe', approx: true },
      { word: 'Rahegi', symbol: 'Rn', approx: true },
    ],
  },
  {
    id: 'period-4',
    short: '3d series',
    title: 'Period 4 – 3d Transition Series',
    section: 'transition',
    place: 'Period 4',
    sentence: 'Suno Tum Vivah Karlo Mujhse, Fir Koi Nahi Kahega Janu',
    cues: [
      { word: 'Suno', symbol: 'Sc', approx: true },
      { word: 'Tum', symbol: 'Ti', approx: true },
      { word: 'Vivah', symbol: 'V' },
      { word: 'Karlo', symbol: 'Cr', approx: true },
      { word: 'Mujhse', symbol: 'Mn', approx: true },
      { word: 'Fir', symbol: 'Fe', approx: true },
      { word: 'Koi', symbol: 'Co', approx: true },
      { word: 'Nahi', symbol: 'Ni' },
      { word: 'Kahega', symbol: 'Cu', approx: true },
      { word: 'Janu', symbol: 'Zn', approx: true },
    ],
    note: 'Several cues are sound-alikes, so say the sentence out loud.',
  },
  {
    id: 'period-5',
    short: '4d series',
    title: 'Period 5 – 4d Transition Series',
    section: 'transition',
    place: 'Period 5',
    sentence: 'Ye Zindagi Nahi Mohabbat Tumhari, Rooh Rooh Padegi Aaj Chandni',
    cues: [
      { word: 'Ye', symbol: 'Y' },
      { word: 'Zindagi', symbol: 'Zr', approx: true },
      { word: 'Nahi', symbol: 'Nb', approx: true },
      { word: 'Mohabbat', symbol: 'Mo' },
      { word: 'Tumhari', symbol: 'Tc', approx: true },
      { word: 'Rooh', symbol: 'Ru', approx: true },
      { word: 'Rooh', symbol: 'Rh' },
      { word: 'Padegi', symbol: 'Pd' },
      { word: 'Aaj', symbol: 'Ag', approx: true },
      { word: 'Chandni', symbol: 'Cd' },
    ],
    note: 'Rooh appears twice: first for ruthenium (Ru), then rhodium (Rh).',
  },
  {
    id: 'period-6',
    short: '5d series',
    title: 'Period 6 – 5d Transition Series',
    section: 'transition',
    place: 'Period 6',
    sentence: 'La Hafta Tau, Warna Re Us Iron Rod Se Pitai Aur Hogi',
    cues: [
      { word: 'La', symbol: 'La' },
      { word: 'Hafta', symbol: 'Hf' },
      { word: 'Tau', symbol: 'Ta' },
      { word: 'Warna', symbol: 'W' },
      { word: 'Re', symbol: 'Re' },
      { word: 'Us', symbol: 'Os', approx: true },
      { word: 'Iron Rod Se', symbol: 'Ir' },
      { word: 'Pitai', symbol: 'Pt' },
      { word: 'Aur', symbol: 'Au' },
      { word: 'Hogi', symbol: 'Hg' },
    ],
  },
];

/**
 * Split a cue word into parts, flagging the letters that spell the symbol
 * (case-insensitive, in order). If the symbol isn't spelled out, only the
 * first letter is flagged: it carries the sound.
 */
export function markCue(word: string, symbol: string): { text: string; hit: boolean }[] {
  const lower = word.toLowerCase();
  const hits = new Set<number>();
  let from = 0;
  for (const ch of symbol.toLowerCase()) {
    const at = lower.indexOf(ch, from);
    if (at === -1) {
      hits.clear();
      break;
    }
    hits.add(at);
    from = at + 1;
  }
  if (hits.size === 0) hits.add(0);
  const parts: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < word.length; i++) {
    const hit = hits.has(i);
    const last = parts.at(-1);
    if (last && last.hit === hit) last.text += word[i];
    else parts.push({ text: word[i], hit });
  }
  return parts;
}
