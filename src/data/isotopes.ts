/**
 * Isotope hubs (SEO article pack, article 3): one hub per element at
 * /isotopes/{element}, a page per searched isotope at /isotopes/{element}-{mass},
 * and a safety data summary at /isotopes/{element}-{mass}/sds.
 *
 * Add an element by adding an entry here; the pages are built from this data.
 * Atomic masses and abundances: IUPAC CIAAW isotopic compositions / AME2020.
 *
 * Safety summaries are our own short summaries of the hazards. They are not a
 * supplier's SDS and must not be copied from one. Link to the supplier's official
 * SDS with `sds.supplierUrl` once you have one you are allowed to link.
 */

export interface Isotope {
  /** Mass number. */
  mass: number;
  /** Atomic mass in u, as printed. */
  atomicMass: string;
  /** Natural abundance, % (as printed), or null for isotopes not found in nature in measurable amounts. */
  abundance: string | null;
  /** Short stability text for the table. */
  stability: string;
  /** Nuclear spin and parity, as printed (e.g. "0+", "9/2+"). */
  spin?: string;
  /** Builds /isotopes/{element}-{mass} (and its /sds page) when set. */
  page?: {
    /** Exact <title> for the isotope page. */
    titleTag: string;
    description: string;
    /** Opening paragraph; answers "what is it" in the first two sentences. */
    intro: string;
    uses: string[];
  };
}

export interface SdsSection {
  title: string;
  text: string;
}

export interface IsotopeHub {
  /** Element symbol, e.g. 'Kr'. */
  symbol: string;
  titleTag: string;
  description: string;
  h1: string;
  published: string;
  intro: string;
  natural: Isotope[];
  radioactive: { label: string; text: string }[];
  uses: { label: string; text: string }[];
  sds: {
    /** Heading and intro of the hub's safety summary. */
    heading: string;
    /** Opening of each /sds page; {isotope} becomes the isotope's name. */
    lead: string;
    intro: string;
    points: { label: string; text: string }[];
    /** 16 GHS sections for the /sds page. */
    sections: SdsSection[];
    /** The supplier's official SDS, when you have a link you may use. */
    supplierUrl?: string;
  };
}

