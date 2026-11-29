/**
 * Top producing countries and their approximate share (%) of world production.
 *
 * Based on recent public summaries (USGS Mineral Commodity Summaries, World
 * Nuclear Association for uranium), mostly 2023 figures. Shares are rounded
 * and approximate; they move year to year. Elements without an entry fall back
 * to the single `producer` field (e.g. gases extracted from air, synthetics,
 * or elements without reliable country-level data).
 */

export interface Supply {
  /** What the share is measured on, e.g. "Mine production". */
  basis: string;
  shares: [country: string, percent: number][];
}

const REE: Supply = {
  basis: 'Rare-earth mine production (all rare earths combined)',
  shares: [['China', 69], ['United States', 12], ['Myanmar', 11], ['Australia', 5], ['Thailand', 2]],
};

const PGM_MINOR: Supply = {
  basis: 'By-product of platinum-group metal mining (approx.)',
  shares: [['South Africa', 80], ['Russia', 10], ['Zimbabwe', 6], ['Canada', 2], ['United States', 1]],
};

// prettier-ignore
export const supply: Record<string, Supply> = {
  He: { basis: 'Helium production', shares: [['United States', 46], ['Qatar', 37], ['Algeria', 6], ['Russia', 5]] },
  Li: { basis: 'Mine production', shares: [['Australia', 48], ['Chile', 24], ['China', 18], ['Argentina', 5], ['Brazil', 3]] },
  Be: { basis: 'Mine production', shares: [['United States', 66], ['China', 26], ['Mozambique', 7], ['Brazil', 1]] },
  B: { basis: 'Boron mineral production', shares: [['Türkiye', 60], ['United States', 20], ['Chile', 7], ['Argentina', 5], ['Russia', 3]] },
  C: { basis: 'Natural graphite mine production', shares: [['China', 77], ['Madagascar', 6], ['Mozambique', 6], ['Brazil', 5], ['South Korea', 2]] },
  F: { basis: 'Fluorspar mine production', shares: [['China', 60], ['Mexico', 13], ['Mongolia', 9], ['South Africa', 4], ['Vietnam', 2]] },
  Na: { basis: 'Salt production', shares: [['China', 19], ['United States', 15], ['India', 11], ['Germany', 5], ['Australia', 4]] },
  Mg: { basis: 'Magnesium metal production', shares: [['China', 89], ['Russia', 5], ['Israel', 2], ['Kazakhstan', 2], ['Brazil', 2]] },
  Al: { basis: 'Primary aluminium smelting', shares: [['China', 59], ['India', 6], ['Russia', 5], ['Canada', 4], ['United Arab Emirates', 4]] },
  Si: { basis: 'Silicon production', shares: [['China', 79], ['Russia', 6], ['Brazil', 4], ['Norway', 4], ['United States', 3]] },
  P: { basis: 'Phosphate rock mine production', shares: [['China', 41], ['Morocco', 16], ['United States', 9], ['Russia', 6], ['Jordan', 5]] },
  S: { basis: 'Sulfur production', shares: [['China', 24], ['United States', 10], ['Saudi Arabia', 9], ['Russia', 9], ['United Arab Emirates', 7]] },
  K: { basis: 'Potash mine production', shares: [['Canada', 33], ['Russia', 17], ['China', 15], ['Belarus', 10], ['Israel', 6]] },
  Ca: { basis: 'Lime production', shares: [['China', 72], ['United States', 4], ['India', 4], ['Russia', 3], ['Brazil', 2]] },
  Ti: { basis: 'Titanium sponge production', shares: [['China', 67], ['Japan', 14], ['Russia', 9], ['Kazakhstan', 5], ['Saudi Arabia', 4]] },
  V: { basis: 'Mine production', shares: [['China', 66], ['Russia', 19], ['South Africa', 8], ['Brazil', 5]] },
  Cr: { basis: 'Chromite mine production', shares: [['South Africa', 44], ['Türkiye', 17], ['Kazakhstan', 16], ['India', 10], ['Finland', 6]] },
  Mn: { basis: 'Mine production', shares: [['South Africa', 37], ['Gabon', 23], ['Australia', 15], ['China', 5], ['Ghana', 4]] },
  Fe: { basis: 'Iron ore mine production', shares: [['Australia', 38], ['Brazil', 17], ['China', 11], ['India', 11], ['Russia', 4]] },
  Co: { basis: 'Mine production', shares: [['DR Congo', 74], ['Indonesia', 7], ['Russia', 4], ['Australia', 2], ['Philippines', 2]] },
  Ni: { basis: 'Mine production', shares: [['Indonesia', 50], ['Philippines', 11], ['New Caledonia', 6], ['Russia', 6], ['Canada', 5]] },
  Cu: { basis: 'Mine production', shares: [['Chile', 23], ['Peru', 12], ['DR Congo', 11], ['China', 8], ['United States', 5]] },
  Zn: { basis: 'Mine production', shares: [['China', 33], ['Peru', 12], ['Australia', 9], ['India', 7], ['United States', 6]] },
  Ga: { basis: 'Primary gallium production', shares: [['China', 98], ['Russia', 1], ['Japan', 1]] },
  Y: REE,
  Zr: { basis: 'Zircon mine production', shares: [['Australia', 33], ['South Africa', 20], ['Mozambique', 10], ['China', 9], ['Senegal', 7]] },
  Nb: { basis: 'Mine production', shares: [['Brazil', 92], ['Canada', 7]] },
  Mo: { basis: 'Mine production', shares: [['China', 42], ['Chile', 14], ['Peru', 13], ['United States', 13], ['Mexico', 6]] },
  Ru: PGM_MINOR,
  Rh: PGM_MINOR,
  Pd: { basis: 'Mine production', shares: [['Russia', 40], ['South Africa', 34], ['Canada', 8], ['Zimbabwe', 7], ['United States', 6]] },
  Ag: { basis: 'Mine production', shares: [['Mexico', 24], ['China', 13], ['Peru', 12], ['Chile', 5], ['Poland', 5]] },
  Cd: { basis: 'Refinery production', shares: [['China', 38], ['South Korea', 16], ['Japan', 7], ['Canada', 6], ['Mexico', 5]] },
  In: { basis: 'Refinery production', shares: [['China', 59], ['South Korea', 21], ['Japan', 7], ['Canada', 5], ['France', 3]] },
  Sn: { basis: 'Mine production', shares: [['China', 24], ['Indonesia', 18], ['Myanmar', 11], ['Peru', 9], ['DR Congo', 7]] },
  Sb: { basis: 'Mine production', shares: [['China', 48], ['Tajikistan', 25], ['Russia', 6], ['Myanmar', 5], ['Australia', 3]] },
  I: { basis: 'Iodine production', shares: [['Chile', 64], ['Japan', 29], ['Turkmenistan', 2]] },
  La: REE, Ce: REE, Pr: REE, Nd: REE, Sm: REE, Eu: REE, Gd: REE, Tb: REE,
  Dy: REE, Ho: REE, Er: REE, Tm: REE, Yb: REE, Lu: REE,
  Ta: { basis: 'Mine production', shares: [['DR Congo', 41], ['Rwanda', 17], ['Brazil', 17], ['Nigeria', 9], ['China', 4]] },
  W: { basis: 'Mine production', shares: [['China', 81], ['Vietnam', 4], ['Russia', 3], ['Bolivia', 2], ['Rwanda', 2]] },
  Re: { basis: 'Mine production', shares: [['Chile', 50], ['United States', 16], ['Poland', 15], ['Uzbekistan', 8], ['China', 5]] },
  Os: PGM_MINOR,
  Ir: PGM_MINOR,
  Pt: { basis: 'Mine production', shares: [['South Africa', 70], ['Russia', 12], ['Zimbabwe', 9], ['Canada', 3], ['United States', 1]] },
  Au: { basis: 'Mine production', shares: [['China', 12], ['Australia', 10], ['Russia', 10], ['Canada', 7], ['United States', 6]] },
  Hg: { basis: 'Mine production', shares: [['China', 85], ['Tajikistan', 6], ['Mexico', 3]] },
  Pb: { basis: 'Mine production', shares: [['China', 43], ['Australia', 10], ['Mexico', 6], ['United States', 6], ['Peru', 6]] },
  Bi: { basis: 'Refinery production', shares: [['China', 80], ['Laos', 12], ['South Korea', 6], ['Japan', 3]] },
  U: { basis: 'Uranium mine production', shares: [['Kazakhstan', 39], ['Canada', 14], ['Namibia', 11], ['Australia', 9], ['Uzbekistan', 7]] },
};
