/**
 * MA SEY — Collection 01 catalogue.
 *
 * This is the single source of product data, shaped so a CMS can replace it later.
 * Anything not confirmed by the designer is a placeholder:
 *   - pricePence: null  → rendered as "£—"
 *   - "TBC"             → rendered in the mute colour
 * Do not fill these in without the designer's sign-off.
 */

export type Category = "jackets" | "skirts" | "tops" | "accessories";
export type Colour = "ice" | "ivory" | "black" | "grey-marl";

export interface Img {
  src: string;
  alt: string;
}

export interface Size {
  label: string;
  available: boolean;
}

export interface Product {
  slug: string;
  name: string;
  category: Category;
  colour: Colour;
  /** Price in pence. null = not yet set by the designer, shown as "£—". */
  pricePence: number | null;
  sizes: Size[];
  /** [0] = main image, [1] = shown on hover in the grid. */
  images: Img[];
  summary: string;
  details: string[];
  composition: string;
  care: string;
  /** Look ids this piece appears in; drives "Complete the look". */
  looks: string[];
  /** Order in the catalogue when sorted by "Featured". */
  order: number;
  todo?: string;
}

export interface Look {
  id: string; // "look-01"
  number: string; // "01"
  name: string;
  /** One-line caption, kept factual until the designer writes copy. */
  caption: string;
  images: Img[];
  productSlugs: string[];
}

export const TBC = "TBC";

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "jackets", label: "Jackets" },
  { value: "skirts", label: "Skirts" },
  { value: "tops", label: "Tops" },
  { value: "accessories", label: "Accessories" },
];

export const COLOURS: { value: Colour; label: string }[] = [
  { value: "ice", label: "Ice" },
  { value: "ivory", label: "Ivory" },
  { value: "black", label: "Black" },
  { value: "grey-marl", label: "Grey marl" },
];

/* TODO(designer): confirm the size run. UK 6–14 is a placeholder. */
const UK_SIZES: Size[] = ["6", "8", "10", "12", "14"].map((label) => ({ label: `UK ${label}`, available: true }));
/* TODO(designer): confirm belt sizing. */
const BELT_SIZES: Size[] = ["S", "M", "L"].map((label) => ({ label, available: true }));

const CARE_TBC = `${TBC}. Care instructions to be confirmed by the designer.`;
const COMPOSITION_TBC = `${TBC}. Fabric composition to be confirmed by the designer.`;

const img = (dir: string, file: string, alt: string): Img => ({ src: `/images/${dir}/${file}.jpg`, alt });

const L1 = "look-01-ice-collarless-suit";
const L2 = "look-02-ice-funnel-belted-suit";
const L3 = "look-03-marl-knit-ice-skirt";
const L4 = "look-04-marl-knit-black-skirt";
const L5 = "look-05-black-leather-suit";
const L6 = "look-06-ivory-jacket-gathered-skirt";
const D = "details";