export const ISOTOPE_HUBS: IsotopeHub[] = [
  {
    symbol: 'Kr',
    titleTag: 'Krypton Isotopes: Mass, Abundance, Half-Life & SDS',
    description: 'All isotopes of krypton (Kr-78 to Kr-86) with atomic mass, natural abundance, neutrons, half-life and safety data sheets.',
    h1: 'Isotopes of Krypton',
    published: '2026-12-09',
    intro:
      'Krypton (Kr, atomic number 36) has six isotopes that occur in nature. Every krypton atom has 36 protons; the isotopes differ only in their number of neutrons. Krypton-84 is the most common, making up about 57% of natural krypton. Krypton’s standard atomic weight, 83.798, is the average of these isotopes weighted by abundance.',
    natural: [
      { mass: 78, atomicMass: '77.92036', abundance: '0.355', stability: 'Effectively stable (decay half-life ~9 × 10²¹ years)', spin: '0+' },
      { mass: 80, atomicMass: '79.91638', abundance: '2.286', stability: 'Stable', spin: '0+' },
      { mass: 82, atomicMass: '81.91348', abundance: '11.593', stability: 'Stable', spin: '0+' },
      { mass: 83, atomicMass: '82.91413', abundance: '11.500', stability: 'Stable', spin: '9/2+' },
      {
        mass: 84,
        atomicMass: '83.91150',
        abundance: '56.987',
        stability: 'Stable',
        spin: '0+',
        page: {
          titleTag: 'Krypton-84 (⁸⁴Kr): Properties, Abundance & SDS',
          description:
            'Krypton-84 (⁸⁴Kr): 36 protons, 48 neutrons, atomic mass 83.91150 u. Stable, and 56.987% of natural krypton. Properties, uses and safety data.',
          intro:
            'Krypton-84 (⁸⁴Kr) is the most common isotope of krypton, making up 56.987% of natural krypton. It is stable: each atom has 36 protons and 48 neutrons, and it does not decay.',
          uses: [
            'Krypton-84 is the reference isotope for krypton in noble-gas geochemistry: the other krypton isotopes are measured as ratios to it, such as ⁸⁶Kr/⁸⁴Kr.',
            'Because it is so abundant, most of the krypton in lighting and insulated window glazing is krypton-84.',
            'Enriched krypton-84 is sold as a compressed gas for research.',
          ],
        },
      },
      { mass: 86, atomicMass: '85.91061', abundance: '17.279', stability: 'Stable', spin: '0+' },
    ],
    radioactive: [
      {
        label: 'Krypton-85',
        text: 'has a half-life of about 10.7 years and decays by beta emission. It is released by nuclear fuel reprocessing and is used in leak detection.',
      },
      {
        label: 'Krypton-81',
        text: 'has a half-life of about 229,000 years. It forms in the upper atmosphere and is used to date very old groundwater and ice.',
      },
    ],
    uses: [
      { label: 'Krypton-83', text: 'has a nuclear spin, so researchers use it in NMR and in experimental lung MRI.' },
      {
        label: 'Krypton-82',
        text: 'is the target for making rubidium-81, the parent of the krypton-81m generators used in lung ventilation scans.',
      },
      {
        label: 'Krypton-86',
        text: 'once defined the metre: from 1960 to 1983, the metre was based on the wavelength of orange light it emits.',
      },
    ],
    sds: {
      heading: 'Safety data (SDS) summary for krypton gas',
      lead: '{isotope} is a stable, non-radioactive isotope supplied as a compressed gas. Its only hazards are the pressure in the cylinder and, in enclosed spaces, the risk of suffocation as it pushes out oxygen.',
      intro: 'Enriched krypton isotopes are supplied as compressed gas and share the hazards of natural krypton:',
      points: [
        { label: 'GHS classification', text: 'Gas under pressure (H280: contains gas under pressure; may explode if heated).' },
        { label: 'Main hazard', text: 'simple asphyxiant. In enclosed spaces it can push out oxygen without warning.' },
        { label: 'Handling', text: 'use in well-ventilated areas, secure cylinders upright, and keep them away from heat.' },
        {
          label: 'Not radioactive',
          text: 'the stable isotopes (Kr-78 to Kr-86) are not radioactive. Krypton-85 is, and needs a separate SDS and radiation controls.',
        },
      ],
      sections: [
        { title: 'Identification', text: 'Krypton-84, enriched (Kr), supplied as a compressed gas for research and laboratory use.' },
        { title: 'Hazard identification', text: 'Gas under pressure (GHS04), signal word Warning, H280: contains gas under pressure; may explode if heated. Can displace oxygen and cause rapid suffocation.' },
        { title: 'Composition', text: 'Krypton enriched in krypton-84. The exact enrichment is stated on the supplier’s certificate.' },
        { title: 'First aid', text: 'Inhalation: move the person to fresh air and keep them warm and at rest; give oxygen or start rescue breathing if needed, and get medical help. No skin or eye effects from the gas.' },
        { title: 'Fire-fighting', text: 'Krypton does not burn. Cool cylinders exposed to fire with water spray from a safe distance, as they may burst when heated.' },
        { title: 'Accidental release', text: 'Leave the area and ventilate it. Stop the leak if it is safe to do so, and check the oxygen level before going back in.' },
        { title: 'Handling and storage', text: 'Use a suitable pressure regulator. Store cylinders upright, secured, in a cool, well-ventilated place below 50 °C, away from heat.' },
        { title: 'Exposure controls/PPE', text: 'No occupational exposure limit; it is a simple asphyxiant. Use good ventilation or an oxygen monitor, safety glasses, and gloves for handling cylinders.' },
        { title: 'Physical and chemical properties', text: 'Colourless, odourless gas. Boiling point −153.2 °C, density 3.749 g/L at 0 °C and 1 atm (about 2.9 times as dense as air).' },
        { title: 'Stability and reactivity', text: 'Chemically inert and stable under normal conditions. The only hazard is the pressure in the cylinder.' },
        { title: 'Toxicology', text: 'Not toxic. At high concentrations it causes harm only by lowering the oxygen level.' },
        { title: 'Ecology', text: 'No known effects on the environment. Krypton is a natural part of air.' },
        { title: 'Disposal', text: 'Return cylinders to the supplier. Do not vent large amounts in enclosed spaces.' },
        { title: 'Transport', text: 'UN1056, Krypton, compressed; hazard class 2.2 (non-flammable, non-toxic gas).' },
        { title: 'Regulatory', text: 'Krypton: CAS 7439-90-9, EC 231-098-5. Check the rules that apply where you are.' },
        { title: 'Other information', text: 'This is a summary of the hazards, not a supplier’s safety data sheet. Always follow the SDS supplied with your cylinder.' },
      ],
    },
  },
];

