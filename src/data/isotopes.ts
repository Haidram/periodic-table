/**
 * Isotope hubs: one hub per element at /isotopes/{element}, a page per searched
 * isotope at /isotopes/{element}-{mass} (when `page` is set), and SDS summaries
 * for the explicit isotope-mass allowlist at /isotopes/{element}-{mass}/sds.
 *
 * Add an element by adding an entry to ISOTOPE_HUBS; its hub, sitemap entry,
 * /isotopes card and element-page link are all built from this data.
 *
 * Sources (see referencesFor() in src/lib/isotopes.ts, shown on every hub):
 * - Atomic masses and natural abundances: IUPAC CIAAW isotopic compositions
 *   (ciaaw.org/{element}.htm), which match AME2020.
 * - Nuclear spin, half-lives and decay modes: IAEA LiveChart of Nuclides (ENSDF),
 *   checked 2026-12-09.
 *
 * Safety text is educational and is not a supplier's SDS. Supplier-specific
 * classifications and values that have not been checked against a real product
 * SDS are tracked in SDS-REVIEW.md; never infer CAS numbers, GHS codes or UN numbers.
 */

/** The nuclear data of one natural isotope (shared by hubs and single-isotope pages). */
export interface NaturalIsotope {
  /** Mass number. */
  mass: number;
  /** Atomic mass in u, as printed. */
  atomicMass: string;
  /** Natural abundance, % (as printed), or null for isotopes not found in nature in measurable amounts. */
  abundance: string | null;
  /** 'stable': no decay has ever been observed. 'radioactive': decays; give `halfLife`. */
  status: 'stable' | 'radioactive';
  /** Half-life as printed, for radioactive isotopes (e.g. '1.07 × 10¹¹ years'). */
  halfLife?: string;
  /** Decay mode and product as printed (e.g. 'Alpha decay to neodymium-143'). */
  decay?: string;
  /** Nuclear spin and parity of the ground state, as printed (e.g. '0+', '9/2+'). */
  spin: string;
}

