/**
 * Common charges (oxidation states) per element, most common first.
 *
 * Main-group and common transition-metal states follow standard chemistry
 * references (IUPAC / Greenwood & Earnshaw "important" states). Noble gases are
 * listed as 0 (with xenon/krypton/radon compounds where known). Rf–Hs come from
 * single-atom chemistry experiments; heavier elements have no confirmed
 * chemistry, so they are `null` (unknown).
 */

// prettier-ignore
export const charges: Record<string, number[] | null> = {
  H: [1, -1], He: [0], Li: [1], Be: [2], B: [3], C: [4, -4], N: [-3, 5, 3], O: [-2], F: [-1], Ne: [0],
  Na: [1], Mg: [2], Al: [3], Si: [4, -4], P: [5, 3, -3], S: [-2, 6, 4], Cl: [-1, 1, 5, 7], Ar: [0],
  K: [1], Ca: [2], Sc: [3], Ti: [4, 3], V: [5, 4, 3], Cr: [3, 6], Mn: [2, 4, 7], Fe: [3, 2], Co: [2, 3],
  Ni: [2], Cu: [2, 1], Zn: [2], Ga: [3], Ge: [4, 2], As: [3, 5, -3], Se: [-2, 4, 6], Br: [-1, 1, 5], Kr: [0, 2],
  Rb: [1], Sr: [2], Y: [3], Zr: [4], Nb: [5], Mo: [6, 4], Tc: [7, 4], Ru: [3, 4], Rh: [3], Pd: [2, 4],
  Ag: [1], Cd: [2], In: [3], Sn: [4, 2], Sb: [3, 5, -3], Te: [-2, 4, 6], I: [-1, 1, 5, 7], Xe: [0, 2, 4, 6],
  Cs: [1], Ba: [2], La: [3], Ce: [3, 4], Pr: [3], Nd: [3], Pm: [3], Sm: [3, 2], Eu: [3, 2], Gd: [3],
  Tb: [3, 4], Dy: [3], Ho: [3], Er: [3], Tm: [3], Yb: [3, 2], Lu: [3], Hf: [4], Ta: [5], W: [6, 4],
  Re: [7, 4], Os: [4, 8], Ir: [3, 4], Pt: [2, 4], Au: [3, 1], Hg: [2, 1], Tl: [1, 3], Pb: [2, 4], Bi: [3],
  Po: [4, 2], At: [-1, 1], Rn: [0, 2], Fr: [1], Ra: [2], Ac: [3], Th: [4], Pa: [5], U: [6, 4], Np: [5],
  Pu: [4], Am: [3], Cm: [3], Bk: [3, 4], Cf: [3], Es: [3], Fm: [3], Md: [3, 2], No: [2], Lr: [3],
  Rf: [4], Db: [5], Sg: [6], Bh: [7], Hs: [8],
  Mt: null, Ds: null, Rg: null, Cn: null, Nh: null, Fl: null, Mc: null, Lv: null, Ts: null, Og: null,
};

/** "+3", "−2" or "0" (with a true minus sign). */
export const formatCharge = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

export const formatCharges = (list: number[] | null | undefined) => (list?.length ? list.map(formatCharge).join(', ') : 'Unknown');

/** Legend steps for the Charge view: most common charge, −3 … +8. */
export const CHARGE_STEPS = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Background for a cell coloured by its most common charge. Anions blue, cations orange, 0 neutral. */
export function chargeColor(n: number | null | undefined): string | null {
  if (n === null || n === undefined) return null;
  if (n === 0) return 'var(--color-hairline)';
  const pct = n < 0 ? 14 + (-n - 1) * 14 : 12 + (n - 1) * 6;
  return `color-mix(in srgb, ${n < 0 ? 'var(--color-link)' : 'var(--color-warning)'} ${pct}%, var(--color-elevated))`;
}
