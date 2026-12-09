/**
 * Periodic table dataset.
 *
 * Physical data: standard reference values (IUPAC atomic weights, CRC-style
 * densities at ~20 °C; gases at 0 °C / 1 atm). Crustal abundance is mass
 * fraction in ppm (CRC). Top producer reflects recent USGS mineral summaries
 * and is approximate. `null` means unknown / not measured.
 */

export type Category =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export interface Element {
  number: number;
  symbol: string;
  name: string;
  mass: number;
  category: Category;
  /** IUPAC group 1–18, null for f-block (except La/Ac which sit in the f-row here). */
  group: number | null;
  period: number;
  /** g/cm³ */
  density: number | null;
  /** Kelvin */
  melt: number | null;
  /** Kelvin */
  boil: number | null;
  electronegativity: number | null;
  config: string;
  discovered: string;
  /** Crustal abundance, ppm by mass. 0 = synthetic / not naturally present in measurable amounts. */
  crust: number;
  producer: string;
  use: string;
}

type Row = [
  number, string, string, number, Category, number | null, number,
  number | null, number | null, number | null, number | null,
  string, string, number, string, string,
];

const AIR = 'Extracted from air';
const REACTOR = 'Made in nuclear reactors';
const LAB = 'Made in particle accelerators';

// prettier-ignore
const rows: Row[] = [
  [1,'H','Hydrogen',1.008,'nonmetal',1,1,0.00008988,13.99,20.27,2.2,'1s1','1766',1400,'China','Ammonia, refining, fuel cells'],
  [2,'He','Helium',4.0026,'noble-gas',18,1,0.0001785,null,4.22,null,'1s2','1895',0.008,'United States','MRI magnets, balloons, cryogenics'],
  [3,'Li','Lithium',6.94,'alkali-metal',1,2,0.534,453.65,1603,0.98,'[He] 2s1','1817',20,'Australia','Rechargeable batteries'],
  [4,'Be','Beryllium',9.0122,'alkaline-earth',2,2,1.85,1560,2742,1.57,'[He] 2s2','1798',2.8,'United States','Aerospace alloys, X-ray windows'],
  [5,'B','Boron',10.81,'metalloid',13,2,2.34,2349,4200,2.04,'[He] 2s2 2p1','1808',10,'Türkiye','Borosilicate glass, fibreglass'],
  [6,'C','Carbon',12.011,'nonmetal',14,2,2.267,3823,4098,2.55,'[He] 2s2 2p2','Ancient',200,'China','Steel, fuels, all known life'],
  [7,'N','Nitrogen',14.007,'nonmetal',15,2,0.0012506,63.15,77.36,3.04,'[He] 2s2 2p3','1772',19,AIR,'Fertilizers, food packaging'],
  [8,'O','Oxygen',15.999,'nonmetal',16,2,0.001429,54.36,90.19,3.44,'[He] 2s2 2p4','1774',461000,AIR,'Breathing, steelmaking, medicine'],
  [9,'F','Fluorine',18.998,'halogen',17,2,0.001696,53.48,85.03,3.98,'[He] 2s2 2p5','1886',585,'China','Toothpaste, Teflon, refrigerants'],
  [10,'Ne','Neon',20.18,'noble-gas',18,2,0.0009002,24.56,27.07,null,'[He] 2s2 2p6','1898',0.005,AIR,'Signs, chip-making lasers'],
  [11,'Na','Sodium',22.99,'alkali-metal',1,3,0.968,370.87,1156,0.93,'[Ne] 3s1','1807',23600,'China','Table salt, street lamps'],
  [12,'Mg','Magnesium',24.305,'alkaline-earth',2,3,1.738,923,1363,1.31,'[Ne] 3s2','1808',23300,'China','Lightweight alloys, chlorophyll'],
  [13,'Al','Aluminium',26.982,'post-transition',13,3,2.7,933.47,2792,1.61,'[Ne] 3s2 3p1','1825',82300,'China','Cans, aircraft, power lines'],
  [14,'Si','Silicon',28.085,'metalloid',14,3,2.329,1687,3538,1.9,'[Ne] 3s2 3p2','1824',282000,'China','Microchips, solar panels, glass'],
  [15,'P','Phosphorus',30.974,'nonmetal',15,3,1.823,317.3,553.7,2.19,'[Ne] 3s2 3p3','1669',1050,'China','Fertilizers, matches, DNA'],
  [16,'S','Sulfur',32.06,'nonmetal',16,3,2.07,388.36,717.8,2.58,'[Ne] 3s2 3p4','Ancient',350,'China','Sulfuric acid, rubber vulcanising'],
  [17,'Cl','Chlorine',35.45,'halogen',17,3,0.003214,171.6,239.11,3.16,'[Ne] 3s2 3p5','1774',145,'China','Water treatment, PVC'],
  [18,'Ar','Argon',39.95,'noble-gas',18,3,0.001784,83.81,87.3,null,'[Ne] 3s2 3p6','1894',3.5,AIR,'Welding shield gas, light bulbs'],
  [19,'K','Potassium',39.098,'alkali-metal',1,4,0.862,336.53,1032,0.82,'[Ar] 4s1','1807',20900,'Canada','Fertilizer (potash), nerve signals'],
  [20,'Ca','Calcium',40.078,'alkaline-earth',2,4,1.55,1115,1757,1,'[Ar] 4s2','1808',41500,'China','Cement, bones and teeth'],
  [21,'Sc','Scandium',44.956,'transition',3,4,2.985,1814,3109,1.36,'[Ar] 3d1 4s2','1879',22,'China','Aluminium-scandium alloys'],
  [22,'Ti','Titanium',47.867,'transition',4,4,4.506,1941,3560,1.54,'[Ar] 3d2 4s2','1791',5650,'China','Implants, aircraft, white pigment'],
  [23,'V','Vanadium',50.942,'transition',5,4,6,2183,3680,1.63,'[Ar] 3d3 4s2','1801',120,'China','Tool steel, flow batteries'],
  [24,'Cr','Chromium',51.996,'transition',6,4,7.19,2180,2944,1.66,'[Ar] 3d5 4s1','1797',102,'South Africa','Stainless steel, chrome plating'],
  [25,'Mn','Manganese',54.938,'transition',7,4,7.21,1519,2334,1.55,'[Ar] 3d5 4s2','1774',950,'South Africa','Steel, batteries'],
  [26,'Fe','Iron',55.845,'transition',8,4,7.874,1811,3134,1.83,'[Ar] 3d6 4s2','Ancient',56300,'Australia','Steel, haemoglobin'],
  [27,'Co','Cobalt',58.933,'transition',9,4,8.9,1768,3200,1.88,'[Ar] 3d7 4s2','1735',25,'DR Congo','Battery cathodes, superalloys'],
  [28,'Ni','Nickel',58.693,'transition',10,4,8.908,1728,3186,1.91,'[Ar] 3d8 4s2','1751',84,'Indonesia','Stainless steel, EV batteries'],
  [29,'Cu','Copper',63.546,'transition',11,4,8.96,1357.77,2835,1.9,'[Ar] 3d10 4s1','Ancient',60,'Chile','Electrical wiring, plumbing'],
  [30,'Zn','Zinc',65.38,'transition',12,4,7.14,692.68,1180,1.65,'[Ar] 3d10 4s2','1746',70,'China','Galvanising steel, brass'],
  [31,'Ga','Gallium',69.723,'post-transition',13,4,5.91,302.91,2673,1.81,'[Ar] 3d10 4s2 4p1','1875',19,'China','LEDs, high-speed chips'],
  [32,'Ge','Germanium',72.63,'metalloid',14,4,5.323,1211.4,3106,2.01,'[Ar] 3d10 4s2 4p2','1886',1.5,'China','Fibre optics, infrared lenses'],
  [33,'As','Arsenic',74.922,'metalloid',15,4,5.727,1090,null,2.18,'[Ar] 3d10 4s2 4p3','c. 1250',1.8,'China','Semiconductors, wood preservative'],
  [34,'Se','Selenium',78.971,'nonmetal',16,4,4.81,494,958,2.55,'[Ar] 3d10 4s2 4p4','1817',0.05,'China','Glassmaking, solar cells'],
  [35,'Br','Bromine',79.904,'halogen',17,4,3.1028,265.8,332,2.96,'[Ar] 3d10 4s2 4p5','1826',2.4,'Jordan','Flame retardants'],
  [36,'Kr','Krypton',83.798,'noble-gas',18,4,0.003749,115.79,119.93,3,'[Ar] 3d10 4s2 4p6','1898',0.0001,AIR,'Insulated windows, lighting'],
  [37,'Rb','Rubidium',85.468,'alkali-metal',1,5,1.532,312.46,961,0.82,'[Kr] 5s1','1861',90,'China','Atomic clocks'],
  [38,'Sr','Strontium',87.62,'alkaline-earth',2,5,2.64,1050,1650,0.95,'[Kr] 5s2','1790',370,'Spain','Red fireworks, ferrite magnets'],
  [39,'Y','Yttrium',88.906,'transition',3,5,4.472,1799,3609,1.22,'[Kr] 4d1 5s2','1794',33,'China','LED phosphors, lasers'],
  [40,'Zr','Zirconium',91.224,'transition',4,5,6.52,2128,4682,1.33,'[Kr] 4d2 5s2','1789',165,'Australia','Nuclear fuel cladding, ceramics'],
  [41,'Nb','Niobium',92.906,'transition',5,5,8.57,2750,5017,1.6,'[Kr] 4d4 5s1','1801',20,'Brazil','Superconducting magnets, steel'],
  [42,'Mo','Molybdenum',95.95,'transition',6,5,10.28,2896,4912,2.16,'[Kr] 4d5 5s1','1781',1.2,'China','High-strength steel'],
  [43,'Tc','Technetium',98,'transition',7,5,11,2430,4538,1.9,'[Kr] 4d5 5s2','1937',0,REACTOR,'Medical imaging tracer'],
  [44,'Ru','Ruthenium',101.07,'transition',8,5,12.45,2607,4423,2.2,'[Kr] 4d7 5s1','1844',0.001,'South Africa','Hard disk drives, catalysts'],
  [45,'Rh','Rhodium',102.91,'transition',9,5,12.41,2237,3968,2.28,'[Kr] 4d8 5s1','1803',0.001,'South Africa','Catalytic converters'],
  [46,'Pd','Palladium',106.42,'transition',10,5,12.023,1828.05,3236,2.2,'[Kr] 4d10','1803',0.015,'Russia','Catalytic converters, electronics'],
  [47,'Ag','Silver',107.87,'transition',11,5,10.49,1234.93,2435,1.93,'[Kr] 4d10 5s1','Ancient',0.075,'Mexico','Jewellery, solar panels, electronics'],
  [48,'Cd','Cadmium',112.41,'transition',12,5,8.65,594.22,1040,1.69,'[Kr] 4d10 5s2','1817',0.15,'China','Ni-Cd batteries, pigments'],
  [49,'In','Indium',114.82,'post-transition',13,5,7.31,429.75,2345,1.78,'[Kr] 4d10 5s2 5p1','1863',0.25,'China','Touchscreens (ITO)'],
  [50,'Sn','Tin',118.71,'post-transition',14,5,7.265,505.08,2875,1.96,'[Kr] 4d10 5s2 5p2','Ancient',2.3,'China','Solder, tin plating'],
  [51,'Sb','Antimony',121.76,'metalloid',15,5,6.697,903.78,1908,2.05,'[Kr] 4d10 5s2 5p3','Ancient',0.2,'China','Flame retardants, lead batteries'],
  [52,'Te','Tellurium',127.6,'metalloid',16,5,6.24,722.66,1261,2.1,'[Kr] 4d10 5s2 5p4','1782',0.001,'China','Thin-film solar cells'],
  [53,'I','Iodine',126.9,'halogen',17,5,4.933,386.85,457.4,2.66,'[Kr] 4d10 5s2 5p5','1811',0.45,'Chile','Antiseptics, iodised salt'],
  [54,'Xe','Xenon',131.29,'noble-gas',18,5,0.005894,161.4,165.03,2.6,'[Kr] 4d10 5s2 5p6','1898',0.00003,AIR,'Ion thrusters, headlamps'],
  [55,'Cs','Caesium',132.91,'alkali-metal',1,6,1.93,301.59,944,0.79,'[Xe] 6s1','1860',3,'Canada','Atomic clocks, drilling fluids'],
  [56,'Ba','Barium',137.33,'alkaline-earth',2,6,3.51,1000,2118,0.89,'[Xe] 6s2','1808',425,'China','Drilling mud, X-ray contrast'],
  [57,'La','Lanthanum',138.91,'lanthanide',null,6,6.162,1193,3737,1.1,'[Xe] 5d1 6s2','1839',39,'China','Camera lenses, hybrid-car batteries'],
  [58,'Ce','Cerium',140.12,'lanthanide',null,6,6.77,1068,3716,1.12,'[Xe] 4f1 5d1 6s2','1803',66.5,'China','Glass polishing, lighter flints'],
  [59,'Pr','Praseodymium',140.91,'lanthanide',null,6,6.77,1208,3793,1.13,'[Xe] 4f3 6s2','1885',9.2,'China','Strong magnets, welding goggles'],
  [60,'Nd','Neodymium',144.24,'lanthanide',null,6,7.01,1297,3347,1.14,'[Xe] 4f4 6s2','1885',41.5,'China','EV motor & wind-turbine magnets'],
  [61,'Pm','Promethium',145,'lanthanide',null,6,7.26,1315,3273,null,'[Xe] 4f5 6s2','1945',0,REACTOR,'Nuclear batteries'],
  [62,'Sm','Samarium',150.36,'lanthanide',null,6,7.52,1345,2067,1.17,'[Xe] 4f6 6s2','1879',7.05,'China','Samarium-cobalt magnets'],
  [63,'Eu','Europium',151.96,'lanthanide',null,6,5.264,1099,1802,1.2,'[Xe] 4f7 6s2','1901',2,'China','Banknote anti-forgery phosphors'],
  [64,'Gd','Gadolinium',157.25,'lanthanide',null,6,7.9,1585,3546,1.2,'[Xe] 4f7 5d1 6s2','1880',6.2,'China','MRI contrast agents'],
  [65,'Tb','Terbium',158.93,'lanthanide',null,6,8.23,1629,3503,1.2,'[Xe] 4f9 6s2','1843',1.2,'China','Green phosphors, magnets'],
  [66,'Dy','Dysprosium',162.5,'lanthanide',null,6,8.54,1680,2840,1.22,'[Xe] 4f10 6s2','1886',5.2,'China','High-temperature magnets'],
  [67,'Ho','Holmium',164.93,'lanthanide',null,6,8.79,1734,2993,1.23,'[Xe] 4f11 6s2','1878',1.3,'China','Medical lasers'],
  [68,'Er','Erbium',167.26,'lanthanide',null,6,9.066,1802,3141,1.24,'[Xe] 4f12 6s2','1843',3.5,'China','Fibre-optic amplifiers'],
  [69,'Tm','Thulium',168.93,'lanthanide',null,6,9.32,1818,2223,1.25,'[Xe] 4f13 6s2','1879',0.52,'China','Portable X-ray sources'],
  [70,'Yb','Ytterbium',173.05,'lanthanide',null,6,6.9,1097,1469,1.1,'[Xe] 4f14 6s2','1878',3.2,'China','Atomic clocks, lasers'],
  [71,'Lu','Lutetium',174.97,'lanthanide',null,6,9.841,1925,3675,1.27,'[Xe] 4f14 5d1 6s2','1907',0.8,'China','PET scanner detectors'],
  [72,'Hf','Hafnium',178.49,'transition',4,6,13.31,2506,4876,1.3,'[Xe] 4f14 5d2 6s2','1923',3,'France','Nuclear control rods, chips'],
  [73,'Ta','Tantalum',180.95,'transition',5,6,16.69,3290,5731,1.5,'[Xe] 4f14 5d3 6s2','1802',2,'DR Congo','Phone capacitors'],
  [74,'W','Tungsten',183.84,'transition',6,6,19.25,3695,5828,2.36,'[Xe] 4f14 5d4 6s2','1783',1.25,'China','Cutting tools, filaments'],
  [75,'Re','Rhenium',186.21,'transition',7,6,21.02,3459,5869,1.9,'[Xe] 4f14 5d5 6s2','1925',0.0007,'Chile','Jet engine superalloys'],
  [76,'Os','Osmium',190.23,'transition',8,6,22.59,3306,5285,2.2,'[Xe] 4f14 5d6 6s2','1803',0.0015,'South Africa','Fountain pen tips, electrical contacts'],
  [77,'Ir','Iridium',192.22,'transition',9,6,22.56,2719,4701,2.2,'[Xe] 4f14 5d7 6s2','1803',0.001,'South Africa','Spark plugs, crucibles'],
  [78,'Pt','Platinum',195.08,'transition',10,6,21.45,2041.4,4098,2.28,'[Xe] 4f14 5d9 6s1','1735',0.005,'South Africa','Catalytic converters, jewellery'],
  [79,'Au','Gold',196.97,'transition',11,6,19.3,1337.33,3129,2.54,'[Xe] 4f14 5d10 6s1','Ancient',0.004,'China','Jewellery, electronics, reserves'],
  [80,'Hg','Mercury',200.59,'transition',12,6,13.534,234.32,629.88,2,'[Xe] 4f14 5d10 6s2','Ancient',0.085,'China','Fluorescent lamps, thermometers'],
  [81,'Tl','Thallium',204.38,'post-transition',13,6,11.85,577,1746,1.62,'[Xe] 4f14 5d10 6s2 6p1','1861',0.85,'China','Infrared optics'],
  [82,'Pb','Lead',207.2,'post-transition',14,6,11.34,600.61,2022,2.33,'[Xe] 4f14 5d10 6s2 6p2','Ancient',14,'China','Car batteries, radiation shielding'],
  [83,'Bi','Bismuth',208.98,'post-transition',15,6,9.78,544.7,1837,2.02,'[Xe] 4f14 5d10 6s2 6p3','1753',0.0085,'China','Stomach remedies, lead-free solder'],
  [84,'Po','Polonium',209,'post-transition',16,6,9.196,527,1235,2,'[Xe] 4f14 5d10 6s2 6p4','1898',0.0000000002,REACTOR,'Anti-static brushes'],
  [85,'At','Astatine',210,'halogen',17,6,null,575,null,2.2,'[Xe] 4f14 5d10 6s2 6p5','1940',0,LAB,'Experimental cancer therapy'],
  [86,'Rn','Radon',222,'noble-gas',18,6,0.00973,202,211.3,2.2,'[Xe] 4f14 5d10 6s2 6p6','1899',0.0000000004,'Natural radioactive decay','Radiotherapy (historic)'],
  [87,'Fr','Francium',223,'alkali-metal',1,7,null,null,null,0.79,'[Rn] 7s1','1939',0,LAB,'Research only'],
  [88,'Ra','Radium',226,'alkaline-earth',2,7,5.5,973,2010,0.9,'[Rn] 7s2','1898',0.0000009,'Extracted from uranium ore','Cancer radiotherapy'],
  [89,'Ac','Actinium',227,'actinide',null,7,10.07,1323,3471,1.1,'[Rn] 6d1 7s2','1899',0.00000000055,REACTOR,'Targeted alpha therapy'],
  [90,'Th','Thorium',232.04,'actinide',null,7,11.72,2023,5061,1.3,'[Rn] 6d2 7s2','1829',9.6,'India','Potential nuclear fuel, welding rods'],
  [91,'Pa','Protactinium',231.04,'actinide',null,7,15.37,1841,4300,1.5,'[Rn] 5f2 6d1 7s2','1913',0.0000014,'Extracted from uranium ore','Research only'],
  [92,'U','Uranium',238.03,'actinide',null,7,19.1,1405.3,4404,1.38,'[Rn] 5f3 6d1 7s2','1789',2.7,'Kazakhstan','Nuclear power fuel'],
  [93,'Np','Neptunium',237,'actinide',null,7,20.45,917,4273,1.36,'[Rn] 5f4 6d1 7s2','1940',0,REACTOR,'Neutron detectors'],
  [94,'Pu','Plutonium',244,'actinide',null,7,19.816,912.5,3505,1.28,'[Rn] 5f6 7s2','1940',0,REACTOR,'Spacecraft power (RTGs)'],
  [95,'Am','Americium',243,'actinide',null,7,12,1449,2880,1.13,'[Rn] 5f7 7s2','1944',0,REACTOR,'Smoke detectors'],
  [96,'Cm','Curium',247,'actinide',null,7,13.51,1613,3383,1.28,'[Rn] 5f7 6d1 7s2','1944',0,REACTOR,'Mars rover X-ray spectrometers'],
  [97,'Bk','Berkelium',247,'actinide',null,7,14.78,1259,2900,1.3,'[Rn] 5f9 7s2','1949',0,REACTOR,'Making heavier elements'],
  [98,'Cf','Californium',251,'actinide',null,7,15.1,1173,1743,1.3,'[Rn] 5f10 7s2','1950',0,REACTOR,'Neutron sources, reactor start-up'],
  [99,'Es','Einsteinium',252,'actinide',null,7,8.84,1133,null,1.3,'[Rn] 5f11 7s2','1952',0,REACTOR,'Research only'],
  [100,'Fm','Fermium',257,'actinide',null,7,null,1800,null,1.3,'[Rn] 5f12 7s2','1952',0,REACTOR,'Research only'],
  [101,'Md','Mendelevium',258,'actinide',null,7,null,1100,null,1.3,'[Rn] 5f13 7s2','1955',0,LAB,'Research only'],
  [102,'No','Nobelium',259,'actinide',null,7,null,1100,null,1.3,'[Rn] 5f14 7s2','1966',0,LAB,'Research only'],
  [103,'Lr','Lawrencium',266,'actinide',null,7,null,1900,null,1.3,'[Rn] 5f14 7s2 7p1','1961',0,LAB,'Research only'],
  [104,'Rf','Rutherfordium',267,'transition',4,7,null,null,null,null,'[Rn] 5f14 6d2 7s2','1964',0,LAB,'Research only'],
  [105,'Db','Dubnium',268,'transition',5,7,null,null,null,null,'[Rn] 5f14 6d3 7s2','1968',0,LAB,'Research only'],
  [106,'Sg','Seaborgium',269,'transition',6,7,null,null,null,null,'[Rn] 5f14 6d4 7s2','1974',0,LAB,'Research only'],
  [107,'Bh','Bohrium',270,'transition',7,7,null,null,null,null,'[Rn] 5f14 6d5 7s2','1981',0,LAB,'Research only'],
  [108,'Hs','Hassium',269,'transition',8,7,null,null,null,null,'[Rn] 5f14 6d6 7s2','1984',0,LAB,'Research only'],
  [109,'Mt','Meitnerium',278,'unknown',9,7,null,null,null,null,'[Rn] 5f14 6d7 7s2','1982',0,LAB,'Research only'],
  [110,'Ds','Darmstadtium',281,'unknown',10,7,null,null,null,null,'[Rn] 5f14 6d8 7s2','1994',0,LAB,'Research only'],
  [111,'Rg','Roentgenium',282,'unknown',11,7,null,null,null,null,'[Rn] 5f14 6d9 7s2','1994',0,LAB,'Research only'],
  [112,'Cn','Copernicium',285,'unknown',12,7,null,null,null,null,'[Rn] 5f14 6d10 7s2','1996',0,LAB,'Research only'],
  [113,'Nh','Nihonium',286,'unknown',13,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p1','2004',0,LAB,'Research only'],
  [114,'Fl','Flerovium',289,'unknown',14,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p2','1999',0,LAB,'Research only'],
  [115,'Mc','Moscovium',290,'unknown',15,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p3','2003',0,LAB,'Research only'],
  [116,'Lv','Livermorium',293,'unknown',16,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p4','2000',0,LAB,'Research only'],
  [117,'Ts','Tennessine',294,'unknown',17,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p5','2010',0,LAB,'Research only'],
  [118,'Og','Oganesson',294,'unknown',18,7,null,null,null,null,'[Rn] 5f14 6d10 7s2 7p6','2002',0,LAB,'Research only'],
];

export const elements: Element[] = rows.map(
  ([number, symbol, name, mass, category, group, period, density, melt, boil, electronegativity, config, discovered, crust, producer, use]) => ({
    number, symbol, name, mass, category, group, period, density, melt, boil,
    electronegativity, config, discovered, crust, producer, use,
  }),
);
