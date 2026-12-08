/** Helpers for the isotope hub pages (data: src/data/isotopes.ts). */
import { ISOTOPE_HUBS, type Isotope, type IsotopeHub } from '../data/isotopes';
import { elements, slugOf, url, type Element } from './elements';
import { sup } from './units';

const bySymbol = new Map(elements.map((e) => [e.symbol, e]));

export const hubElement = (hub: IsotopeHub): Element => bySymbol.get(hub.symbol)!;

/** /isotopes/krypton */
export const hubPath = (hub: IsotopeHub) => `/isotopes/${slugOf(hubElement(hub))}`;
/** /isotopes/krypton-84 */
export const isotopePath = (hub: IsotopeHub, iso: Isotope) => `${hubPath(hub)}-${iso.mass}`;
/** /isotopes/krypton-84/sds */
export const sdsPath = (hub: IsotopeHub, iso: Isotope) => `${isotopePath(hub, iso)}/sds`;

/** "Krypton-84" (UK element name; wrap in <Spell> where shown). */
export const isotopeName = (hub: IsotopeHub, iso: Isotope) => `${hubElement(hub).name}-${iso.mass}`;
/** "⁸⁴Kr" */
export const isotopeSymbol = (hub: IsotopeHub, iso: Isotope) => `${sup(String(iso.mass))}${hub.symbol}`;
export const neutrons = (hub: IsotopeHub, iso: Isotope) => iso.mass - hubElement(hub).number;

/** Isotope hub for an element, if one exists (used to link element pages to it). */
export const hubFor = (symbol: string) => ISOTOPE_HUBS.find((h) => h.symbol === symbol) ?? null;

/** Every isotope that has its own page. */
export const isotopePages = () => ISOTOPE_HUBS.flatMap((hub) => hub.natural.filter((i) => i.page).map((iso) => ({ hub, iso })));

export const absUrl = (path: string, site: URL | undefined) => new URL(url(path), site).href;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