/**
 * Elements whose isotopes people search for (Search Console, Dec 2026) but that have
 * no hub page yet. Listed on /isotopes with their natural isotopes, unlinked.
 * Move an element to ISOTOPE_HUBS (with full data) to give it its own page.
 * Abundances: IUPAC CIAAW representative isotopic compositions, % of atoms.
 */
export interface IsotopeSummary {
  symbol: string;
  natural: { mass: number; abundance: string }[];
}

export const PLANNED_HUBS: IsotopeSummary[] = [
  { symbol: 'Sn', natural: [{ mass: 112, abundance: '0.97' }, { mass: 114, abundance: '0.66' }, { mass: 115, abundance: '0.34' }, { mass: 116, abundance: '14.54' }, { mass: 117, abundance: '7.68' }, { mass: 118, abundance: '24.22' }, { mass: 119, abundance: '8.59' }, { mass: 120, abundance: '32.58' }, { mass: 122, abundance: '4.63' }, { mass: 124, abundance: '5.79' }] },
  { symbol: 'Xe', natural: [{ mass: 124, abundance: '0.095' }, { mass: 126, abundance: '0.089' }, { mass: 128, abundance: '1.910' }, { mass: 129, abundance: '26.401' }, { mass: 130, abundance: '4.071' }, { mass: 131, abundance: '21.232' }, { mass: 132, abundance: '26.909' }, { mass: 134, abundance: '10.436' }, { mass: 136, abundance: '8.857' }] },
  { symbol: 'Nd', natural: [{ mass: 142, abundance: '27.152' }, { mass: 143, abundance: '12.174' }, { mass: 144, abundance: '23.798' }, { mass: 145, abundance: '8.293' }, { mass: 146, abundance: '17.189' }, { mass: 148, abundance: '5.756' }, { mass: 150, abundance: '5.638' }] },
  { symbol: 'Sm', natural: [{ mass: 144, abundance: '3.07' }, { mass: 147, abundance: '14.99' }, { mass: 148, abundance: '11.24' }, { mass: 149, abundance: '13.82' }, { mass: 150, abundance: '7.38' }, { mass: 152, abundance: '26.75' }, { mass: 154, abundance: '22.75' }] },
  { symbol: 'Dy', natural: [{ mass: 156, abundance: '0.056' }, { mass: 158, abundance: '0.095' }, { mass: 160, abundance: '2.329' }, { mass: 161, abundance: '18.889' }, { mass: 162, abundance: '25.475' }, { mass: 163, abundance: '24.896' }, { mass: 164, abundance: '28.260' }] },
  { symbol: 'Yb', natural: [{ mass: 168, abundance: '0.123' }, { mass: 170, abundance: '2.982' }, { mass: 171, abundance: '14.09' }, { mass: 172, abundance: '21.68' }, { mass: 173, abundance: '16.103' }, { mass: 174, abundance: '32.026' }, { mass: 176, abundance: '12.996' }] },
  { symbol: 'Hf', natural: [{ mass: 174, abundance: '0.16' }, { mass: 176, abundance: '5.26' }, { mass: 177, abundance: '18.60' }, { mass: 178, abundance: '27.28' }, { mass: 179, abundance: '13.62' }, { mass: 180, abundance: '35.08' }] },
  { symbol: 'Os', natural: [{ mass: 184, abundance: '0.02' }, { mass: 186, abundance: '1.59' }, { mass: 187, abundance: '1.96' }, { mass: 188, abundance: '13.24' }, { mass: 189, abundance: '16.15' }, { mass: 190, abundance: '26.26' }, { mass: 192, abundance: '40.78' }] },
  { symbol: 'Ir', natural: [{ mass: 191, abundance: '37.3' }, { mass: 193, abundance: '62.7' }] },
];