export interface Isotope extends NaturalIsotope {
  /** Description under the isotope's own heading on the hub; specific to this isotope. */
  about: string;
  /**
   * Extra paragraphs for the isotope people search for most (Search Console): it is
   * shown full width above the other isotope cards on the hub. At most one per hub.
   */
  spotlight?: string[];
  /** Builds /isotopes/{element}-{mass} when set. Only add with real, isotope-specific content. */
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

export interface Faq {
  q: string;
  /** Plain text (it is also sent as FAQPage structured data). */
  a: string;
}

export interface IsotopeHub {
  /** Element symbol, e.g. 'Kr'. */
  symbol: string;
  titleTag: string;
  description: string;
  h1: string;
  /** One or two sentences for the hub's card on /articles. */
  blurb: string;
  /** First publication date (YYYY-MM-DD). */
  published: string;
  /** Date of the last meaningful content change; drives dateModified and sitemap lastmod. */
  updated?: string;
  /** Lead paragraph: answers the main question in the first sentences. */
  intro: string;
  /** Paragraph under the natural isotope table. */
  tableNote: string;
  natural: Isotope[];
  /** Notable isotopes not (or barely) found in nature. */
  radioactive: { label: string; halfLife: string; text: string }[];
  uses: { label: string; text: string }[];
  safety: {
    heading: string;
    intro: string;
    points: { label: string; text: string }[];
  };
  /**
   * 16-section educational summaries for isotope masses explicitly listed here.
   * Supplier-dependent fields that are not verified are tracked in SDS-REVIEW.md.
   */
  sdsPages?: {
    /** Mass numbers with a dedicated SDS summary. */
    masses?: number[];
    verified?: (mass: number) => boolean;
    /** Physical form used for this element's general summary pages. */
    form?: string;
    hazards?: string;
    /** Opening of each /sds page; {isotope} becomes the isotope's name. */
    lead: string;
    sections: SdsSection[];
    /** Builds section text from the isotope's existing nuclear data. */
    sectionsFor?: (iso: Isotope) => SdsSection[];
    /** The supplier's official SDS, when you have a link you may use. */
    supplierUrl?: string;
    sheet?: SupplierSheet;
    /** Four headline facts under the /sds hero, each restating a value from `sections`. */
    facts?: { label: string; value: string; note: string; icon: 'atom' | 'leaf' | 'layers' | 'chart' | 'alert' | 'truck' | 'tag' }[];
  };
  faqs: Faq[];
}

export const ISOTOPE_HUBS: IsotopeHub[] = [
  {
    symbol: 'Kr',
    titleTag: 'Krypton Isotopes: Mass, Abundance & SDS',
    description:
      'Krypton isotopes Kr-78, Kr-84 and Kr-86, plus Kr-80, Kr-82 and Kr-83: atomic mass, natural abundance, half-lives, uses and SDS safety data.',
    h1: 'Krypton Isotopes – Natural Abundance, Half-Life, Properties and Uses',
    blurb: 'All six natural krypton isotopes with mass, abundance and neutrons, krypton-81 and krypton-85 dating, and safety information.',
    published: '2026-12-09',
    updated: '2026-12-19',
    intro:
      'Krypton (Kr, atomic number 36) is a colourless, odourless noble gas found in trace amounts in Earth’s atmosphere. Six krypton isotopes occur in nature. Every krypton atom has 36 protons; the isotopes differ only in their number of neutrons. Krypton-84 is the most common, making up about 57% of natural krypton. Krypton isotopes are used to date ancient groundwater and ice, in precision measurement and in lung imaging.',
    tableNote:
      'Krypton-78 decays, but so slowly that it counts as effectively stable; the other five have never been seen to decay. Tiny amounts of radioactive krypton-81 and krypton-85 are also present in air, far too little to change krypton’s atomic weight.',
    natural: [
      {
        mass: 78,
        atomicMass: '77.92037',
        abundance: '0.355',
        status: 'radioactive',
        halfLife: '~9 × 10²¹ years',
        decay: 'Double electron capture to selenium-78',
        spin: '0+',
        about:
          'The rarest natural krypton isotope. In 2013 an underground experiment detected its two-neutrino double electron capture, in which a nucleus captures two of its own electrons at once, with a half-life of about 9 × 10²¹ years: hundreds of billions of times the age of the universe.',
      },
      {
        mass: 80,
        atomicMass: '79.91638',
        abundance: '2.286',
        status: 'stable',
        spin: '0+',
        about:
          'A stable isotope with 44 neutrons. In meteorites and lunar rocks, extra krypton-80 forms when bromine-79 captures neutrons, so noble-gas geochemists use excess krypton-80 as a record of neutron exposure.',
      },
      {
        mass: 82,
        atomicMass: '81.91348',
        abundance: '11.593',
        status: 'stable',
        spin: '0+',
        about:
          'Stable, with 46 neutrons. Enriched krypton-82 is the cyclotron target for making rubidium-81, which decays to the krypton-81m used in lung ventilation scans. It is also measured in mass spectrometry and gas isotope analysis.',
      },
      {
        mass: 83,
        atomicMass: '82.91413',
        abundance: '11.500',
        status: 'stable',
        spin: '9/2+',
        about:
          'The only stable krypton isotope with a nuclear spin (9/2), which makes it the one visible to nuclear magnetic resonance (NMR). Hyperpolarised krypton-83 has been studied as an experimental contrast gas for lung MRI.',
      },
      {
        mass: 84,
        atomicMass: '83.91150',
        abundance: '56.987',
        status: 'stable',
        spin: '0+',
        about:
          'The most abundant krypton isotope, 56.987% of natural krypton. It is the reference isotope in noble-gas geochemistry, so the others are reported as ratios to it, and most of the krypton in lighting and insulated glazing is krypton-84.',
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
      {
        mass: 86,
        atomicMass: '85.91061',
        abundance: '17.279',
        status: 'stable',
        spin: '0+',
        about:
          'With 50 neutrons, krypton-86 has a closed neutron shell (a “magic number”). From 1960 to 1983 the metre was defined as 1,650,763.73 wavelengths of the orange-red light emitted by krypton-86 atoms.',
      },
    ],
    radioactive: [
      {
        label: 'Krypton-85',
        halfLife: '10.7 years',
        text: 'A beta emitter released mainly by nuclear fuel reprocessing. It is monitored in the atmosphere and used in leak detection and as a tracer for young groundwater.',
      },
      {
        label: 'Krypton-81',
        halfLife: '213,000–229,000 years',
        text: 'Made by cosmic rays in the upper atmosphere. Counted atom by atom with atom trap trace analysis, it dates groundwater and polar ice up to about a million years old. Published evaluations of its half-life differ, hence the range.',
      },
      {
        label: 'Krypton-81m',
        halfLife: '13 seconds',
        text: 'A short-lived excited state drawn from a rubidium-81 generator. Patients breathe it in for lung ventilation scans; the short half-life keeps the radiation dose low.',
      },
    ],
    uses: [
      { label: 'Dating water and ice:', text: 'krypton-81 dates groundwater and ice from about 50,000 to over a million years old.' },
      { label: 'Monitoring:', text: 'krypton-85 in air tracks nuclear fuel reprocessing and serves as a tracer in hydrology and oceanography.' },
      { label: 'Medical imaging:', text: 'krypton-82 is the starting material for krypton-81m lung ventilation scans.' },
      { label: 'Measurement:', text: 'krypton-86 light defined the metre from 1960 to 1983, and krypton-83 is studied for lung MRI.' },
      { label: 'Lighting and glazing:', text: 'these use natural krypton, which is mostly krypton-84; no enrichment is needed.' },
    ],
    safety: {
      heading: 'Krypton isotope SDS and safety information',
      intro:
        'Enriched stable krypton isotopes are supplied as compressed gas and share the hazards of natural krypton. This is general safety information, not a Safety Data Sheet:',
      points: [
        { label: 'GHS classification', text: 'Gas under pressure (H280: contains gas under pressure; may explode if heated).' },
        { label: 'Main hazard', text: 'simple asphyxiant. In enclosed spaces it can push out oxygen without warning.' },
        { label: 'Handling', text: 'use in well-ventilated areas, secure cylinders upright, and keep them away from heat.' },
        {
          label: 'Not radioactive',
          text: 'the stable isotopes krypton-80 to krypton-86 are not radioactive, and krypton-78 decays far too slowly to matter. Krypton-85 is radioactive and needs its own SDS and radiation controls.',
        },
        {
          label: 'Finding an SDS',
          text: 'for a krypton-80, krypton-82, krypton-83 or krypton-84 SDS, use the current SDS from the supplier of your cylinder: it states the exact enrichment and pressure.',
        },
      ],
    },
    sdsPages: {
      facts: [
        { label: 'Radioactivity', value: 'None', note: 'stable isotope', icon: 'atom' },
        { label: 'GHS hazard', value: 'H280', note: 'gas under pressure (GHS04)', icon: 'alert' },
        { label: 'Transport', value: 'UN1056', note: 'class 2.2, non-flammable gas', icon: 'truck' },
        { label: 'CAS number', value: '7439-90-9', note: 'krypton', icon: 'tag' },
      ],
      lead: '{isotope} is a stable, non-radioactive isotope supplied as a compressed gas. Its only hazards are the pressure in the cylinder and, in enclosed spaces, the risk of suffocation as it pushes out oxygen.',
      sections: [
        { title: 'Identification', text: 'Krypton-84, enriched (Kr), supplied as a compressed gas for research and laboratory use.' },
        { title: 'Hazard identification', text: 'Gas under pressure (GHS04), signal word Warning, H280: contains gas under pressure; may explode if heated. Can displace oxygen and cause rapid suffocation.' },
        { title: 'Composition', text: 'Krypton enriched in krypton-84. The exact enrichment is stated on the supplier’s certificate.' },
        { title: 'First aid', text: 'Inhalation: move the person to fresh air and keep them warm and at rest; give oxygen or start rescue breathing if needed, and get medical help. No skin or eye effects from the gas.' },
        { title: 'Fire-fighting', text: 'Krypton does not burn. Cool cylinders exposed to fire with water spray from a safe distance, as they may burst when heated.' },
        { title: 'Accidental release', text: 'Evacuate the area. Only trained responders with appropriate protection should enter an oxygen-deficient space.' },
        { title: 'Handling and storage', text: 'Use a suitable pressure regulator. Store cylinders upright, secured, in a cool, well-ventilated place below 50 °C, away from heat.' },
        { title: 'Exposure controls/PPE', text: 'No occupational exposure limit; it is a simple asphyxiant. Use good ventilation or an oxygen monitor, safety glasses, and gloves for handling cylinders.' },
        { title: 'Physical and chemical properties', text: 'Colourless, odourless gas. Boiling point −153.2 °C, density 3.749 g/L at 0 °C and 1 atm (about 2.9 times as dense as air).' },
        { title: 'Stability and reactivity', text: 'Chemically inert and stable under normal conditions. Released gas can displace oxygen.' },
        { title: 'Toxicology', text: 'Not toxic. At high concentrations it causes harm only by lowering the oxygen level.' },
        { title: 'Ecology', text: 'No known effects on the environment. Krypton is a natural part of air.' },
        { title: 'Disposal', text: 'Return cylinders to the supplier. Do not vent large amounts in enclosed spaces.' },
        { title: 'Transport', text: 'UN1056, Krypton, compressed; hazard class 2.2 (non-flammable, non-toxic gas).' },
        { title: 'Regulatory', text: 'Krypton: CAS 7439-90-9, EC 231-098-5. Check the rules that apply where you are.' },
        { title: 'Other information', text: 'This is a summary of the hazards, not a supplier’s safety data sheet. Always follow the SDS supplied with your cylinder.' },
      ],
    },
    faqs: [
      {
        q: 'How many isotopes of krypton occur in nature?',
        a: 'Six are listed in the standard natural abundance table: krypton-78, -80, -82, -83, -84 and -86. Traces of radioactive krypton-81 and krypton-85 also occur in air, but in amounts far too small to list.',
      },
      { q: 'Which krypton isotope is the most abundant?', a: 'Krypton-84 (⁸⁴Kr), at 56.987% of natural krypton, followed by krypton-86 at 17.279%.' },
      { q: 'Is krypton-84 radioactive?', a: 'No. Krypton-84 is stable: it has 36 protons and 48 neutrons and does not decay.' },
      {
        q: 'What is krypton-81 used for?',
        a: 'Dating very old groundwater and polar ice. It forms in the atmosphere, dissolves in water and then decays with a half-life of a little over 200,000 years, so the fraction left shows how long the water has been underground.',
      },
      {
        q: 'What is special about krypton-86?',
        a: 'From 1960 to 1983 the metre was defined as 1,650,763.73 wavelengths of the orange-red light emitted by krypton-86 atoms. It also has a magic number of neutrons (50).',
      },
      { q: 'How many neutrons does krypton-80 have?', a: '44. Its mass number is 80 and krypton has 36 protons, so 80 − 36 = 44 neutrons.' },
    ],
  },
  {
    symbol: 'Sm',
    titleTag: 'Samarium Isotopes: Mass, Abundance & SDS',
    description:
      'Samarium isotopes Sm-144, Sm-147 and Sm-149, plus Sm-148, Sm-150, Sm-152 and Sm-154: atomic mass, natural abundance, half-lives, uses and safety.',
    h1: 'Samarium Isotopes – Natural Abundance, Half-Life, Properties and Uses',
    blurb: 'The seven natural samarium isotopes, from samarium-144 to samarium-154: abundance, half-lives, Sm–Nd dating and samarium-153 in medicine.',
    published: '2026-12-09',
    updated: '2026-12-19',
    intro:
      'Samarium (Sm, atomic number 62) is a rare-earth metal in the lanthanide series with seven naturally occurring isotopes. Two of them, samarium-147 and samarium-148, are radioactive but decay so slowly that they have survived since Earth formed; the other five have never been seen to decay. Samarium-152 is the most abundant, at 26.74% of natural samarium. Samarium isotopes are important in rock dating, nuclear reactors and nuclear medicine.',
    tableNote:
      'Every samarium atom has 62 protons; the isotopes differ only in their number of neutrons. No decay has ever been detected in samarium-144, -149, -150, -152 or -154, so they are listed as stable, although theory allows some of them to decay with half-lives far longer than the age of the universe. Because samarium-147 is in every natural sample, natural samarium is very weakly radioactive.',
    natural: [
      {
        mass: 144,
        atomicMass: '143.91201',
        abundance: '3.08',
        status: 'stable',
        spin: '0+',
        about:
          'The lightest natural samarium isotope. Its 82 neutrons form a closed shell (a “magic number”), which makes it a reference point in nuclear-structure research. It is also one of the rare proton-rich “p-nuclei” that stars cannot build by the neutron capture that makes most heavy elements, so it is studied in nuclear astrophysics.',
      },
      {
        mass: 147,
        atomicMass: '146.91490',
        abundance: '15.00',
        status: 'radioactive',
        halfLife: '1.07 × 10¹¹ years',
        decay: 'Alpha decay to neodymium-143',
        spin: '7/2−',
        about:
          'Samarium-147 decays by alpha emission to neodymium-143 with a half-life of about 1.07 × 10¹¹ years (107 billion years), nearly eight times the age of the universe; geochronologists conventionally use 1.06 × 10¹¹ years. The slow build-up of neodymium-143 is the basis of samarium–neodymium (Sm–Nd) dating, used on rocks and meteorites and to trace how Earth’s crust and mantle formed.',
      },
      {
        mass: 148,
        atomicMass: '147.91483',
        abundance: '11.25',
        status: 'radioactive',
        halfLife: '6.5 × 10¹⁵ years',
        decay: 'Alpha decay to neodymium-144',
        spin: '0+',
        about:
          'Samarium-148 also decays by alpha emission, to neodymium-144, but far more slowly: its half-life is about 6.5 × 10¹⁵ years, close to 500,000 times the age of the universe. Its activity is so low that it adds almost nothing to the radioactivity of natural samarium.',
      },
      {
        mass: 149,
        atomicMass: '148.91719',
        abundance: '13.82',
        status: 'stable',
        spin: '7/2−',
        about:
          'Samarium-149 absorbs slow (thermal) neutrons extremely strongly, with a capture cross-section of about 40,000 barns, one of the largest of any stable nuclide. It builds up in uranium fuel from the decay of fission products, and this “samarium poisoning” has to be allowed for when running a nuclear reactor.',
      },
      {
        mass: 150,
        atomicMass: '149.91728',
        abundance: '7.37',
        status: 'stable',
        spin: '0+',
        about:
          'A stable isotope with 88 neutrons. Samarium-150 forms when samarium-149 captures a neutron, so samarium exposed to neutrons has less samarium-149 and more samarium-150. Scientists use this shift to measure neutron exposure in meteorites, lunar samples and the natural fission reactors at Oklo in Gabon.',
      },
      {
        mass: 152,
        atomicMass: '151.91974',
        abundance: '26.74',
        status: 'stable',
        spin: '0+',
        about:
          'The most abundant samarium isotope. Enriched samarium-152 is irradiated with neutrons to make samarium-153, the radioactive isotope in the bone-pain medicine samarium-153 lexidronam. With 90 neutrons, its nucleus sits where nuclei change from spherical to deformed shapes, so it is a much-studied case in nuclear structure.',
      },
      {
        mass: 154,
        atomicMass: '153.92222',
        abundance: '22.74',
        status: 'stable',
        spin: '0+',
        about:
          'The heaviest natural samarium isotope, with 92 neutrons and a strongly deformed (rugby-ball-shaped) nucleus. It is used in nuclear-structure and neutron-interaction studies.',
      },
    ],
    radioactive: [
      {
        label: 'Samarium-153',
        halfLife: '46.3 hours',
        text: 'A beta emitter made from samarium-152 in a reactor. As samarium-153 lexidronam (Sm-153 EDTMP) it relieves pain from cancer that has spread to the bones, and its gamma rays can be imaged.',
      },
      {
        label: 'Samarium-151',
        halfLife: '90 years',
        text: 'A low-energy beta emitter that builds up in spent nuclear fuel as a fission product, so it is tracked in nuclear waste management.',
      },
    ],
    uses: [
      { label: 'Dating rocks and meteorites:', text: 'samarium-147 → neodymium-143 (Sm–Nd dating) works over billions of years.' },
      { label: 'Reactor physics:', text: 'samarium-149 is one of the most important neutron absorbers in reactor fuel.' },
      { label: 'Nuclear medicine:', text: 'samarium-152 is the target for making samarium-153 for bone-pain therapy.' },
      {
        label: 'Mass spectrometry:',
        text: 'enriched samarium isotopes are added as “spikes” in isotope dilution, the standard way to measure samarium precisely for Sm–Nd work.',
      },
      { label: 'Magnets:', text: 'samarium–cobalt magnets use natural samarium; their magnetism does not depend on the isotope mix.' },
    ],
    safety: {
      heading: 'Samarium isotope SDS and safety information',
      intro:
        'Enriched samarium isotopes are usually supplied as samarium oxide (Sm₂O₃) powder or as metal. Their chemical hazards are those of ordinary samarium in the same form; the isotope mainly changes the radiation picture. This is general safety information, not a Safety Data Sheet:',
      points: [
        {
          label: 'Chemical form',
          text: 'samarium metal tarnishes in air, and fine metal powder or turnings can catch fire. Oxide powder is mainly a dust that should not be breathed in. Hazard classifications differ between suppliers and product forms.',
        },
        { label: 'Stable isotopes', text: 'samarium-144, -149, -150, -152 and -154 are not radioactive and need only chemical precautions.' },
        {
          label: 'Natural radioactivity',
          text: 'samarium-147 and samarium-148 are alpha emitters with enormously long half-lives, so their activity is low. Alpha particles do not get through skin; the main precaution with enriched samarium-147 is not to inhale or swallow the powder.',
        },
        { label: 'Radioactive preparations', text: 'samarium-153 and samarium-151 are handled as radioactive materials, under radiation-protection rules.' },
        {
          label: 'Finding an SDS',
          text: 'for a samarium-144, samarium-147, samarium-150 or other enriched samarium SDS, use the current SDS from the supplier of your material: it states the exact form, enrichment and hazard classification.',
        },
      ],
    },
    faqs: [
      {
        q: 'How many naturally occurring samarium isotopes are there?',
        a: 'Seven: samarium-144, -147, -148, -149, -150, -152 and -154. Samarium-147 and samarium-148 are radioactive with extremely long half-lives; the other five have never been seen to decay.',
      },
      { q: 'Which samarium isotope is the most abundant?', a: 'Samarium-152 (¹⁵²Sm), at 26.74% of natural samarium, followed by samarium-154 at 22.74%.' },
      {
        q: 'Is samarium-147 radioactive?',
        a: 'Yes. It decays by alpha emission to neodymium-143 with a half-life of about 1.07 × 10¹¹ years. This slow decay is the basis of samarium–neodymium dating.',
      },
      {
        q: 'What is samarium-149 used for?',
        a: 'It matters mostly in reactor physics: it absorbs thermal neutrons extremely strongly and builds up in reactor fuel as a fission product. Its conversion to samarium-150 is also used to measure neutron exposure in rocks and meteorites.',
      },
      { q: 'How many neutrons does samarium-154 have?', a: '92. Samarium has 62 protons, so 154 − 62 = 92 neutrons.' },
      {
        q: 'What is samarium-153 used for?',
        a: 'Samarium-153 lexidronam is a radiopharmaceutical used to relieve pain from cancer that has spread to the bones. Samarium-153 has a half-life of about 46.3 hours.',
      },
    ],
  },
  {
    symbol: 'Dy',
    titleTag: 'Dysprosium Isotopes: Mass, Abundance & SDS',
    description:
      'Dysprosium isotopes Dy-160, Dy-163 and Dy-164, plus Dy-156, Dy-158, Dy-161 and Dy-162: atomic mass, natural abundance, stability, uses and safety.',
    h1: 'Dysprosium Isotopes – Natural Abundance, Stability, Properties and Uses',
    blurb: 'All seven stable dysprosium isotopes with abundance, neutrons and nuclear spin, and why dysprosium matters in quantum physics.',
    published: '2026-12-09',
    updated: '2026-12-19',
    intro:
      'Dysprosium (Dy, atomic number 66) is a lanthanide rare-earth metal with seven naturally occurring isotopes, from dysprosium-156 to dysprosium-164. None has ever been observed to decay, so all seven are treated as stable. Dysprosium-164 is the most abundant, at 28.260% of natural dysprosium. Dysprosium isotopes are used in quantum-gas physics, neutron absorption and detection, and nuclear research.',
    tableNote:
      'Every dysprosium atom has 66 protons. Dysprosium-161 and dysprosium-163 have an odd number of neutrons and a nuclear spin of 5/2, which makes their atoms fermions; the five even-mass isotopes have zero nuclear spin, and their atoms are bosons.',
    natural: [
      {
        mass: 156,
        atomicMass: '155.92428',
        abundance: '0.056',
        status: 'stable',
        spin: '0+',
        about:
          'The rarest dysprosium isotope, about 1 atom in 1,800. It is a proton-rich “p-nucleus” that stars cannot make by ordinary neutron capture, and in principle it could decay to gadolinium-156, so it is a target of searches for very rare nuclear decays.',
      },
      {
        mass: 158,
        atomicMass: '157.92441',
        abundance: '0.095',
        status: 'stable',
        spin: '0+',
        about:
          'Also rare, at under 0.1% of natural dysprosium. Like dysprosium-156 it is a proton-rich p-nucleus. Enriched samples are used in specialised nuclear studies.',
      },
      {
        mass: 160,
        atomicMass: '159.92520',
        abundance: '2.329',
        status: 'stable',
        spin: '0+',
        about:
          'A minor isotope with 94 neutrons. Dysprosium-160 is the product of the beta decay of terbium-160, and enriched dysprosium-160 is used in nuclear spectroscopy and isotope-specific measurements.',
      },
      {
        mass: 161,
        atomicMass: '160.92694',
        abundance: '18.889',
        status: 'stable',
        spin: '5/2+',
        about:
          'Dysprosium-161 has 95 neutrons and a nuclear spin of 5/2, so its atoms are fermions. In 2012 it was cooled into the first quantum-degenerate Fermi gas of a strongly magnetic atom. It is also used in Mössbauer spectroscopy.',
      },
      {
        mass: 162,
        atomicMass: '161.92680',
        abundance: '25.475',
        status: 'stable',
        spin: '0+',
        about:
          'A boson with zero nuclear spin. Dysprosium atoms have one of the largest magnetic moments of any element (about 10 Bohr magnetons), and Bose–Einstein condensates of dysprosium-162 have been used to study quantum droplets and supersolids.',
      },
      {
        mass: 163,
        atomicMass: '162.92874',
        abundance: '24.896',
        status: 'stable',
        spin: '5/2−',
        about:
          'The second fermionic isotope, with 97 neutrons and spin 5/2. Dysprosium-163 is what holmium-163 decays into, by electron capture with a half-life of about 4,570 years; experiments such as ECHo and HOLMES measure that decay precisely to set limits on the mass of the neutrino.',
      },
      {
        mass: 164,
        atomicMass: '163.92918',
        abundance: '28.260',
        status: 'stable',
        spin: '0+',
        about:
          'The most abundant dysprosium isotope, with 98 neutrons and zero spin. It captures thermal neutrons strongly, becoming radioactive dysprosium-165, which is why dysprosium is used in neutron absorbers and detector foils. In 2011 it became the first dysprosium isotope made into a Bose–Einstein condensate.',
      },
    ],
    radioactive: [
      {
        label: 'Dysprosium-165',
        halfLife: '2.33 hours',
        text: 'A beta emitter made by neutron capture in dysprosium-164. It has been used in radiation synovectomy (treating inflamed joints) and is the isotope measured when dysprosium foils record neutrons.',
      },
      {
        label: 'Dysprosium-166',
        halfLife: '81.6 hours',
        text: 'Made by double neutron capture. It decays to holmium-166 and has been studied as an “in vivo generator” of holmium-166 for cancer therapy.',
      },
    ],
    uses: [
      { label: 'Quantum physics:', text: 'all four main isotopes (161, 162, 163 and 164) are cooled to near absolute zero to study strongly magnetic quantum gases.' },
      { label: 'Neutron absorption:', text: 'dysprosium-164 gives dysprosium its high neutron absorption, used in some reactor control materials.' },
      { label: 'Neutron imaging:', text: 'dysprosium foils are activated by neutrons and then imaged, a standard method in neutron radiography.' },
      { label: 'Neutrino physics:', text: 'the decay of holmium-163 to dysprosium-163 is used to probe the neutrino mass.' },
      { label: 'Magnets:', text: 'high-temperature neodymium magnets contain natural dysprosium; the isotope mix does not matter.' },
    ],
    safety: {
      heading: 'Dysprosium isotope SDS and safety information',
      intro:
        'Enriched dysprosium isotopes are usually supplied as dysprosium oxide (Dy₂O₃) powder or as metal. This is general safety information, not a Safety Data Sheet:',
      points: [
        { label: 'Not radioactive', text: 'all seven natural isotopes, including dysprosium-160, -163 and -164, are stable and need only chemical precautions.' },
        {
          label: 'Chemical form',
          text: 'fine dysprosium metal powder can catch fire; oxide powder is mainly a dust that should not be breathed in. Hazard classifications differ between suppliers and product forms.',
        },
        {
          label: 'After neutron exposure',
          text: 'dysprosium becomes radioactive when irradiated with neutrons (mostly dysprosium-165), so irradiated samples and foils are handled as radioactive material until they have decayed.',
        },
        {
          label: 'Finding an SDS',
          text: 'for a dysprosium-164, dysprosium-160 or dysprosium-163 SDS, use the current SDS from the supplier of your material: it states the exact form, enrichment and hazard classification.',
        },
      ],
    },
    faqs: [
      {
        q: 'How many naturally occurring isotopes does dysprosium have?',
        a: 'Seven: dysprosium-156, -158, -160, -161, -162, -163 and -164. All seven are considered stable.',
      },
      {
        q: 'Which dysprosium isotope is the most abundant?',
        a: 'Dysprosium-164 (¹⁶⁴Dy), at 28.260% of natural dysprosium. Dysprosium-162 (25.475%) and dysprosium-163 (24.896%) are close behind.',
      },
      { q: 'Is dysprosium-164 radioactive?', a: 'No. Dysprosium-164 is stable, but it becomes radioactive dysprosium-165 if it captures a neutron.' },
      { q: 'How many neutrons does dysprosium-163 have?', a: '97. Dysprosium has 66 protons, so 163 − 66 = 97 neutrons.' },
      {
        q: 'Why is dysprosium useful in quantum physics?',
        a: 'Dysprosium atoms are among the most magnetic of all atoms, so in an ultracold gas they interact through their magnetism as well as by colliding. Physicists use this to create exotic states such as quantum droplets and supersolids.',
      },
      { q: 'Which dysprosium isotopes have a nuclear spin?', a: 'Dysprosium-161 and dysprosium-163, both with spin 5/2. The other five natural isotopes have zero spin.' },
    ],
  },
  {
    symbol: 'Yb',
    titleTag: 'Ytterbium Isotopes: Mass, Abundance & SDS',
    description:
      'Ytterbium isotopes Yb-171, Yb-173 and Yb-174, plus Yb-168, Yb-170, Yb-172 and Yb-176: atomic mass, natural abundance, nuclear spin, uses and safety.',
    h1: 'Ytterbium Isotopes – Natural Abundance, Nuclear Spin and Applications',
    blurb: 'Ytterbium-171, ytterbium-173 and the other natural ytterbium isotopes: abundance, nuclear spin, atomic clocks and quantum computing.',
    published: '2026-12-09',
    updated: '2026-12-19',
    intro:
      'Ytterbium (Yb, atomic number 70) is a lanthanide with seven naturally occurring isotopes, ytterbium-168 to ytterbium-176, none of which has ever been seen to decay. Ytterbium-174 is the most abundant, at 31.896% of natural ytterbium. Ytterbium isotopes are central to optical atomic clocks, quantum computing and quantum simulation, and enriched ytterbium-176 is a starting material for the cancer-therapy isotope lutetium-177.',
    tableNote:
      'Every ytterbium atom has 70 protons. The two odd-mass isotopes, ytterbium-171 (spin 1/2) and ytterbium-173 (spin 5/2), have a nuclear spin; the five even-mass isotopes have none. The standard atomic weight of ytterbium was revised to 173.045 in 2015, and CIAAW notes that only two calibrated measurements of its isotopic composition have ever been made.',
    natural: [
      {
        mass: 168,
        atomicMass: '167.93389',
        abundance: '0.126',
        status: 'stable',
        spin: '0+',
        about:
          'The rarest ytterbium isotope, about 1 atom in 800. Irradiating enriched ytterbium-168 with neutrons produces ytterbium-169, a gamma-ray source used in industrial radiography and brachytherapy.',
      },
      {
        mass: 170,
        atomicMass: '169.93477',
        abundance: '3.023',
        status: 'stable',
        spin: '0+',
        about:
          'A minor isotope with 100 neutrons and zero spin. It is the product of the extremely slow alpha decay of hafnium-174, and it is one of the isotopes compared in isotope-shift spectroscopy.',
      },
      {
        mass: 171,
        atomicMass: '170.93633',
        abundance: '14.216',
        status: 'stable',
        spin: '1/2−',
        about:
          'With nuclear spin 1/2, ytterbium-171 has the simplest possible hyperfine structure, ideal for precision work. Ytterbium-171 atoms held in optical lattices run some of the most stable atomic clocks ever built, and ytterbium-171 ions (¹⁷¹Yb⁺) serve as optical frequency standards and as qubits in trapped-ion quantum computers.',
      },
      {
        mass: 172,
        atomicMass: '171.93639',
        abundance: '21.754',
        status: 'stable',
        spin: '0+',
        about:
          'The second most abundant isotope. A boson with zero spin, ytterbium-172 is used in laser cooling, isotope-shift measurements and quantum-gas experiments.',
      },
      {
        mass: 173,
        atomicMass: '172.93822',
        abundance: '16.098',
        status: 'stable',
        spin: '5/2−',
        about:
          'Ytterbium-173 has 103 neutrons and a nuclear spin of 5/2, which gives it six nuclear spin states. In its ground state the atom’s electrons barely feel the nucleus, so collisions are the same whichever spin state an atom is in. This rare symmetry, called SU(6), lets physicists use ultracold ytterbium-173 to simulate many-body systems with six spin components instead of the usual two.',
      },
      {
        mass: 174,
        atomicMass: '173.93887',
        abundance: '31.896',
        status: 'stable',
        spin: '0+',
        about:
          'The most abundant ytterbium isotope, nearly a third of natural ytterbium. In 2003 ytterbium-174 became the first atom with two outer electrons to form a Bose–Einstein condensate, and it remains a workhorse for laser cooling and precision spectroscopy.',
      },
      {
        mass: 176,
        atomicMass: '175.94257',
        abundance: '12.887',
        status: 'stable',
        spin: '0+',
        about:
          'The heaviest natural ytterbium isotope, with 106 neutrons. When enriched ytterbium-176 captures a neutron it becomes ytterbium-177, which beta-decays to lutetium-177. This indirect route gives lutetium-177 free of long-lived lutetium-177m, for targeted radionuclide therapies such as treatments for neuroendocrine and prostate cancers.',
      },
    ],
    radioactive: [
      {
        label: 'Ytterbium-169',
        halfLife: '32.0 days',
        text: 'Decays by electron capture, giving off gamma rays of moderate energy. Made from ytterbium-168, it is a portable source for industrial radiography of thin sections and is used in brachytherapy.',
      },
      {
        label: 'Ytterbium-175',
        halfLife: '4.2 days',
        text: 'A beta emitter made from ytterbium-174, investigated for radiopharmaceuticals including bone-pain relief.',
      },
    ],
    uses: [
      { label: 'Atomic clocks:', text: 'ytterbium-171 lattice clocks and ion clocks are candidates for a future optical definition of the second.' },
      { label: 'Quantum computing:', text: 'ytterbium-171 ions are a leading trapped-ion qubit.' },
      { label: 'Quantum simulation:', text: 'ytterbium-173 (fermion, six spin states) and ytterbium-174 (boson) are cooled to quantum degeneracy.' },
      { label: 'Medical isotopes:', text: 'ytterbium-176 is the starting point for lutetium-177, and ytterbium-168 for ytterbium-169.' },
      {
        label: 'Searching for new physics:',
        text: 'precise isotope shifts across the five even isotopes are compared to look for unknown forces between electrons and neutrons.',
      },
      { label: 'Fibre lasers:', text: 'ytterbium-doped fibre lasers use natural ytterbium, not enriched isotopes.' },
    ],
    safety: {
      heading: 'Ytterbium isotope SDS and safety information',
      intro:
        'Enriched ytterbium isotopes are usually supplied as ytterbium oxide (Yb₂O₃) powder or as metal. This is general safety information, not a Safety Data Sheet:',
      points: [
        { label: 'Not radioactive', text: 'all seven natural isotopes, including ytterbium-170, -172 and -173, are stable and need only chemical precautions.' },
        {
          label: 'Chemical form',
          text: 'fine ytterbium metal powder can catch fire; oxide powder is mainly a dust that should not be breathed in. Hazard classifications differ between suppliers and product forms.',
        },
        {
          label: 'Radioactive isotopes',
          text: 'ytterbium-169 and ytterbium-175 are radioactive and are handled under radiation-protection rules, as are neutron-irradiated ytterbium targets.',
        },
        {
          label: 'Finding an SDS',
          text: 'for a ytterbium-173, ytterbium-172 or ytterbium-170 SDS, use the current SDS from the supplier of your material: it states the exact form, enrichment and hazard classification.',
        },
      ],
    },
    faqs: [
      {
        q: 'What is ytterbium-173 used for?',
        a: 'Ultracold ytterbium-173 is used in quantum simulation. Its nuclear spin of 5/2 gives six spin states that all collide alike, letting physicists study many-body physics with six spin components (SU(6) symmetry).',
      },
      {
        q: 'Which ytterbium isotope is used in atomic clocks?',
        a: 'Ytterbium-171. Its nuclear spin of 1/2 gives a simple level structure, and both neutral ytterbium-171 lattice clocks and ytterbium-171 ion clocks are among the most precise clocks ever built.',
      },
      { q: 'Which ytterbium isotope is the most abundant?', a: 'Ytterbium-174 (¹⁷⁴Yb), at 31.896% of natural ytterbium, followed by ytterbium-172 at 21.754%.' },
      { q: 'Is ytterbium-173 radioactive?', a: 'No. Ytterbium-173 is stable, like all seven natural ytterbium isotopes.' },
      { q: 'What is the nuclear spin of ytterbium-173?', a: '5/2. Ytterbium-171 has spin 1/2, and the five even-mass isotopes have zero spin.' },
      { q: 'How many neutrons does ytterbium-172 have?', a: '102. Ytterbium has 70 protons, so 172 − 70 = 102 neutrons.' },
      {
        q: 'What is ytterbium-176 used for?',
        a: 'Making lutetium-177 for cancer therapy. Neutron capture turns ytterbium-176 into ytterbium-177, which decays to lutetium-177 without the long-lived lutetium-177m impurity.',
      },
    ],
  },
  {
    symbol: 'Hf',
    titleTag: 'Hafnium Isotopes: Mass, Abundance & SDS',
    description:
      'Hafnium isotopes Hf-176, Hf-178 and Hf-180, plus Hf-174, Hf-177 and Hf-179: atomic mass, natural abundance, half-lives, uses and safety.',
    h1: 'Hafnium Isotopes – Natural Abundance, Half-Life, Properties and Uses',
    blurb: 'The six natural hafnium isotopes, including radioactive hafnium-174: abundance, half-lives, Lu–Hf and Hf–W dating, and safety.',
    published: '2026-12-09',
    updated: '2026-12-19',
    intro:
      'Hafnium (Hf, atomic number 72) is a transition metal in group 4 and period 6, directly below zirconium. It has six naturally occurring isotopes: five stable ones and hafnium-174, which is radioactive but decays so slowly that it has survived since Earth formed. Hafnium-180 is the most abundant, at 35.12%. Hafnium isotopes are key tools in geochronology and planetary science, and hafnium itself is used in nuclear reactor control rods.',
    tableNote:
      'Every hafnium atom has 72 protons. In 2019 CIAAW revised the standard atomic weight of hafnium to 178.486, based on new measurements of its isotopic composition. The amount of hafnium-176 varies slightly between rocks, because it is continually produced by the decay of lutetium-176.',
    natural: [
      {
        mass: 174,
        atomicMass: '173.94005',
        abundance: '0.161',
        status: 'radioactive',
        halfLife: '2.0 × 10¹⁵ years',
        decay: 'Alpha decay to ytterbium-170',
        spin: '0+',
        about:
          'The rarest hafnium isotope, about 1 atom in 620. It decays by alpha emission to ytterbium-170 with a half-life of about 2.0 × 10¹⁵ years, some 140,000 times the age of the universe.',
      },
      {
        mass: 176,
        atomicMass: '175.94141',
        abundance: '5.24',
        status: 'stable',
        spin: '0+',
        about:
          'Hafnium-176 is produced by the beta decay of lutetium-176, which has a half-life of about 37.6 billion years. The build-up of hafnium-176, measured as the ¹⁷⁶Hf/¹⁷⁷Hf ratio, is the basis of lutetium–hafnium (Lu–Hf) dating, used especially on zircon crystals to study how Earth’s crust and mantle formed.',
      },
      {
        mass: 177,
        atomicMass: '176.94323',
        abundance: '18.58',
        status: 'stable',
        spin: '7/2−',
        about:
          'A stable isotope with 105 neutrons and spin 7/2. Because no decay adds to it, hafnium-177 is the reference isotope in lutetium–hafnium geochemistry: radiogenic hafnium-176 is always reported as a ratio to it.',
      },
      {
        mass: 178,
        atomicMass: '177.94371',
        abundance: '27.28',
        status: 'stable',
        spin: '0+',
        about:
          'The second most abundant isotope. Its ground state is stable, but it also has a long-lived excited state, hafnium-178m2, which stores about 2.4 MeV per nucleus and has a half-life of about 31 years. Claims in the late 1990s that X-rays could release this energy on demand were not confirmed by later experiments.',
      },
      {
        mass: 179,
        atomicMass: '178.94583',
        abundance: '13.63',
        status: 'stable',
        spin: '9/2+',
        about:
          'Hafnium-179 has 107 neutrons and a nuclear spin of 9/2. With hafnium-177 it is one of the two stable hafnium isotopes with a nuclear spin, which makes them the ones seen in hyperfine and nuclear spectroscopy. It is also used in neutron-interaction studies.',
      },
      {
        mass: 180,
        atomicMass: '179.94656',
        abundance: '35.12',
        status: 'stable',
        spin: '0+',
        about:
          'The most abundant hafnium isotope, with 108 neutrons. In hafnium–tungsten dating the parent–daughter ratio is measured as ¹⁸⁰Hf/¹⁸⁴W, and neutron capture on hafnium-180 produces radioactive hafnium-181.',
      },
    ],
    radioactive: [
      {
        label: 'Hafnium-182',
        halfLife: '8.9 million years',
        text: 'An extinct radionuclide: it was present when the Solar System formed and has since decayed to tungsten-182. Hafnium stays in rock while tungsten sinks with metal, so excess tungsten-182 records when planetary cores formed, within the first few tens of millions of years.',
      },
      {
        label: 'Hafnium-181',
        halfLife: '42.4 days',
        text: 'Made by neutron capture in hafnium-180. A beta and gamma emitter, it is used as a tracer and in perturbed angular correlation (PAC) spectroscopy of materials.',
      },
      {
        label: 'Hafnium-178m2',
        halfLife: '31 years',
        text: 'A long-lived nuclear isomer (excited state) of hafnium-178, studied for its unusually high stored energy.',
      },
    ],
    uses: [
      { label: 'Geochronology:', text: 'lutetium-176 → hafnium-176 dating traces the growth of continents over billions of years.' },
      { label: 'Planetary science:', text: 'hafnium-182 → tungsten-182 dates core formation in the early Solar System.' },
      {
        label: 'Nuclear reactors:',
        text: 'natural hafnium absorbs neutrons well and resists corrosion, so it is used in control rods; it is removed from the zirconium used for fuel cladding for the same reason.',
      },
      { label: 'Electronics:', text: 'hafnium oxide (HfO₂) is the high-k insulator in modern transistors; it uses natural hafnium.' },
      { label: 'Mass spectrometry:', text: 'enriched hafnium isotopes are used as isotope dilution spikes for precise hafnium measurements.' },
    ],
    safety: {
      heading: 'Hafnium isotope SDS and safety information',
      intro:
        'Enriched hafnium isotopes are usually supplied as hafnium oxide (HfO₂) powder or as metal. This is general safety information, not a Safety Data Sheet:',
      points: [
        {
          label: 'Metal powder',
          text: 'fine hafnium metal powder can ignite in air and is a serious fire hazard; solid metal and oxide are far less hazardous. Hazard classifications differ between suppliers and product forms.',
        },
        { label: 'Stable isotopes', text: 'hafnium-176, -177, -178, -179 and -180 are not radioactive and need only chemical precautions.' },
        {
          label: 'Hafnium-174',
          text: 'radioactive, but its half-life is so long that even enriched material has very low activity. Check with your radiation safety officer whether local rules apply.',
        },
        {
          label: 'Radioactive preparations',
          text: 'hafnium-181, hafnium-182 and hafnium-178m2 are radioactive materials handled under radiation-protection rules.',
        },
        {
          label: 'Finding an SDS',
          text: 'for a hafnium-174, hafnium-176, hafnium-179 or hafnium-180 SDS, use the current SDS from the manufacturer of your material: it states the exact form, enrichment and hazard classification.',
        },
      ],
    },
    faqs: [
      {
        q: 'How many naturally occurring isotopes does hafnium have?',
        a: 'Six: hafnium-174, -176, -177, -178, -179 and -180. Five are stable; hafnium-174 is radioactive with an extremely long half-life.',
      },
      { q: 'Which hafnium isotope is the most abundant?', a: 'Hafnium-180 (¹⁸⁰Hf), at 35.12% of natural hafnium, followed by hafnium-178 at 27.28%.' },
      {
        q: 'Is hafnium-174 radioactive?',
        a: 'Yes. It decays by alpha emission to ytterbium-170, but extremely slowly, with a half-life of about 2.0 × 10¹⁵ years.',
      },
      {
        q: 'Is hafnium-178 stable?',
        a: 'Its ground state is stable. Hafnium-178m2, a long-lived excited state of the same nucleus, is radioactive with a half-life of about 31 years.',
      },
      {
        q: 'What is hafnium-176 used for?',
        a: 'Lutetium–hafnium dating. Lutetium-176 decays to hafnium-176, so the ¹⁷⁶Hf/¹⁷⁷Hf ratio in minerals such as zircon records the age and origin of rocks.',
      },
      { q: 'How many neutrons does hafnium-179 have?', a: '107. Hafnium has 72 protons, so 179 − 72 = 107 neutrons.' },
    ],
  },
  {
    symbol: 'W',
    titleTag: 'Tungsten Isotopes: Mass, Abundance & SDS',
    description:
      'Tungsten isotopes W-182, W-184 and W-186, plus W-180 and W-183: atomic mass, natural abundance, stability, uses and safety information.',
    h1: 'Tungsten Isotopes – Natural Abundance, Half-Life, Properties and Uses',
    blurb: 'All five natural tungsten isotopes, including tungsten-184 and radioactive tungsten-180: abundance, half-lives, Hf–W dating, W-188 generators and safety.',
    published: '2026-12-10',
    updated: '2026-12-19',
    intro:
      'Tungsten (W), also known as wolfram, is a transition metal with atomic number 74, in group 6 and period 6 of the periodic table. It has five naturally occurring isotopes: four are observationally stable and one, tungsten-180, is radioactive but extremely long-lived. Tungsten-184 is the most abundant, at 30.64%. Tungsten isotopes are important in planetary science, geological research, nuclear physics and medical isotope production.',
    tableNote:
      'Every tungsten atom has 74 protons, and a neutral atom has 74 electrons; the neutron number is the mass number minus 74. Natural abundances are representative terrestrial compositions, not guaranteed compositions of every sample. Isotopic mass differs from the integer mass number and from the standard atomic weight of natural tungsten (183.84). Tungsten-182, -183, -184 and -186 are observationally stable: decay is theoretically possible but has never been observed.',
    // Masses: NIST (AME2020), rounded to 5 decimals; abundances: CIAAW; spins: NUBASE2020/ENSDF.
    // W-180 half-life: CRESST measurement (1.59 ± 0.05) × 10¹⁸ years (2014), used by NUBASE2020.
    natural: [
      {
        mass: 180,
        atomicMass: '179.94671',
        abundance: '0.12',
        status: 'radioactive',
        halfLife: '~1.6 × 10¹⁸ years',
        decay: 'Alpha decay to hafnium-176',
        spin: '0+',
        about:
          'The rarest naturally occurring tungsten isotope, about 0.12% of natural tungsten, with 106 neutrons. It undergoes alpha decay to hafnium-176 with a half-life of about 1.6 × 10¹⁸ years. This exceptionally slow decay explains why it is still present in nature, and makes it a subject of rare nuclear decay experiments.',
      },
      {
        mass: 182,
        atomicMass: '181.94820',
        abundance: '26.50',
        status: 'stable',
        spin: '0+',
        about:
          'Tungsten-182 has 108 neutrons and makes up about 26.50% of natural tungsten. It is the daughter of hafnium-182, an extinct radionuclide present when the Solar System formed. Measuring tungsten-182 relative to other tungsten isotopes helps scientists study early Solar System differentiation, planetary core formation and the evolution of Earth’s mantle.',
      },
      {
        mass: 183,
        atomicMass: '182.95022',
        abundance: '14.31',
        status: 'stable',
        spin: '1/2−',
        about:
          'Tungsten-183 has 109 neutrons and a natural abundance of about 14.31%. Its nuclear spin of 1/2 sets it apart from the other natural tungsten isotopes, which all have zero ground-state spin. This makes tungsten-183 the isotope used in nuclear magnetic resonance (NMR) spectroscopy of tungsten-containing compounds.',
      },
      {
        mass: 184,
        atomicMass: '183.95093',
        abundance: '30.64',
        status: 'stable',
        spin: '0+',
        about:
          'Tungsten-184 (W-184 or ¹⁸⁴W) is the most abundant naturally occurring tungsten isotope, about 30.64% of natural tungsten. It contains 74 protons, 110 neutrons and, in a neutral atom, 74 electrons. Its isotopic mass is about 183.95093 u and its ground-state nuclear spin is zero.',
        spotlight: [
          'Tungsten-184 is observationally stable: no radioactive decay has been established. It is used as a reference isotope in tungsten isotope-ratio measurements, including studies of tungsten-182 variations in geological and meteorite samples. Enriched W-184 is also used in isotope-specific nuclear research.',
          'The mass number 184 counts the protons and neutrons; it is not the exact atomic mass. The standard atomic weight of natural tungsten is a weighted average of all its natural isotopes.',
        ],
      },
      {
        mass: 186,
        atomicMass: '185.95436',
        abundance: '28.43',
        status: 'stable',
        spin: '0+',
        about:
          'The heaviest naturally occurring tungsten isotope, about 28.43% of natural tungsten, with 112 neutrons. Enriched tungsten-186 is the reactor target for producing tungsten-188, the parent radionuclide of tungsten-188/rhenium-188 generators used in nuclear medicine.',
      },
    ],
    // Half-lives: NUBASE2020 (rounded).
    radioactive: [
      {
        label: 'Tungsten-188',
        halfLife: '69.8 days',
        text: 'Beta-minus decay to rhenium-188. Made from enriched tungsten-186 by double neutron capture, it is the parent in tungsten-188/rhenium-188 generators, which supply rhenium-188 for therapeutic radiopharmaceutical research and some clinical applications.',
      },
      {
        label: 'Tungsten-181',
        halfLife: '121 days',
        text: 'Electron capture to tantalum-181. Relevant to activation studies and nuclear research.',
      },
      {
        label: 'Tungsten-185',
        halfLife: '75.1 days',
        text: 'Beta-minus decay to rhenium-185. Formed when tungsten-184 captures a neutron, so it matters in activation and nuclear research.',
      },
      {
        label: 'Tungsten-187',
        halfLife: '23.8 hours',
        text: 'Beta-minus decay to rhenium-187. Formed when tungsten-186 captures a neutron, and the intermediate step on the way to tungsten-188.',
      },
    ],
    uses: [
      { label: 'Planetary chronology:', text: 'the hafnium-182 → tungsten-182 system helps constrain the timing of planetary differentiation and core formation.' },
      { label: 'Geochemistry:', text: 'precise tungsten isotope ratios help investigate the origin and evolution of rocks and meteorites.' },
      { label: 'Nuclear magnetic resonance:', text: 'tungsten-183 provides a means of studying the chemical environment of tungsten nuclei.' },
      { label: 'Medical isotope production:', text: 'enriched tungsten-186 is a target material for producing tungsten-188.' },
      { label: 'Nuclear physics:', text: 'enriched tungsten isotopes support isotope-specific nuclear measurements.' },
      {
        label: 'Everyday tungsten:',
        text: 'cutting tools, tungsten carbide, high-temperature components and radiation shielding use natural tungsten. They depend on its chemical and physical properties, not on isotopic enrichment.',
      },
    ],
    safety: {
      heading: 'Tungsten isotope SDS and safety information',
      intro:
        'The hazards of a tungsten isotope product depend on its chemical form, particle size, isotopic composition and any other ingredients. This is general safety information, not a Safety Data Sheet:',
      points: [
        { label: 'Form matters', text: 'bulk metal, fine powder and tungsten compounds should not be assumed to have identical hazards.' },
        { label: 'Metal powder', text: 'fine tungsten powders may present dust and combustion hazards, depending on the product.' },
        {
          label: 'Stable isotopes',
          text: 'tungsten-182, -183, -184 and -186 are not radioactive, but a stable enriched isotope is not automatically hazard-free: its chemical and physical hazards still apply.',
        },
        {
          label: 'Radioactive preparations',
          text: 'tungsten-181, -185, -187 and -188, and irradiated tungsten, require an additional radiation safety assessment.',
        },
        {
          label: 'Finding an SDS',
          text: 'for a tungsten-184, tungsten-182, tungsten-183 or tungsten-186 SDS, use the current Safety Data Sheet supplied by the manufacturer of your material, and check the product identity, physical form and revision date. No supplier-specific SDS has been verified for this page.',
        },
      ],
    },
    faqs: [
      { q: 'How many naturally occurring isotopes does tungsten have?', a: 'Five: tungsten-180, -182, -183, -184 and -186 (W-180, W-182, W-183, W-184 and W-186).' },
      { q: 'Which tungsten isotope is most abundant?', a: 'Tungsten-184 (¹⁸⁴W), with a representative natural abundance of 30.64%.' },
      { q: 'Is tungsten-184 radioactive?', a: 'No. Tungsten-184 is observationally stable; no radioactive decay has been established.' },
      { q: 'How many neutrons does tungsten-184 have?', a: '110. Tungsten has 74 protons, so 184 − 74 = 110 neutrons.' },
      { q: 'What is the atomic mass of tungsten-184?', a: 'Approximately 183.95093 unified atomic mass units (u).' },
      { q: 'Is tungsten-180 radioactive?', a: 'Yes. It undergoes alpha decay to hafnium-176 with a half-life of about 1.6 × 10¹⁸ years.' },
      { q: 'What is tungsten-182 used for?', a: 'Isotope-ratio studies of planetary differentiation and early Solar System history, through the hafnium-182 → tungsten-182 system.' },
      { q: 'Which tungsten isotope is used in NMR spectroscopy?', a: 'Tungsten-183, the only natural tungsten isotope with a nonzero nuclear spin (1/2).' },
      { q: 'Where can I find a tungsten-184 SDS?', a: 'Request the current product-specific SDS from the supplier of your tungsten-184 material. This page is not an official SDS.' },
    ],
  },
];

/**
 * Search Console SDS routes. The isotope values below remain the site's CIAAW,
 * NIST and evaluated nuclear-data values; isotope article pages and SDS pages
 * are generated from these same records.
 *
 * Review the fields in SDS-REVIEW.md before enabling indexing against
 * a supplier SDS for the exact enriched product and physical form.
 */
export const SUPPLIER_NOTICE = "See the supplier's safety data sheet";

// Set verified after reviewing the whole element. Individual masses can override
// either default via byMass, e.g. byMass: { 164: true }.
const SDS_REVIEW: Record<string, {
  masses: number[];
  verified: boolean;
  byMass?: Partial<Record<number, boolean>>;
}> = {
  Dy: { verified: false, masses: [156, 158, 160, 161, 162, 163, 164] },
  Sm: { verified: false, masses: [144, 147, 148, 149, 150, 152, 154] },
  Hf: { verified: false, masses: [174, 176, 177, 178, 179, 180] },
  Yb: { verified: false, masses: [168, 170, 171, 172, 173, 174, 176] },
  W: { verified: false, masses: [180, 182, 183, 184, 186] },
  Kr: { verified: true, masses: [78, 80, 82, 83, 84, 86] },
};

// ISOFLEX values shared by all listed masses of each chemical form.
interface SupplierSheet {
  form: string;
  citation: string;
  url: string;
  cas: string;
  classification: string;
  precaution?: string;
  transport: string;
  fire: string;
  spill: string;
  storage: string;
  incompatibilities: string;
  limits: string;
  ppe: string;
}

const supplierSheets: Partial<Record<string, SupplierSheet>> = {
  Dy: {
    form: "dysprosium oxide (Dy2O3) powder",
    citation: "ISOFLEX \"Dysprosium Oxide, Enriched Dysprosium\", Version 1.3, revised 23 Apr 2024",
    url: "https://isoflex.com/cn/docman-all-categories/sds/518-dysprosium-oxide-rev-4/file",
    cas: "1308-87-8 (EC 215-164-0)",
    classification: "Not classified (no signal word, no H statements)",
    transport: "None: not hazardous for DOT or IATA transport",
    fire: "Water spray, CO2, dry chemical powder or appropriate foam. Wear SCBA. Gives off toxic fumes in a fire.",
    spill: "Avoid raising dust. Sweep up, bag for disposal, ventilate and wash the spill site. Keep out of drains.",
    storage: "Avoid breathing dust and contact with eyes, skin and clothing. Keep tightly closed in a cool, dry place. Hygroscopic. ISOFLEX recommends storing under nitrogen.",
    incompatibilities: "Strong acids, strong oxidizing agents. Absorbs CO2 from air.",
    limits: "None listed",
    ppe: "Protective gloves, chemical safety goggles; N95 (US) or P1 (EN 143) mask for nuisance dust",
  },
  Sm: {
    form: "samarium oxide (Sm2O3) powder",
    citation: "ISOFLEX \"Samarium Oxide, Enriched in Samarium\", Version 1.4, revised 18 Oct 2024",
    url: "https://isoflex.com/cn/docman-all-categories/sds/576-samarium-oxide-rev-3/file",
    cas: "12060-58-1 (EC 235-043-6)",
    classification: "No GHS classification or H statements given. Label text: \"Caution: Avoid contact and inhalation.\"",
    transport: "None: not hazardous for DOT or IATA transport",
    fire: "Noncombustible. Use extinguishing media suited to the surrounding fire. Wear SCBA. Gives off toxic fumes in a fire.",
    spill: "Avoid raising dust. Sweep up, bag for disposal, ventilate and wash the spill site. Keep out of drains.",
    storage: "Avoid breathing dust and contact with eyes, skin and clothing; avoid prolonged or repeated exposure. Keep tightly closed in a cool, dry place. Hygroscopic.",
    incompatibilities: "Strong oxidizing agents. Absorbs CO2 from air.",
    limits: "None listed",
    ppe: "Gloves, chemical safety goggles, impervious clothing; N95 or P1 mask for nuisance dust; mechanical exhaust",
  },
  Hf: {
    form: "hafnium oxide (HfO2)",
    citation: "ISOFLEX \"Hafnium Oxide, Enriched Hafnium\", Version 1.3, revised 10 May 2024",
    url: "https://isoflex.com/cn/docman-all-categories/sds/532-hafnium-oxide-rev-4/file",
    cas: "12055-23-1",
    classification: "Not a dangerous substance under GHS",
    transport: "None: not classified by DOT or IATA",
    fire: "Use an extinguishing agent suited to the surrounding fire. Firefighters need SCBA and full protective gear. Contain runoff.",
    spill: "Avoid dust formation. Vacuum or wet-sweep into closed containers. Keep out of drains.",
    storage: "Avoid breathing dust; use exhaust ventilation where dust forms. Store closed in a cool, dry, well-ventilated area with low fire risk.",
    incompatibilities: "None specified",
    limits: "None listed on the ISOFLEX sheet",
    ppe: "NIOSH-approved dust respirator, rubber gloves, chemical goggles, protective clothing; eye wash and safety shower",
  },
  W: {
    form: "tungsten oxide (WO3)",
    citation: "ISOFLEX \"Tungsten Oxide, Enriched Tungsten\", Version 1.4, revised 19 Oct 2024",
    url: "https://isoflex.com/cn/docman-all-categories/sds/619-tungsten-oxide-rev-3/file",
    cas: "1314-35-8",
    classification: "Xn (Harmful). Harmful if swallowed. Irritating to eyes, respiratory system and skin.",
    transport: "None: not hazardous for DOT or IATA transport",
    fire: "Water spray, CO2, dry chemical powder or appropriate foam. Gives off toxic fumes in a fire.",
    spill: "Sweep up, bag for disposal, avoid raising dust. Ventilate and wash the spill site.",
    storage: "Avoid breathing dust and contact with eyes, skin and clothing; avoid prolonged or repeated exposure; exhaust ventilation where dust forms. Store tightly closed in a dry, well-ventilated place.",
    incompatibilities: "Strong acids",
    limits: "ACGIH TWA 5 mg/m3, STEL 10 mg/m3; NIOSH TWA 5 mg/m3, STEL 10 mg/m3; MSHA TWA 5 mg/m3",
    ppe: "NIOSH/CEN-approved respirator (N95 or P1), chemical-resistant gloves, chemical safety goggles",
  },
  Yb: {
    form: "ytterbium metal",
    citation: "ISOFLEX \"Ytterbium Metal\", Version 1.3, revised 19 Oct 2024",
    url: "https://isoflex.com/cn/docman-all-categories/sds/625-ytterbium-metal-rev-3/file",
    cas: "7440-64-4 (EC 231-173-2)",
    classification: "Flammable solid (H228); in contact with water releases flammable gas (H261).",
    precaution: "P210, P223, P231+P232, P280, P335+P334, P370+P378, P402+P404, P501",
    transport: "ISOFLEX lists the metal as not hazardous for DOT, IATA or IMDG.",
    fire: "Class D dry powder. Do not use water.",
    spill: "Avoid dust formation. Sweep or scoop into a closed container with nonsparking tools. Keep out of drains and the environment.",
    storage: "Handle under dry protective gas such as argon where possible. Store in tightly closed containers under argon or mineral oil, in a cool, dry area away from moisture.",
    incompatibilities: "Acids, acid chlorides, oxidizing agents, halogens, water/moisture, air",
    limits: "None listed",
    ppe: "NIOSH-approved respirator if limits are exceeded, impermeable gloves, chemical safety goggles, protective clothing",
  },
};

const sdsSections = (hub: IsotopeHub, iso: Isotope, sheet: SupplierSheet): SdsSection[] => {
  const name = `${hub.symbol === 'Dy' ? 'Dysprosium' : hub.symbol === 'Sm' ? 'Samarium' : hub.symbol === 'Hf' ? 'Hafnium' : hub.symbol === 'Yb' ? 'Ytterbium' : hub.symbol === 'W' ? 'Tungsten' : 'Krypton'}-${iso.mass}`;
  const enriched = `${hub.symbol} enriched in isotope ${iso.mass}`;
  const radioactive = iso.status === 'radioactive'
    ? `${name} is radioactive (half-life ${iso.halfLife}); this is a naturally occurring, very long-lived radionuclide that has persisted since Earth's formation. Apply radiological controls appropriate to the actual quantity, activity and product.`
    : `${name} is stable (no radioactive decay has been observed).`;
  const { form, cas, classification, precaution } = sheet;
  const hazard = hub.symbol === 'W'
    ? `Older EU classification: ${classification} GHS classification: ${SUPPLIER_NOTICE}`
    : classification;
  return [
    { title: 'Identification', text: `${name}, supplied as ${form}. CAS ${cas}. Product ID and emergency contact: ${SUPPLIER_NOTICE}` },
    { title: 'Hazard identification', text: precaution
      ? `${hazard} Precautionary statements: ${precaution}. Signal word: ${SUPPLIER_NOTICE}`
      : hazard },
    { title: 'Composition', text: `${enriched}. Natural abundance is ${iso.abundance ?? 'not established'}% in natural ${hub.symbol}; atomic mass ${iso.atomicMass} u. Product enrichment and purity: ${SUPPLIER_NOTICE}` },
    { title: 'First aid', text: SUPPLIER_NOTICE },
    { title: 'Fire-fighting', text: sheet.fire },
    { title: 'Accidental release', text: sheet.spill },
    { title: 'Handling and storage', text: sheet.storage },
    { title: 'Exposure controls/PPE', text: `Exposure limits${hub.symbol === 'W' ? ' (as W)' : ''}: ${sheet.limits}. PPE: ${sheet.ppe}.` },
    { title: 'Physical and chemical properties', text: `Physical form: ${form}. Appearance, particle size, density and solubility: ${SUPPLIER_NOTICE}` },
    { title: 'Stability and reactivity', text: `Incompatibilities: ${sheet.incompatibilities.replace(/\.$/, '')}. ${radioactive}` },
    { title: 'Toxicology', text: SUPPLIER_NOTICE },
    { title: 'Ecology', text: SUPPLIER_NOTICE },
    { title: 'Disposal', text: SUPPLIER_NOTICE },
    { title: 'Transport', text: sheet.transport },
    { title: 'Regulatory', text: SUPPLIER_NOTICE },
    { title: 'Other information', text: `Radioactivity is reported separately from the supplier's chemical safety information. ${radioactive}` },
  ];
};

for (const hub of ISOTOPE_HUBS) {
  const review = SDS_REVIEW[hub.symbol];
  if (!review) continue;
  const { masses } = review;
  const sheet = supplierSheets[hub.symbol];
  const form = sheet?.form ?? 'compressed krypton gas';
  for (const mass of masses) {
    const iso = hub.natural.find((item) => item.mass === mass);
    if (!iso) throw new Error(`Missing ${hub.symbol}-${mass} isotope data for its SDS page.`);
    // W-184 already has a richer standalone article in ISOTOPE_ARTICLES; keep
    // that as its one canonical isotope URL while still giving it an SDS route.
    if (!iso.page && !(hub.symbol === 'W' && mass === 184)) {
      const natural = iso.abundance === null ? 'not detected in natural samples' : `${iso.abundance}% of natural ${hub.symbol}`;
      const radioactivity = iso.status === 'radioactive'
        ? `It is radioactive, with a half-life of ${iso.halfLife}; this extremely long-lived primordial radionuclide has survived since Earth formed.`
        : 'It is treated as stable because radioactive decay has not been observed.';
      iso.page = {
        titleTag: `${hub.symbol}-${mass}: Properties, Abundance, Uses & SDS`,
        description: `${hub.symbol}-${mass} (${mass}${hub.symbol}): atomic mass ${iso.atomicMass} u, ${natural}. ${radioactivity} See isotope-specific uses and safety information.`,
        intro: `${hub.symbol}-${mass} (${mass}${hub.symbol}) has an atomic mass of ${iso.atomicMass} u and makes up ${natural}. ${radioactivity} ${iso.about} Enriched ${hub.symbol}-${mass} is supplied for isotope-specific research and applications; the available form and enrichment depend on the supplier.`,
        uses: [iso.about, `Enriched ${hub.symbol}-${mass} is used for isotope-specific research or applications; exact availability, enrichment and product form vary by supplier.`],
      };
    }
  }
  const gasSections = hub.symbol === 'Kr' ? hub.sdsPages?.sections : undefined;
  hub.sdsPages = {
    masses,
    verified: (mass) => review.byMass?.[mass] ?? review.verified,
    form,
    sheet,
    hazards: sheet?.classification.replace(/\.$/, '') ?? 'Heated cylinders can rupture and leaking gas can displace oxygen',
    lead: '{isotope} accounts for {abundance} of the atoms in natural samples. This summary covers {form} enriched in this isotope. The supplier certificate gives the actual enrichment. {radioactivity} {application}',
    sections: [],
    sectionsFor: (iso) => gasSections
      ? gasSections.map(({ title, text }) => ({
          title,
          text: text.replace(/krypton-84/gi, `Krypton-${iso.mass}`),
        }))
      : sdsSections(hub, iso, sheet!),
  };
}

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
  { symbol: 'W', mass: 184, abundance: '30.64', halfLife: null, knownFor: 'The most abundant tungsten isotope; a reference isotope in tungsten isotope measurements.' },
  { symbol: 'Rn', mass: 222, abundance: null, halfLife: '3.82 days', knownFor: 'Radon gas in homes, a leading cause of lung cancer.' },
  { symbol: 'Ra', mass: 226, abundance: null, halfLife: '1,600 years', knownFor: 'Studied by Marie Curie; once used in luminous paint.' },
  { symbol: 'U', mass: 235, abundance: '0.7204', halfLife: '704 million years', knownFor: 'Fuel for nuclear reactors: it splits when hit by a slow neutron.' },
  { symbol: 'U', mass: 238, abundance: '99.2742', halfLife: '4.47 billion years', knownFor: 'Uranium–lead dating of rocks; depleted uranium.' },
  { symbol: 'Pu', mass: 239, abundance: null, halfLife: '24,100 years', knownFor: 'Nuclear weapons and mixed-oxide (MOX) reactor fuel.' },
  { symbol: 'Am', mass: 241, abundance: null, halfLife: '432 years', knownFor: 'The ionisation source in smoke detectors.' },
];

/**
 * Single-isotope articles at /isotopes/{element}-{mass}, with their own properties,
 * neutron, stability and sibling-isotope sections (richer than a hub isotope's `page`).
 * An element may also have a hub (tungsten does): the hub then links to the article and
 * the article back to the hub. Don't also give that isotope a `page` on the hub; a guard
 * in src/lib/isotopes.ts stops the two from claiming the same URL and checks that the
 * article's natural-isotope table matches the hub's.
 *
 * Sources, checked 2026-12-09:
 * - Atomic masses and abundances: CIAAW (ciaaw.org/{element}.htm) and NIST
 *   "Atomic Weights and Isotopic Compositions" (AME2020 masses).
 * - Spin, parity and decay data: IAEA LiveChart / NNDC NuDat (ENSDF, NUBASE2020).
 *
 * The safety text is general guidance. There is no verified supplier SDS, so these
 * pages get no /sds summary: never add CAS numbers, GHS codes or hazard statements
 * here without a real product SDS to check them against.
 */
export interface IsotopeArticle {
  /** Element symbol, e.g. 'W'. */
  symbol: string;
  mass: number;
  /** Atomic mass in u, as printed. */
  atomicMass: string;
  /** Natural abundance, % of atoms, as printed. */
  abundance: string;
  /** Stability, as printed in the properties table (e.g. 'Observationally stable'). */
  stability: string;
  /** Half-life row of the properties table. */
  halfLife: string;
  /** Nuclear spin and parity of the ground state (e.g. '0+'). */
  spin: string;
  /** First publication date (YYYY-MM-DD). */
  published: string;
  /** Date of the last meaningful content change; drives dateModified and sitemap lastmod. */
  updated?: string;
  titleTag: string;
  description: string;
  /** Page heading, as on the hub-backed isotope pages: "Tungsten-184 (¹⁸⁴W)". */
  h1: string;
  /** Opening paragraph; answers "what is it" in the first two sentences. */
  intro: string;
  /** "How many neutrons" section. */
  neutrons: string;
  /** Every natural isotope of the element, this one included (same values as above for this one). */
  natural: NaturalIsotope[];
  naturalNote: string;
  /** "Is it radioactive?" section. */
  radioactivity: string;
  uses: { label: string; text: string }[];
  usesNote: string;
  safety: string[];
  /** States plainly that the section is not an official SDS. */
  sdsNote: string;
  faqs: Faq[];
}

export const ISOTOPE_ARTICLES: IsotopeArticle[] = [
  {
    symbol: 'W',
    mass: 184,
    atomicMass: '183.95093',
    abundance: '30.64',
    stability: 'Observationally stable',
    halfLife: 'No experimentally established radioactive half-life',
    spin: '0+',
    published: '2026-12-09',
    updated: '2026-12-10',
    titleTag: 'Tungsten-184 (W-184): Properties, Abundance, Uses & SDS',
    description:
      'Explore tungsten-184 (W-184), its atomic mass, neutron number, natural abundance, nuclear spin, stability, scientific applications and safety information.',
    h1: 'Tungsten-184 (¹⁸⁴W)',
    intro:
      'Tungsten-184 (¹⁸⁴W or W-184) is a stable, naturally occurring isotope of tungsten. Its nucleus contains 74 protons and 110 neutrons. It accounts for approximately 30.64% of natural tungsten, making it the most abundant naturally occurring tungsten isotope.',
    neutrons:
      'The neutron number is calculated by subtracting the atomic number from the mass number: 184 − 74 = 110 neutrons. All tungsten isotopes have 74 protons, but their neutron numbers differ. The mass number is an integer count of nucleons, whereas isotopic mass is a measured mass expressed in atomic mass units.',
    // Masses: NIST/AME2020, rounded to 5 decimals; abundances: CIAAW; spins and W-180 decay: NUBASE2020/ENSDF.
    // Must match the tungsten hub's natural isotopes (checked in src/lib/isotopes.ts).
    natural: [
      { mass: 180, atomicMass: '179.94671', abundance: '0.12', status: 'radioactive', halfLife: '~1.6 × 10¹⁸ years', decay: 'Alpha decay to hafnium-176', spin: '0+' },
      { mass: 182, atomicMass: '181.94820', abundance: '26.50', status: 'stable', spin: '0+' },
      { mass: 183, atomicMass: '182.95022', abundance: '14.31', status: 'stable', spin: '1/2−' },
      { mass: 184, atomicMass: '183.95093', abundance: '30.64', status: 'stable', spin: '0+' },
      { mass: 186, atomicMass: '185.95436', abundance: '28.43', status: 'stable', spin: '0+' },
    ],
    naturalNote:
      'Natural tungsten contains these five isotopes. Tungsten-180 undergoes extremely slow alpha decay; the other four are observationally stable. Natural abundance describes the proportion of atoms, not the percentage by mass.',
    radioactivity:
      'Tungsten-184 is considered observationally stable because radioactive decay has not been established experimentally. It has no measured radioactive half-life. Under neutron irradiation it can capture a neutron and form radioactive tungsten-185, which is a different isotope.',
    uses: [
      {
        label: 'Isotope ratio measurements:',
        text: 'W-184 can serve as a reference isotope in measurements of tungsten isotopic composition, including planetary science studies involving W-182.',
      },
      { label: 'Nuclear research:', text: 'enriched W-184 samples can support measurements of neutron interactions and nuclear reaction cross-sections.' },
      { label: 'Radioisotope production research:', text: 'W-184 can act as a target for producing W-185 through neutron capture.' },
    ],
    usesNote:
      'Ordinary tungsten is used in cutting tools, high-temperature components and radiation shielding. These are applications of tungsten or its compounds generally, not necessarily of enriched W-184.',
    safety: [
      'Stable W-184 does not normally require the radiation precautions associated with radioactive tungsten preparations. Chemical and physical hazards depend on whether the material is supplied as bulk metal, powder or a compound. Fine metal powder may present combustible dust hazards.',
      'Consult the supplier’s current product-specific Safety Data Sheet for storage, handling and exposure controls. Irradiated material requires a separate radiation safety assessment.',
    ],
    sdsNote: 'This section is educational and is not an official tungsten-184 SDS. No supplier-specific SDS has been verified for this page.',
    faqs: [
      { q: 'How many protons, neutrons and electrons does tungsten-184 have?', a: 'A neutral atom has 74 protons, 110 neutrons and 74 electrons.' },
      { q: 'What is the atomic mass of tungsten-184?', a: 'Approximately 183.95093 u. Its mass number is 184.' },
      { q: 'What is the natural abundance of tungsten-184?', a: 'Approximately 30.64% of naturally occurring tungsten atoms are W-184.' },
      { q: 'What is the half-life of tungsten-184?', a: 'No radioactive half-life has been experimentally established; W-184 is observationally stable.' },
      { q: 'What is the difference between tungsten-184 and tungsten-186?', a: 'Both contain 74 protons. W-184 contains 110 neutrons, while W-186 contains 112 neutrons.' },
      {
        q: 'Where can I find a tungsten-184 SDS?',
        a: 'Request the current safety data sheet from the supplier of your specific enriched isotope product, taking account of its chemical and physical form.',
      },
    ],
  },
];