export const products: Product[] = [
  {
    slug: "funnel-collar-jacket-ice",
    name: "Funnel-collar jacket",
    category: "jackets",
    colour: "ice",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L2, "02", "Funnel-collar jacket in ice leather, worn with the steel-ball belt, front"),
      img(L2, "04", "Funnel-collar jacket in ice leather, back, showing the high standing collar"),
      img(L2, "01", "Funnel-collar jacket and ice pencil skirt, full length, front"),
      img(L2, "03", "Funnel-collar jacket, side view"),
      img(L2, "05", "Funnel-collar jacket, back view at a distance"),
    ],
    summary: "Ice leather jacket with a high standing collar and steel-ball cuff fastenings.",
    details: ["Ice leather", "High standing funnel collar", "Steel-ball cuff fastenings"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-02"],
    order: 1,
  },
  {
    slug: "collarless-v-neck-jacket-ice",
    name: "Collarless V-neck jacket",
    category: "jackets",
    colour: "ice",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L1, "01", "Collarless V-neck jacket in ice leather, front, worn with the ice pencil skirt"),
      img(L1, "04", "Collarless V-neck jacket, back"),
      img(L1, "02", "Collarless V-neck jacket, three-quarter view"),
      img(L1, "03", "Collarless V-neck jacket, side view"),
    ],
    summary: "Ice leather jacket, collarless with a V-neck, closed by a single steel-ball button.",
    details: ["Ice leather", "Collarless V-neck", "Single steel-ball button"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-01", "look-06"],
    order: 2,
    todo: "Confirm with the designer: is the look-06 ivory jacket this same piece photographed in different light, or a separate ivory piece?",
  },
  {
    slug: "collarless-jacket-black",
    name: "Collarless jacket",
    category: "jackets",
    colour: "black",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L5, "02", "Collarless jacket in black leather, front, close"),
      img(L5, "04", "Collarless jacket in black leather, side view"),
      img(L5, "01", "Black leather suit, full length, front"),
      img(L5, "03", "Black leather suit, side view"),
      img(L5, "05", "Black leather suit, three-quarter view"),
    ],
    summary: "Black leather collarless jacket with a snap front.",
    details: ["Black leather", "Collarless", "Snap front"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-05"],
    order: 3,
  },
  {
    slug: "pencil-skirt-ice",
    name: "Pencil skirt",
    category: "skirts",
    colour: "ice",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L3, "03", "Pencil skirt in ice leather, front, worn with the steel-ball belt"),
      img(L2, "04", "Pencil skirt in ice leather, back, showing the slit and raw hem"),
      img(D, "skirt-and-belt-on-form", "Ice pencil skirt and belt on a dress form"),
      img(L1, "04", "Ice pencil skirt worn with the collarless jacket, back"),
    ],
    summary: "Ice leather pencil skirt with a raw hem and a back slit.",
    details: ["Ice leather", "Raw hem", "Back slit"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-01", "look-02", "look-03"],
    order: 4,
  },
  {
    slug: "pencil-skirt-black",
    name: "Pencil skirt",
    category: "skirts",
    colour: "black",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L4, "03", "Pencil skirt in black leather, back, gathered with a steel stud"),
      img(L4, "01", "Black pencil skirt worn with the grey marl knit, front"),
      img(L4, "02", "Black pencil skirt, three-quarter view"),
      img(L5, "03", "Black pencil skirt worn with the black leather jacket, side"),
    ],
    summary: "Black leather pencil skirt, gathered at the back with a steel stud.",
    details: ["Black leather", "Back gathered with a steel stud"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-04", "look-05"],
    order: 5,
  },
  {
    slug: "gathered-skirt-ivory",
    name: "Gathered skirt",
    category: "skirts",
    colour: "ivory",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L6, "gathered-skirt-flat", "Gathered skirt in ivory leather laid flat, front gathered to a steel ball"),
      img(L6, "01", "Ivory gathered skirt worn with the ivory collarless jacket"),
    ],
    summary: "Ivory leather skirt, gathered at the front to a steel ball.",
    details: ["Ivory leather", "Front gathered to a steel ball"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-06"],
    order: 6,
  },
  {
    slug: "marl-knit-top",
    name: "Marl knit top",
    category: "tops",
    colour: "grey-marl",
    pricePence: null,
    sizes: UK_SIZES,
    images: [
      img(L3, "01", "Grey marl knit top, fitted with long sleeves and a crew neck, front"),
      img(L4, "01", "Grey marl knit top worn with the black pencil skirt"),
      img(L3, "02", "Grey marl knit top, side view"),
      img(L4, "02", "Grey marl knit top, three-quarter view"),
    ],
    summary: "Grey marl knit, fitted, with long sleeves and a crew neck.",
    details: ["Grey marl knit", "Fitted", "Long sleeve", "Crew neck"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-03", "look-04"],
    order: 7,
  },
  {
    slug: "steel-ball-belt",
    name: "Steel-ball belt",
    category: "accessories",
    colour: "ivory",
    pricePence: null,
    sizes: BELT_SIZES,
    images: [
      img(D, "belt", "Steel-ball belt in ivory leather, hanging, showing the steel-ball studs"),
      img(D, "skirt-and-belt-on-form", "Steel-ball belt worn on a dress form over the ice pencil skirt"),
      img(L2, "02", "Steel-ball belt worn over the funnel-collar jacket"),
      img(L3, "03", "Steel-ball belt worn at the waist of the ice pencil skirt"),
    ],
    summary: "Narrow ivory leather belt with a steel-ball stud fastening.",
    details: ["Ivory leather", "Steel-ball stud fastening"],
    composition: COMPOSITION_TBC,
    care: CARE_TBC,
    looks: ["look-02", "look-03"],
    order: 8,
  },
];