/**
 * Well-known isotopes of other elements, shown as a table on /isotopes ("Other common
 * isotopes"). Half-lives: NUBASE2020 (rounded); abundances: IUPAC CIAAW, % of atoms.
 * Element names come from the element data, so <Spell> handles UK/US spelling.
 */
export interface CommonIsotope {
  symbol: string;
  mass: number;
  /** Suffix after the mass, e.g. 'm' for technetium-99m. */
  suffix?: string;
  /** Common name, e.g. 'Deuterium'. */
  alias?: string;
  /** Natural abundance, % (as printed), or null if not found in nature in measurable amounts. */
  abundance: string | null;
  /** Half-life as printed, or null when stable. */
  halfLife: string | null;
  knownFor: string;
}

export const COMMON_ISOTOPES: CommonIsotope[] = [
  { symbol: 'H', mass: 1, alias: 'Protium', abundance: '99.9885', halfLife: null, knownFor: 'The plain hydrogen atom: one proton and no neutrons.' },
  { symbol: 'H', mass: 2, alias: 'Deuterium', abundance: '0.0115', halfLife: null, knownFor: 'Heavy water in nuclear reactors, NMR solvents and fusion fuel.' },
  { symbol: 'H', mass: 3, alias: 'Tritium', abundance: null, halfLife: '12.3 years', knownFor: 'Glowing exit signs and watch dials; fusion fuel.' },
  { symbol: 'C', mass: 12, abundance: '98.93', halfLife: null, knownFor: 'Defines the atomic mass unit: 1 u is one twelfth of its mass.' },
  { symbol: 'C', mass: 13, abundance: '1.07', halfLife: null, knownFor: 'Carbon-13 NMR and the urea breath test for stomach infection.' },
  { symbol: 'C', mass: 14, abundance: null, halfLife: '5,700 years', knownFor: 'Radiocarbon dating of things that were once alive.' },
  { symbol: 'O', mass: 18, abundance: '0.205', halfLife: null, knownFor: 'Reading past climates from ice cores; making fluorine-18 for PET.' },
  { symbol: 'F', mass: 18, abundance: null, halfLife: '110 minutes', knownFor: 'PET scans, in the tracer FDG.' },
  { symbol: 'K', mass: 40, abundance: '0.0117', halfLife: '1.25 billion years', knownFor: 'Potassium–argon dating; the main natural radioactivity in the body.' },
  { symbol: 'Co', mass: 60, abundance: null, halfLife: '5.27 years', knownFor: 'Radiotherapy and sterilising medical equipment and food.' },
  { symbol: 'Sr', mass: 90, abundance: null, halfLife: '28.9 years', knownFor: 'Fission product in fallout; it collects in bone.' },
  { symbol: 'Tc', mass: 99, suffix: 'm', abundance: null, halfLife: '6.01 hours', knownFor: 'The most used isotope in medical imaging.' },
  { symbol: 'I', mass: 131, abundance: null, halfLife: '8.02 days', knownFor: 'Treating thyroid cancer and overactive thyroid.' },
  { symbol: 'Cs', mass: 137, abundance: null, halfLife: '30.1 years', knownFor: 'Fission product from Chernobyl and Fukushima; industrial gauges.' },
  { symbol: 'Rn', mass: 222, abundance: null, halfLife: '3.82 days', knownFor: 'Radon gas in homes, a leading cause of lung cancer.' },
  { symbol: 'Ra', mass: 226, abundance: null, halfLife: '1,600 years', knownFor: 'Studied by Marie Curie; once used in luminous paint.' },
  { symbol: 'U', mass: 235, abundance: '0.7204', halfLife: '704 million years', knownFor: 'Fuel for nuclear reactors: it splits when hit by a slow neutron.' },
  { symbol: 'U', mass: 238, abundance: '99.2742', halfLife: '4.47 billion years', knownFor: 'Uranium–lead dating of rocks; depleted uranium.' },
  { symbol: 'Pu', mass: 239, abundance: null, halfLife: '24,100 years', knownFor: 'Nuclear weapons and mixed-oxide (MOX) reactor fuel.' },
  { symbol: 'Am', mass: 241, abundance: null, halfLife: '432 years', knownFor: 'The ionisation source in smoke detectors.' },
];