export const looks: Look[] = [
  {
    id: "look-01",
    number: "01",
    name: "Ice collarless suit",
    caption: "Collarless V-neck jacket, pencil skirt. Ice leather.",
    images: [
      img(L1, "01", "Look 01: ice collarless V-neck jacket and ice pencil skirt, front"),
      img(L1, "04", "Look 01, back"),
      img(L1, "02", "Look 01, three-quarter view"),
      img(L1, "03", "Look 01, side view"),
    ],
    productSlugs: ["collarless-v-neck-jacket-ice", "pencil-skirt-ice"],
  },
  {
    id: "look-02",
    number: "02",
    name: "Funnel collar, belted",
    caption: "Funnel-collar jacket, steel-ball belt, pencil skirt. Ice leather.",
    images: [
      img(L2, "01", "Look 02: ice funnel-collar jacket, steel-ball belt and ice pencil skirt, front"),
      img(L2, "05", "Look 02, back"),
      img(L2, "02", "Look 02, front, close"),
      img(L2, "03", "Look 02, side view"),
      img(L2, "04", "Look 02, back, close"),
    ],
    productSlugs: ["funnel-collar-jacket-ice", "steel-ball-belt", "pencil-skirt-ice"],
  },
  {
    id: "look-03",
    number: "03",
    name: "Marl knit, ice skirt",
    caption: "Marl knit top, pencil skirt, steel-ball belt.",
    images: [
      img(L3, "01", "Look 03: grey marl knit top, ice pencil skirt and belt, front"),
      img(L3, "02", "Look 03, side view"),
      img(L3, "03", "Look 03, waist detail with the belt"),
    ],
    productSlugs: ["marl-knit-top", "pencil-skirt-ice", "steel-ball-belt"],
  },
  {
    id: "look-04",
    number: "04",
    name: "Marl knit, black skirt",
    caption: "Marl knit top, black pencil skirt gathered with a steel stud.",
    images: [
      img(L4, "01", "Look 04: grey marl knit top and black pencil skirt, front"),
      img(L4, "03", "Look 04, back, showing the steel-stud gather"),
      img(L4, "02", "Look 04, three-quarter view"),
    ],
    productSlugs: ["marl-knit-top", "pencil-skirt-black"],
  },
  {
    id: "look-05",
    number: "05",
    name: "Black leather suit",
    caption: "Collarless jacket, pencil skirt. Black leather.",
    images: [
      img(L5, "01", "Look 05: black leather collarless jacket and black pencil skirt, front"),
      img(L5, "03", "Look 05, side view"),
      img(L5, "02", "Look 05, front, close"),
      img(L5, "04", "Look 05, side view, arms folded"),
      img(L5, "05", "Look 05, three-quarter view"),
    ],
    productSlugs: ["collarless-jacket-black", "pencil-skirt-black"],
  },
  {
    id: "look-06",
    number: "06",
    name: "Ivory jacket, gathered skirt",
    caption: "Collarless jacket, skirt gathered to a steel ball. Ivory leather.",
    images: [
      img(L6, "01", "Look 06: ivory collarless jacket and ivory gathered skirt with steel ball"),
      img(L6, "gathered-skirt-flat", "Look 06, the gathered skirt laid flat"),
    ],
    // TODO(designer): confirm whether the look-06 jacket is the ice collarless V-neck jacket or a separate ivory piece.
    productSlugs: ["collarless-v-neck-jacket-ice", "gathered-skirt-ivory"],
  },
];

export const detailImages = {
  belt: img(D, "belt", "Steel-ball belt, hanging"),
  form: img(D, "skirt-and-belt-on-form", "Skirt and belt on a dress form"),
  label: img(D, "label", "The MA SEY woven label"),
  labelWide: img(D, "label-wide", "The MA SEY woven label on white"),
};

/** Measurements of the studio dress form, shown on hover on the home page. TODO(designer): confirm. */
export const formMeasurements = { bust: "84", waist: "64", hip: "90", unit: "cm", note: TBC };

/** Size guide (body measurements in cm). TODO(designer): replace every TBC. */
export const sizeGuide = {
  columns: ["Size", "Bust", "Waist", "Hip"],
  rows: UK_SIZES.map((s) => [s.label, TBC, TBC, TBC]),
  belt: BELT_SIZES.map((s) => [s.label, TBC]),
};

export const shipping = {
  /** TODO(designer): set the free-shipping threshold. null = not yet decided. */
  freeShippingThresholdPence: null as number | null,
  /** Placeholder UK rate used by test checkout only. */
  testShippingPence: 0,
  countries: ["GB"] as const, // TODO(designer): confirm shipping countries
  note: "Shipping rates, delivery times and returns policy to be confirmed (TBC).",
};

/**
 * Amount charged per item in Stripe TEST mode only, while prices are not set.
 * The site still shows "£—". The checkout route refuses live keys.
 */
export const TEST_PLACEHOLDER_PRICE_PENCE = 100;

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getLook = (id: string) => looks.find((l) => l.id === id);
export const productsForLook = (look: Look) =>
  look.productSlugs.map((s) => getProduct(s)).filter((p): p is Product => Boolean(p));
export const colourLabel = (c: Colour) => COLOURS.find((x) => x.value === c)?.label ?? c;
export const displayName = (p: Product) => `${p.name}, ${colourLabel(p.colour).toLowerCase()}`;
