import type {
  CategorySlug,
  FaqItem,
  Inquiry,
  LegalSlug,
  Product,
  Review,
} from './types';

export const BRAND_ASSETS = {
  heroSanctuary: '/src/assets/images/hero_botanical_sanctuary_1798108472736.jpg',
  heroSprayFilm: '/src/assets/images/hero_spray_mist_film_1798110386237.jpg',
  heroElixirFilm: '/src/assets/images/hero_elixir_pour_film_1798110384961.jpg',
  heroSaltFilm: '/src/assets/images/hero_salt_botanical_film_1798110387505.jpg',
  hairCare: '/src/assets/images/category_hair_care_1798108474020.jpg',
  faceCare: '/src/assets/images/category_face_care_1798108474474.jpg',
  bodyWellness: '/src/assets/images/category_body_wellness_1798108474285.jpg',
  storyLab: '/src/assets/images/alchemy_story_lab_1798108474967.jpg',
  elixirSpotlight: '/src/assets/images/signature_elixir_spotlight_1798108475027.jpg',
} as const;

export const COMPANY_INFO = {
  brandName: 'Vanya Earth',
  legalEntity: 'B Future Innovation UK Ltd',
  companyNumber: '15978560',
  vatNumber: 'GB 488 4181 50',
  icoRegistration: 'ZB598412',
  address: '114 Hope Street, Sheerness, England, ME12 1QD',
  email: 'parth.mehta@bfuturecompany.uk',
  phone: '+44 (0) 20 7946 0912',
  whatsapp: '+44 7700 900123',
  hours: 'Monday – Friday: 9:00 AM – 6:00 PM GMT',
  website: 'https://vanyaearth.com',
  freeShippingThreshold: 40,
  standardShippingFee: 4.5,
  expressShippingFee: 7.95,
  vatRate: 0.2,
  phRange: 'pH 7.4–7.8',
  dispatchPromise: 'Royal Mail Tracked 48',
  guaranteeDays: 30,
  ratingDisplay: '4.9',
  verifiedCountLabel: '850+',
} as const;

export const CATEGORIES: {
  slug: CategorySlug;
  name: string;
  countLabel: string;
  subtitle: string;
  description: string;
  startingPrice: number;
  image: string;
  accent: string;
}[] = [
  {
    slug: 'hair-care',
    name: 'Hair Care',
    countLabel: '5 Formulations',
    subtitle: 'Physiological Scalp Care',
    description:
      'Alkaline shampoos, clarifying conditioners, and root oils calibrated to dissolve hard water buildup and nurture follicle vitality.',
    startingPrice: 24,
    image: BRAND_ASSETS.hairCare,
    accent: '#53347F',
  },
  {
    slug: 'face-care',
    name: 'Face Care',
    countLabel: '3 Formulations',
    subtitle: 'Cellular Radiance',
    description:
      'Cold-pressed botanical cleansers and luminous face nectar buffered to respect your lipid barrier and restore natural clarity.',
    startingPrice: 22,
    image: BRAND_ASSETS.faceCare,
    accent: '#6F48A3',
  },
  {
    slug: 'body-wellness',
    name: 'Body & Wellness',
    countLabel: '4 Formulations',
    subtitle: 'Restorative Bath Rituals',
    description:
      'Aromatherapeutic shower gels, velveteen body oil, and mineral soaking salts that turn daily bathing into a restorative sanctuary.',
    startingPrice: 18,
    image: BRAND_ASSETS.bodyWellness,
    accent: '#422768',
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-hc-001',
    slug: 'shampoo-smooth-and-silk-300ml',
    sku: 'VE-HC-001',
    ritualNumber: 'Hair Care Ritual No. 001',
    name: 'Shampoo Smooth & Silk',
    category: 'hair-care',
    categoryLabel: 'Hair Care',
    shortDescription:
      'Alkaline formulated shampoo for dry hair to cleanse, nourish, and impart smooth silk texture.',
    fullDescription:
      'Crafted specifically for dry, brittle, or hard-water-stressed hair, Shampoo Smooth & Silk pairs rice and potato botanical starches with mango leaf, amla fruit, and cold-pressed nigella seed oil. Buffered to physiological alkaline pH 7.4–7.8, it gently lifts mineral residue without stripping the scalp mantle.',
    price: 24,
    originalPrice: 28,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Best Seller',
    targetConcern: 'Dry Hair & Frizz',
    formulaType: 'Alkaline Formulated · Gentle Silk Cleanse',
    keyBotanicals: ['Mango Leaf', 'Amla Fruit', 'Nigella Seed Oil', 'Neem Leaf', 'Rice Starch'],
    inci: 'Aqua (Water), Oryza Sativa (Rice) Starch, Solanum Tuberosum (Potato) Starch, Mangifera Indica (Mango) Leaf Extract, Glycerin, Phyllanthus Emblica (Amla) Fruit Extract, Nigella Sativa (Nigella) Seed Oil, Sodium Chloride, Azadirachta Indica (Neem) Leaf Extract, Acetic Acid.',
    directions:
      'Apply generously to thoroughly wet hair. Massage gently into the scalp with fingertips for 60 seconds to dissolve mineral deposits. Rinse cleanly with warm water and follow with Hair Conditioner for Dry Hair.',
    ritualSteps: [
      {
        step: '01',
        title: 'Saturate',
        detail: 'Rinse hair thoroughly with warm water to open the surface layer and soften mineral film.',
      },
      {
        step: '02',
        title: 'Massage',
        detail: 'Work a measured pump through scalp and roots using circular fingertip motions for one minute.',
      },
      {
        step: '03',
        title: 'Finish',
        detail: 'Rinse completely and seal lengths with Hair Conditioner for Dry Hair for lasting silkiness.',
      },
    ],
    benefits: [
      'Helps counteract dry, dull strands caused by hard UK tap water.',
      'Botanical starches and amla fruit leave lengths smooth and manageable.',
      'Zero sulfates (SLS/SLES), parabens, silicones, or synthetic fragrance.',
      'Protected in recyclable violet apothecary glass.',
    ],
    caution:
      'Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly with clean water if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 48,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.hairCare,
    vesselType: 'pump',
    vesselTint: '#361c5c',
    liquidTint: '#6c48a1',
    accentHex: '#b69fdc',
  },
  {
    id: 'prod-hc-002',
    slug: 'shampoo-nutra-cleanse-300ml',
    sku: 'VE-HC-002',
    ritualNumber: 'Hair Care Ritual No. 002',
    name: 'Shampoo Nutra Cleanse',
    category: 'hair-care',
    categoryLabel: 'Hair Care',
    shortDescription:
      'Alkaline clarifying shampoo for oily hair with Ginger Root, Soapberry, and Eucalyptus.',
    fullDescription:
      'Engineered to refresh congested scalps and lift excess sebum cleanly, Shampoo Nutra Cleanse blends natural saponins from soapberry with invigorating ginger root and eucalyptus. Calibrated to alkaline pH 7.4–7.8, it clarifies thoroughly while preserving natural scalp equilibrium.',
    price: 24,
    originalPrice: 28,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Scalp Clarifying',
    targetConcern: 'Oily Scalp & Buildup',
    formulaType: 'Alkaline Clarifying · Refreshing Botanical Cleanse',
    keyBotanicals: ['Ginger Root', 'Soapberry', 'Eucalyptus'],
    inci: 'Aqua (Water), Sapindus Mukorossi (Soapberry) Fruit Extract, Zingiber Officinale (Ginger) Root Extract, Eucalyptus Globulus Leaf Extract, Glycerin, Sodium Chloride, Acetic Acid.',
    directions:
      'Distribute evenly across wet hair and scalp. Lather gently with fingertips, focusing on oily roots and crown. Rinse thoroughly with lukewarm water.',
    ritualSteps: [
      {
        step: '01',
        title: 'Reset',
        detail: 'Thoroughly wet hair from scalp to ends so botanical saponins disperse evenly.',
      },
      {
        step: '02',
        title: 'Clarify',
        detail: 'Massage ginger and eucalyptus emulsion across the scalp to lift excess oil and city residue.',
      },
      {
        step: '03',
        title: 'Balance',
        detail: 'Rinse cleanly and pair with Hair Conditioner for Oily Hair from mid-lengths downward.',
      },
    ],
    benefits: [
      'Natural soapberry cleanses without harsh synthetic detergents.',
      'Eucalyptus and ginger root invigorate the scalp with crisp botanical clarity.',
      'Balances oily roots while leaving hair weightless and airy.',
      'Formulated without SLS, SLES, parabens, or silicones.',
    ],
    caution:
      'Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly with clean water if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 41,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.hairCare,
    vesselType: 'pump',
    vesselTint: '#2b164b',
    liquidTint: '#5d3e8f',
    accentHex: '#9d82cb',
  },
  {
    id: 'prod-hc-003',
    slug: 'hair-root-oil-300ml',
    sku: 'VE-HC-003',
    ritualNumber: 'Hair Care Ritual No. 003',
    name: 'Hair Root Oil',
    category: 'hair-care',
    categoryLabel: 'Hair Care',
    shortDescription:
      'Alkaline root strengthening oil with Argan Kernel, Jojoba, Hibiscus, Holy Basil, and Jasmine.',
    fullDescription:
      'A rich, restorative pre-wash scalp and root treatment uniting cold-pressed argan kernel and jojoba oils with revered botanical extracts of hibiscus flower, holy basil (tulsi), and jasmine. Formulated to nourish hair follicles, support natural resilience, and soften dry scalp.',
    price: 28,
    originalPrice: 34,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Award Winner',
    targetConcern: 'Root Strength & Dry Scalp',
    formulaType: 'Cold-Pressed Botanical Oil · Pre-Wash Treatment',
    keyBotanicals: ['Argan Kernel', 'Jojoba', 'Hibiscus', 'Holy Basil (Tulsi)', 'Jasmine'],
    inci: 'Argania Spinosa (Argan) Kernel Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Hibiscus Rosa-Sinensis Flower Extract, Ocimum Tenuiflorum (Holy Basil) Extract, Jasminum Officinale (Jasmine) Flower Oil.',
    directions:
      'Part dry hair into sections and massage a small amount directly into the scalp and roots. Leave for 30 minutes or overnight for deeper conditioning before washing with your Vanya Earth shampoo.',
    ritualSteps: [
      {
        step: '01',
        title: 'Part & Apply',
        detail: 'Dispense oil along hair partings directly onto dry scalp.',
      },
      {
        step: '02',
        title: 'Slow Massage',
        detail: 'Use slow circular pressure for 3–5 minutes to soothe tension and distribute nectar evenly.',
      },
      {
        step: '03',
        title: 'Cleanse',
        detail: 'Allow botanical oils to steep, then rinse cleanly with Shampoo Smooth & Silk or Nutra Cleanse.',
      },
    ],
    benefits: [
      'Nourishes roots and softens dry, flaky scalps stressed by seasonal shifts.',
      'Lightweight jojoba and argan base rinses cleanly without heaviness.',
      'Infused with aromatic hibiscus, tulsi, and jasmine for a grounding ritual.',
    ],
    caution:
      'Use as directed. If irritation occurs discontinue use. Avoid contact with eyes. For external use only. Keep out of reach of children. Store away from direct sunlight. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 34,
    rating: 5.0,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.elixirSpotlight,
    vesselType: 'dropper',
    vesselTint: '#3b1d5e',
    liquidTint: '#c98a1c',
    accentHex: '#f5b942',
  },
  {
    id: 'prod-hc-004',
    slug: 'hair-conditioner-dry-hair-240g',
    sku: 'VE-HC-004',
    ritualNumber: 'Hair Care Ritual No. 004',
    name: 'Hair Conditioner for Dry Hair',
    category: 'hair-care',
    categoryLabel: 'Hair Care',
    shortDescription:
      'Deeply moisturising botanical conditioner for dry hair with Coconut Fruit, Jasmine, Avocado, and ProVitamin B5.',
    fullDescription:
      'A velvety alkaline conditioning treatment tailored for parched, coarse, or moisture-depleted strands. Enriched with coconut fruit extract, avocado, aromatic jasmine, and ProVitamin B5 to restore supple slip and effortless detangling without synthetic silicones.',
    price: 26,
    originalPrice: 30,
    size: '240G e NET WT 8.46 OZ',
    label: 'Intense Moisture',
    targetConcern: 'Dryness & Detangling',
    formulaType: 'Alkaline Conditioning Mask · Silicone-Free',
    keyBotanicals: ['Coconut Fruit', 'Jasmine', 'Avocado', 'ProVitamin B5'],
    inci: 'Aqua (Water), Cocos Nucifera (Coconut) Fruit Extract, Persea Gratissima (Avocado) Oil, Panthenol (ProVitamin B5), Jasminum Officinale (Jasmine) Extract, Glycerin, Cetearyl Alcohol.',
    directions:
      'After cleansing, squeeze excess water from hair. Smooth through mid-lengths to ends, leave on for 2–4 minutes, and rinse thoroughly with cool-to-lukewarm water.',
    ritualSteps: [
      {
        step: '01',
        title: 'Prepare',
        detail: 'Gently press excess moisture from hair after rinsing shampoo.',
      },
      {
        step: '02',
        title: 'Envelope',
        detail: 'Smooth conditioner along mid-lengths and ends where dryness concentrates.',
      },
      {
        step: '03',
        title: 'Rinse Cool',
        detail: 'Rest 2–4 minutes before rinsing thoroughly for soft, natural lustre.',
      },
    ],
    benefits: [
      'Deeply hydrates parched lengths without heavy silicone buildup.',
      'Avocado lipids and ProVitamin B5 cushion fragile strands.',
      'Delicate jasmine aroma leaves hair subtly perfumed.',
    ],
    caution:
      'Use as directed. Avoid contact with eyes; rinse thoroughly if contact occurs. For external use only. Store in a cool, dry place. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 29,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.hairCare,
    vesselType: 'jar',
    vesselTint: '#3f2067',
    liquidTint: '#e9dff5',
    accentHex: '#b69fdc',
  },
  {
    id: 'prod-hc-005',
    slug: 'hair-conditioner-oily-hair-240g',
    sku: 'VE-HC-005',
    ritualNumber: 'Hair Care Ritual No. 005',
    name: 'Hair Conditioner for Oily Hair',
    category: 'hair-care',
    categoryLabel: 'Hair Care',
    shortDescription:
      'Weightless clarifying conditioner for oily hair with Peppermint, Shikakai, Lemon Peel, and ProVitamin B5.',
    fullDescription:
      'Balanced specifically for fine or oil-prone hair that craves clean hydration without limpness. Combining cooling peppermint, traditional shikakai botanical extract, lemon peel, and ProVitamin B5, this lightweight formula leaves hair airy, detangled, and fresh.',
    price: 26,
    originalPrice: 30,
    size: '240G e NET WT 8.46 OZ',
    label: 'Clarifying',
    targetConcern: 'Oily Hair & Weightless Volume',
    formulaType: 'Weightless Alkaline Conditioner · Silicone-Free',
    keyBotanicals: ['Peppermint', 'Shikakai', 'Lemon Peel', 'ProVitamin B5'],
    inci: 'Aqua (Water), Acacia Concinna (Shikakai) Fruit Extract, Mentha Piperita (Peppermint) Oil, Citrus Limon (Lemon) Peel Extract, Panthenol (ProVitamin B5), Glycerin, Cetearyl Alcohol.',
    directions:
      'Following Shampoo Nutra Cleanse, apply lightly from mid-lengths to tips avoiding the scalp. Leave for 1–2 minutes and rinse completely with cool water.',
    ritualSteps: [
      {
        step: '01',
        title: 'Target Ends',
        detail: 'Apply a modest scoop strictly from ear level down through hair ends.',
      },
      {
        step: '02',
        title: 'Invigorate',
        detail: 'Let peppermint and shikakai smooth tangles for 1–2 minutes.',
      },
      {
        step: '03',
        title: 'Lift & Rinse',
        detail: 'Rinse cleanly until lengths feel featherlight and resilient.',
      },
    ],
    benefits: [
      'Detangles cleanly with zero heavy residue or root collapse.',
      'Lemon peel and shikakai clarify shine and natural movement.',
      '100% free from silicones, sulfates, and synthetic fragrance.',
    ],
    caution:
      'Use as directed. Avoid contact with eyes. For external use only. Store in a cool, dry place. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 31,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.hairCare,
    vesselType: 'jar',
    vesselTint: '#311a54',
    liquidTint: '#dfd8ec',
    accentHex: '#a58cd1',
  },
  {
    id: 'prod-fc-001',
    slug: 'facewash-hydrating-actives-300ml',
    sku: 'VE-FC-001',
    ritualNumber: 'Face Care Ritual No. 001',
    name: 'Facewash with Hydrating Actives',
    category: 'face-care',
    categoryLabel: 'Face Care',
    shortDescription:
      'Alkaline hydrating facewash for dry skin enriched with Peach Fruit, Apple Extract, and Moringa.',
    fullDescription:
      'A gentle physiological alkaline facial cleanser crafted to comfort dry, tight, or moisture-compromised complexions. Enriched with peach fruit, apple extract, moringa leaf, and lemon peel, it clears daily impurities while leaving the skin soft, supple, and calm.',
    price: 22,
    originalPrice: 26,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Deep Hydration',
    targetConcern: 'Dry & Dehydrated Skin',
    formulaType: 'Alkaline Gentle Gel Cleanser · Barrier Respecting',
    keyBotanicals: ['Peach Fruit', 'Apple Extract', 'Moringa Leaf', 'Lemon Peel'],
    inci: 'Aqua (Water), Prunus Persica (Peach) Fruit Extract, Pyrus Malus (Apple) Fruit Extract, Moringa Oleifera Leaf Extract, Citrus Limon (Lemon) Peel Extract, Glycerin, Sodium Chloride.',
    directions:
      'Dispense one pump onto damp palms and massage lightly across face and neck using upward circular motions. Rinse thoroughly with lukewarm water and pat dry with a soft towel.',
    ritualSteps: [
      {
        step: '01',
        title: 'Dampen',
        detail: 'Splash face gently with lukewarm water to soften surface dust.',
      },
      {
        step: '02',
        title: 'Emulsify',
        detail: 'Sweep one pump over cheeks, forehead, and neck for 45 seconds without scrubbing.',
      },
      {
        step: '03',
        title: 'Seal Hydration',
        detail: 'Pat dry and immediately press 2–3 drops of Face Oil into slightly damp skin.',
      },
    ],
    benefits: [
      'Cleanses thoroughly without leaving that stripped, tight post-wash feeling.',
      'Peach and apple botanical extracts nurture soft, supple radiance.',
      'Buffered to physiological alkaline pH 7.4–7.8 to defend against hard water.',
    ],
    caution:
      'Use as directed. Avoid direct contact with eyes. Discontinue use if irritation occurs. For external use only. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 52,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.faceCare,
    vesselType: 'pump',
    vesselTint: '#482973',
    liquidTint: '#c8b2e3',
    accentHex: '#d3bfe8',
  },
  {
    id: 'prod-fc-002',
    slug: 'facewash-oily-skin-300ml',
    sku: 'VE-FC-002',
    ritualNumber: 'Face Care Ritual No. 002',
    name: 'Facewash for Oily Skin',
    category: 'face-care',
    categoryLabel: 'Face Care',
    shortDescription:
      'Alkaline purifying facewash for oily skin with Holy Basil (Tulsi), Centella Asiatica, and Lemon Peel.',
    fullDescription:
      'Designed for shine-prone, congested, or combination skin, Facewash for Oily Skin harnesses clarifying holy basil (tulsi), soothing centella asiatica, and bright lemon peel. Its calm alkaline profile lifts excess sebum and urban pollutants cleanly without triggering rebound oiliness.',
    price: 22,
    originalPrice: 26,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Pore Clarifying',
    targetConcern: 'Oily & Combination Skin',
    formulaType: 'Alkaline Purifying Cleanser · Sebum Balancing',
    keyBotanicals: ['Holy Basil (Tulsi)', 'Centella Asiatica', 'Lemon Peel'],
    inci: 'Aqua (Water), Ocimum Tenuiflorum (Holy Basil) Extract, Centella Asiatica Extract, Citrus Limon (Lemon) Peel Extract, Glycerin, Sodium Chloride.',
    directions:
      'Massage one pump onto damp skin morning and evening, paying close attention to the T-zone. Rinse thoroughly with cool-to-lukewarm water and pat dry.',
    ritualSteps: [
      {
        step: '01',
        title: 'Refresh',
        detail: 'Wet face and palms with cool-to-lukewarm water.',
      },
      {
        step: '02',
        title: 'Purify T-Zone',
        detail: 'Focus delicate circular massage across forehead, nose, and chin for 45 seconds.',
      },
      {
        step: '03',
        title: 'Restore Calm',
        detail: 'Rinse cleanly so skin feels balanced, matte, and composed.',
      },
    ],
    benefits: [
      'Clarifies congested pores and daily shine without over-drying.',
      'Centella asiatica comforts reactive skin while tulsi purifies.',
      'Strictly sulfate-free, paraben-free, and vegan.',
    ],
    caution:
      'Use as directed. Avoid direct contact with eyes. Discontinue use if irritation occurs. For external use only. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 46,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.faceCare,
    vesselType: 'pump',
    vesselTint: '#361f5e',
    liquidTint: '#9f86c9',
    accentHex: '#b69fdc',
  },
  {
    id: 'prod-fc-003',
    slug: 'face-oil-100ml',
    sku: 'VE-FC-003',
    ritualNumber: 'Face Care Ritual No. 003',
    name: 'Face Oil',
    category: 'face-care',
    categoryLabel: 'Face Care',
    shortDescription:
      'Luminous alkaline face nectar with Holy Grass, Sea Kelp, White Waterlily, and Rice Bran Oil.',
    fullDescription:
      'Our crown facial elixir. Cold-pressed rice bran oil forms a silky, fast-absorbing canvas infused with holy grass, mineral-rich sea kelp, and delicate white waterlily extract. Pressed gently into damp skin, it leaves a serene, luminous finish while protecting the epidermal barrier overnight.',
    price: 32,
    originalPrice: 38,
    size: '100mL e 3.38 US FL. OZ',
    label: 'Radiant Glow',
    targetConcern: 'Dullness & Barrier Radiance',
    formulaType: 'Cold-Pressed Botanical Elixir · Luminous Finish',
    keyBotanicals: ['Holy Grass', 'Sea Kelp', 'White Waterlily', 'Rice Bran Oil'],
    inci: 'Oryza Sativa (Rice) Bran Oil, Hierochloe Odorata (Holy Grass) Extract, Laminaria Digitata (Sea Kelp) Extract, Nymphaea Alba (White Waterlily) Flower Extract.',
    directions:
      'Warm 2–3 drops between palms after cleansing. Gently press over cheeks, forehead, neck, and décolleté morning or evening on slightly damp skin.',
    ritualSteps: [
      {
        step: '01',
        title: 'Warm the Nectar',
        detail: 'Dispense 2–3 drops into clean palms and press hands together gently.',
      },
      {
        step: '02',
        title: 'Inhale & Press',
        detail: 'Cup palms near face to breathe in delicate botanical aromatics, then press into damp skin.',
      },
      {
        step: '03',
        title: 'Lift',
        detail: 'Glide fingertips outward from the centre of the face along cheekbones and jawline.',
      },
    ],
    benefits: [
      'Imparts immediate luminous suppleness with zero greasy film.',
      'White waterlily and sea kelp nourish calm, hydrated luminosity.',
      'Housed in light-shielding violet apothecary glass to preserve delicate lipids.',
    ],
    caution:
      'Patch test prior to first use. Avoid eye area. For external use only. Store upright away from direct sunlight. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 27,
    rating: 5.0,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.elixirSpotlight,
    vesselType: 'dropper',
    vesselTint: '#3e1e68',
    liquidTint: '#e3a524',
    accentHex: '#f5b942',
  },
  {
    id: 'prod-bw-001',
    slug: 'shower-gel-hydration-300ml',
    sku: 'VE-BW-001',
    ritualNumber: 'Body & Wellness Ritual No. 001',
    name: 'Shower Gel Hydration',
    category: 'body-wellness',
    categoryLabel: 'Body & Wellness',
    shortDescription:
      'Alkaline body wash for dry skin with Sandalwood, Agarwood, Centella, and Rice Extract.',
    fullDescription:
      'A deeply comforting daily shower ritual formulated to envelop dry skin in warm botanical aromatics of sandalwood and agarwood. Blended with soothing centella and softening rice extract at alkaline pH 7.4–7.8 to leave limbs calm, smooth, and delicately scented.',
    price: 20,
    originalPrice: 24,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Sensory Luxury',
    targetConcern: 'Dry Body Skin',
    formulaType: 'Alkaline Hydrating Body Wash · Sulfate-Free',
    keyBotanicals: ['Sandalwood', 'Agarwood', 'Centella Asiatica', 'Rice Extract'],
    inci: 'Aqua (Water), Santalum Album (Sandalwood) Oil, Aquilaria Agallocha (Agarwood) Extract, Centella Asiatica Extract, Oryza Sativa (Rice) Extract, Glycerin, Sodium Chloride.',
    directions:
      'Lather generously onto damp skin with hands or a natural bath sponge. Breathe in the warm woody aroma, then rinse cleanly with warm water.',
    ritualSteps: [
      {
        step: '01',
        title: 'Warm Steam',
        detail: 'Step into warm water to awaken the sandalwood and agarwood aromatics.',
      },
      {
        step: '02',
        title: 'Envelope',
        detail: 'Smooth rich botanical lather across arms, torso, and legs.',
      },
      {
        step: '03',
        title: 'Lock Moisture',
        detail: 'Pat skin partially dry and follow with Body Oil for velveteen softness.',
      },
    ],
    benefits: [
      'Cleanses gently without stripping dry skin in hard water areas.',
      'Grounded, meditative aroma of authentic sandalwood and agarwood.',
      'Zero SLS/SLES, parabens, or synthetic dyes.',
    ],
    caution:
      'Use as directed. Avoid contact with eyes. For external use only. Keep out of reach of children. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 44,
    rating: 4.9,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: 'pump',
    vesselTint: '#321754',
    liquidTint: '#8b63bd',
    accentHex: '#b69fdc',
  },
  {
    id: 'prod-bw-002',
    slug: 'body-oil-100ml',
    sku: 'VE-BW-002',
    ritualNumber: 'Body & Wellness Ritual No. 002',
    name: 'Body Oil',
    category: 'body-wellness',
    categoryLabel: 'Body & Wellness',
    shortDescription:
      'Alkaline relaxing body oil with Avocado, Lotus, White Waterlily, and Rice Bran Oil.',
    fullDescription:
      'A serene, fast-absorbing botanical body oil blending nutrient-dense avocado and rice bran oils with soothing lotus and white waterlily extracts. Applied post-bath while skin remains dewy, it restores velveteen comfort and calm aromatic repose.',
    price: 28,
    originalPrice: 34,
    size: '100mL e 3.38 US FL. OZ',
    label: 'Velveteen Touch',
    targetConcern: 'Body Hydration & Relaxation',
    formulaType: 'Cold-Pressed Botanical Body Oil · Fast-Absorbing',
    keyBotanicals: ['Avocado', 'Lotus', 'White Waterlily', 'Rice Bran Oil'],
    inci: 'Oryza Sativa (Rice) Bran Oil, Persea Gratissima (Avocado) Oil, Nelumbo Nucifera (Lotus) Flower Extract, Nymphaea Alba (White Waterlily) Flower Extract.',
    directions:
      'Massage generously onto warm, slightly damp skin immediately after showering or soaking in Bathing Salt. Allow a moment to absorb before dressing.',
    ritualSteps: [
      {
        step: '01',
        title: 'Post-Bath Window',
        detail: 'Towel skin gently so light water droplets remain on the surface.',
      },
      {
        step: '02',
        title: 'Long Strokes',
        detail: 'Sweep oil upward along limbs toward the heart with firm, relaxing strokes.',
      },
      {
        step: '03',
        title: 'Unwind',
        detail: 'Focus lingering warmth over shoulders, elbows, and dry shins.',
      },
    ],
    benefits: [
      'Seals post-bath moisture for lasting satin-velvet softness.',
      'Lotus and white waterlily deliver tranquil evening aromatherapy.',
      'Free from mineral oils, silicones, and synthetic fragrance.',
    ],
    caution:
      'For external use only. Take care as bath surfaces may become slippery. Store in a cool, dry place away from direct light. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 36,
    rating: 4.9,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: 'dropper',
    vesselTint: '#44236f',
    liquidTint: '#d89b2d',
    accentHex: '#f5b942',
  },
  {
    id: 'prod-bw-003',
    slug: 'bathing-salt-240g',
    sku: 'VE-BW-003',
    ritualNumber: 'Body & Wellness Ritual No. 003',
    name: 'Bathing Salt',
    category: 'body-wellness',
    categoryLabel: 'Body & Wellness',
    shortDescription:
      'Detoxifying alkaline bath salt with Mineral Salts, Sodium Bicarbonate, Waterlily, and French Lavender.',
    fullDescription:
      'A deeply relaxing alkaline bathing salt formulated to soften bathwater and soothe tired muscles. Blends pure mineral salt, alkaline sodium bicarbonate, waterlily extract, and French lavender oil to turn an ordinary evening soak into an unhurried spa sanctuary.',
    price: 18,
    originalPrice: 22,
    size: '240G e NET WT 8.46 OZ',
    label: 'Spa Ritual',
    targetConcern: 'Muscle Tension & Evening Unwind',
    formulaType: 'Alkaline Mineral Soak · Aromatherapeutic',
    keyBotanicals: ['Pure Mineral Salts', 'Sodium Bicarbonate', 'White Waterlily', 'French Lavender'],
    inci: 'Sodium Chloride, Sodium Bicarbonate, Nymphaea Alba (Waterlily) Flower Extract, Lavandula (Lavender) Oil/Extract.',
    directions:
      'Add to warm bathwater, swirl the water to dissolve, soak and relax for 20 minutes.',
    ritualSteps: [
      {
        step: '01',
        title: 'Run Warm Bath',
        detail: 'Scatter 2–3 generous scoops beneath running warm water so crystals dissolve completely.',
      },
      {
        step: '02',
        title: 'Swirl & Breathe',
        detail: 'Swirl gently to release French lavender and waterlily aromatics into the steam.',
      },
      {
        step: '03',
        title: 'Rest 20 Minutes',
        detail: 'Soak unhurriedly to let alkaline mineral water soften skin and ease fatigue.',
      },
    ],
    benefits: [
      'Alkaline sodium bicarbonate softens hard tap water immediately.',
      'Pure mineral crystals and French lavender calm tired muscles and mind.',
      'Recyclable violet glass apothecary jar preserves delicate essential oils.',
    ],
    caution:
      'Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 61,
    rating: 5.0,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: 'jar',
    vesselTint: '#482475',
    liquidTint: '#dfd0f2',
    accentHex: '#c6b1e5',
  },
  {
    id: 'prod-bw-004',
    slug: 'shower-gel-fresh-300ml',
    sku: 'VE-BW-004',
    ritualNumber: 'Body & Wellness Ritual No. 004',
    name: 'Shower Gel Fresh',
    category: 'body-wellness',
    categoryLabel: 'Body & Wellness',
    shortDescription:
      'Alkaline refreshing shower gel for oily skin with White Waterlily, Seaweed, and Rice Extract.',
    fullDescription:
      'Crisp, revitalizing, and effortlessly clean. Shower Gel Fresh unites mineral-rich seaweed, delicate white waterlily, and gentle rice extract in a physiological alkaline formula designed to purify oily or humid skin without leaving residue.',
    price: 20,
    originalPrice: 24,
    size: '300mL e 10.14 US FL. OZ',
    label: 'Energizing',
    targetConcern: 'Oily Skin & Morning Renewal',
    formulaType: 'Alkaline Refreshing Body Wash · Sulfate-Free',
    keyBotanicals: ['White Waterlily', 'Seaweed', 'Rice Extract'],
    inci: 'Aqua (Water), Nymphaea Alba (Waterlily) Flower Extract, Laminaria Digitata (Seaweed) Extract, Oryza Sativa (Rice) Extract, Glycerin, Sodium Chloride.',
    directions:
      'Apply to wet skin in the shower, lather gently across body, and rinse cleanly with cool or warm water.',
    ritualSteps: [
      {
        step: '01',
        title: 'Awaken',
        detail: 'Apply directly to wet shoulders and arms for a crisp botanical wake-up.',
      },
      {
        step: '02',
        title: 'Purify',
        detail: 'Sweep seaweed and waterlily foam across back and chest to rinse away perspiration.',
      },
      {
        step: '03',
        title: 'Cool Finish',
        detail: 'Rinse cleanly with cool water to leave skin refreshed and balanced.',
      },
    ],
    benefits: [
      'Refreshing coastal botanical clarity ideal for mornings or post-exercise.',
      'Rinses completely clean with zero filmy residue.',
      '100% vegan, cruelty-free, and free from sulfates and parabens.',
    ],
    caution:
      'Use as directed. Avoid contact with eyes. For external use only. Keep out of reach of children. PAO: 12M.',
    originNote:
      'Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.',
    phRange: 'pH 7.4–7.8',
    stock: 39,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: 'pump',
    vesselTint: '#2c184c',
    liquidTint: '#7f9cb8',
    accentHex: '#b69fdc',
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-hc-002',
    productName: 'Shampoo Nutra Cleanse',
    author: 'Charlotte Davies',
    location: 'Kensington, London',
    rating: 5,
    title: 'Remarkable improvement in scalp health',
    comment:
      'The Nutra-Cleanse Alkaline Shampoo completely eased my winter scalp flakiness caused by London hard water. The texture feels like an exclusive British botanical spa treatment.',
    verified: true,
    createdAt: '2026-10-14',
  },
  {
    id: 'rev-2',
    productId: 'prod-fc-003',
    productName: 'Face Oil',
    author: 'Dr. James Thornton',
    location: 'Bath, Somerset',
    rating: 5,
    title: 'Clinically thoughtful, genuinely calming',
    comment:
      'As someone sensitive to synthetic perfumes and harsh surfactants, the Face Oil absorbs instantly with a quiet, healthy sheen. My skin barrier stayed calm all autumn.',
    verified: true,
    createdAt: '2026-10-29',
  },
  {
    id: 'rev-3',
    productId: 'prod-bw-003',
    productName: 'Bathing Salt',
    author: 'Sophie Alistair',
    location: 'Edinburgh, Scotland',
    rating: 5,
    title: 'An instant evening sanctuary',
    comment:
      'Two scoops in warm bathwater genuinely softens the feel of the water. The French lavender and waterlily aroma is subtle, authentic, and never overpowering.',
    verified: true,
    createdAt: '2026-11-08',
  },
  {
    id: 'rev-4',
    productId: 'prod-hc-001',
    productName: 'Shampoo Smooth & Silk',
    author: 'Priya Nair',
    location: 'Surrey, England',
    rating: 5,
    title: 'Soft hair without silicone heaviness',
    comment:
      'I switched from conventional salon shampoos and noticed softer, lighter movement within two weeks. The violet glass pump also looks wonderful in my bathroom.',
    verified: true,
    createdAt: '2026-11-19',
  },
  {
    id: 'rev-5',
    productId: 'prod-fc-001',
    productName: 'Facewash with Hydrating Actives',
    author: 'Hannah Mercer',
    location: 'Oxford, England',
    rating: 5,
    title: 'Zero tightness after rinsing',
    comment:
      'Every other cleanser left my cheeks tight in winter. This leaves my skin genuinely cushioned and ready for Face Oil right after patting dry.',
    verified: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'rev-6',
    productId: 'prod-bw-002',
    productName: 'Body Oil',
    author: 'Olivia Grant',
    location: 'Bristol, England',
    rating: 5,
    title: 'Velveteen finish that absorbs fast',
    comment:
      'Pressed into damp skin after Shower Gel Hydration, it gives a satin comfort without sticking to linen or sleepwear.',
    verified: true,
    createdAt: '2026-12-09',
  },
];

export const SEED_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1',
    name: 'Eleanor Wright',
    email: 'eleanor.wright@example.co.uk',
    subject: 'Hard water haircare regimen recommendation',
    message:
      'I live in Cambridge where water is very hard. Should I begin with Shampoo Smooth & Silk or Nutra Cleanse?',
    status: 'new',
    createdAt: '2026-12-18',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Formulation',
    question: 'What makes Vanya Earth personal care products alkaline?',
    answer:
      'Human cellular fluid naturally operates at an alkaline equilibrium of pH 7.35 to 7.45. While conventional cosmetics often rely on acidic formulations and stripping synthetic detergents, every Vanya Earth formula is carefully buffered to physiological pH (7.4–7.8). This neutralizes acidic environmental stress, balances hard mineral residues in UK tap water, and supports the skin microbiome.',
  },
  {
    id: 'faq-2',
    category: 'Formulation',
    question: 'Are Vanya Earth products suitable for sensitive skin and scalps?',
    answer:
      'Yes. Because our 12 canonical formulations are free from SLS/SLES sulfates, parabens, silicones, and synthetic fragrances, they cleanse without stripping the delicate lipid mantle. We always recommend a 24-hour patch test before first use.',
  },
  {
    id: 'faq-3',
    category: 'Formulation',
    question: 'How do alkaline hair products counteract UK hard tap water?',
    answer:
      'Hard UK municipal tap water carries dissolved calcium and magnesium salts that leave dull residue on hair cuticles and irritate the scalp. Our physiological alkaline pH 7.4–7.8 cleansers gently lift mineral buildup while botanical oils restore supple shine.',
  },
  {
    id: 'faq-4',
    category: 'Shipping',
    question: 'How does UK delivery work, and when do I qualify for free shipping?',
    answer:
      'Orders over £40 receive complimentary Royal Mail Tracked 48 delivery across the United Kingdom. Orders under £40 ship for £4.50 (Tracked 48) or £7.95 (Tracked 24 Express), with same-day dispatch on orders placed before 2 PM GMT.',
  },
  {
    id: 'faq-5',
    category: 'Shipping',
    question: 'Can I track my parcel once it leaves your facility?',
    answer:
      'Yes. Every UK dispatch is sent via Royal Mail Tracked service. Once your parcel leaves our Kent fulfilment studio, you receive a tracking reference in your order confirmation and Customer Account.',
  },
  {
    id: 'faq-6',
    category: 'Shipping',
    question: 'Do prices include UK VAT?',
    answer:
      'Yes. All storefront prices are shown in GBP (£) inclusive of standard 20% UK VAT (VAT Reg: GB 488 4181 50). Net taxable amount and VAT are itemized on every receipt and VAT invoice.',
  },
  {
    id: 'faq-7',
    category: 'Returns',
    question: 'What is the Vanya Earth 30-Day Ritual Guarantee?',
    answer:
      'If any Vanya Earth formulation does not harmonize with your daily ritual, contact our concierge within 30 days of delivery for a straightforward return, exchange, or refund.',
  },
  {
    id: 'faq-8',
    category: 'Returns',
    question: 'How long do refunds take to process?',
    answer:
      'Pre-dispatch cancellations are refunded 100% immediately. Approved returns are inspected upon arrival at our Sheerness studio and refunded to your original payment method within 5–7 business days.',
  },
  {
    id: 'faq-9',
    category: 'Ingredients',
    question: 'Are Vanya Earth formulations 100% vegan and cruelty-free?',
    answer:
      'Yes. All 12 canonical formulations are 100% vegan, cruelty-free, and strictly formulated without sulfates (SLS/SLES), parabens, silicones, phthalates, mineral oils, or synthetic fragrances.',
  },
  {
    id: 'faq-10',
    category: 'Ingredients',
    question: 'How are the bottles packaged for environmental sustainability?',
    answer:
      'Our formulations are housed in ultraviolet-shielding recyclable violet and amber glass with paper-based protective cushioning, preserving cold-pressed botanical bio-actives without synthetic preservatives.',
  },
];

export const LEGAL_DOCUMENTS: Record<
  LegalSlug,
  { title: string; subtitle: string; lastUpdated: string; sections: { heading: string; body: string }[] }
> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'UK GDPR & Data Protection Notice — B Future Innovation UK Ltd',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Data Controller',
        body: 'Vanya Earth is operated by B Future Innovation UK Ltd (Company No: 15978560, VAT No: GB 488 4181 50, ICO Registration: ZB598412), registered at 114 Hope Street, Sheerness, England, ME12 1QD.',
      },
      {
        heading: '2. Information We Process',
        body: 'When you place an order, create an account, subscribe to our botanical journal, submit a concierge inquiry, or leave a review, we collect only the details necessary to fulfil your request—such as your name, email address, delivery address, and order items.',
      },
      {
        heading: '3. Storage & Your Rights',
        body: 'Under UK GDPR and the Data Protection Act 2018, you have the right to access, rectify, or erase your personal records at any time. Contact parth.mehta@bfuturecompany.uk for any data request.',
      },
    ],
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions',
    subtitle: 'Retail Terms of Sale for Vanya Earth (GBP £)',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Pricing & VAT',
        body: 'All product prices are listed in Great British Pounds (£) and include standard 20% UK VAT where applicable. Complimentary Royal Mail Tracked 48 delivery applies automatically to orders over £40.00.',
      },
      {
        heading: '2. Formulation Accuracy',
        body: 'We craft our 12 canonical formulations using botanical actives calibrated to pH 7.4–7.8. Always review the full INCI ingredient list and perform a patch test before first use.',
      },
      {
        heading: '3. Governing Jurisdiction',
        body: 'These terms and any contract between you and B Future Innovation UK Ltd are governed by and construed in accordance with the laws of England and Wales.',
      },
    ],
  },
  delivery: {
    title: 'Shipping & Delivery',
    subtitle: 'Royal Mail Tracked 48 Dispatch Across the United Kingdom',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Complimentary UK Delivery Over £40',
        body: 'All orders totalling £40.00 or more qualify automatically for free Royal Mail Tracked 48 delivery across the UK. Standard delivery under £40 is £4.50, with Tracked 24 Express available at £7.95.',
      },
      {
        heading: '2. Same-Day Dispatch & Protective Packaging',
        body: 'Orders placed before 2:00 PM GMT (Monday–Friday) are dispatched the same working day. Every violet glass vessel is cushioned in recyclable paper-based protection.',
      },
    ],
  },
  'returns-refunds': {
    title: 'Returns & Refunds',
    subtitle: '30-Day Ritual Satisfaction Guarantee',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. 30-Day Contentment Promise',
        body: 'We stand behind every formulation. If a product does not suit your hair, face, or body ritual, reach out within 30 days of delivery to arrange a return or exchange.',
      },
      {
        heading: '2. How to Request a Return',
        body: 'Submit your order reference via our Client Concierge form on the Contact page or email parth.mehta@bfuturecompany.uk. Approved refunds are issued promptly to the original payment method within 5–7 business days.',
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    subtitle: 'PECR & UK GDPR Cookie Classification and Consent Settings',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. What Are Cookies?',
        body: 'Cookies are small text files placed on your device when you visit Vanya Earth. Under the Privacy and Electronic Communications Regulations (PECR) and UK GDPR, we provide full transparency and granular control over how cookies are utilized.',
      },
      {
        heading: '2. Cookie Classification & Storage Registry',
        body: 'Category A (Strictly Necessary — Always Active): vanya_session (Session), vanya_cart (30 Days), vanya_cookie_consent (1 Year), __stripe_mid / sid (Fraud prevention). Category B (Preferences — Optional): vanya_currency (1 Year). Category C (Analytics — Optional): _ga, _ga_container (2 Years). Category D (Marketing — Optional): _fbp (90 Days).',
      },
      {
        heading: '3. Managing Your Cookie Preferences',
        body: 'We never use pre-ticked consent boxes. Optional preference, analytics, and marketing technologies remain deactivated until you provide affirmative opt-in consent via the Cookie Preference Centre below.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    subtitle: 'Right of Cancellation & Pre-Dispatch Request Workflow',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Cancellation Before Dispatch',
        body: 'If your order has been placed but has not yet been processed by our warehouse packing team (typically within 1 hour of placement), you can request an instant cancellation using the form below or by emailing parth.mehta@bfuturecompany.uk with subject URGENT: CANCELLATION [Order Number]. A full 100% refund is processed immediately.',
      },
      {
        heading: '2. Cancellation After Dispatch',
        body: 'If your order has already been collected by Royal Mail or DPD, it cannot be stopped in transit. Please receive the delivery, keep hygiene seals intact, and follow our Returns Procedure within 14 days for a full refund.',
      },
    ],
  },
  payment: {
    title: 'Payment & Security',
    subtitle: 'PCI-DSS Level 1 Compliance & Accepted UK Payment Methods',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Authorized Payment Methods',
        body: 'B Future Innovation UK Ltd accepts Credit & Debit Cards (Visa, Mastercard, American Express, Maestro via Stripe UK), Digital Wallets (Apple Pay, Google Pay, Link by Stripe), and PayPal Express (PayPal balance or Pay in 3).',
      },
      {
        heading: '2. Currency & Minor-Unit Precision',
        body: 'All monetary transactions are processed in Pounds Sterling (GBP, £) with standard UK 20% VAT itemized on your electronic receipt.',
      },
      {
        heading: '3. Security & PCI-DSS Compliance',
        body: 'We do not store, process, or view complete card numbers (PAN) or CVV codes. Transactions are tokenized through PCI-DSS Level 1 providers using TLS 1.3 encryption and 3D Secure 2.0 (3DS) authentication.',
      },
    ],
  },
  'vat-tax': {
    title: 'HMRC VAT & Tax',
    subtitle: 'Value Added Tax Act 1994 Compliance & Commercial Invoices',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Official VAT Registration',
        body: 'B Future Innovation UK Ltd is registered for Value Added Tax (VAT) in the United Kingdom with HM Revenue & Customs (HMRC). UK VAT Registration Number: GB 488 4181 50. Company Registration: 15978560.',
      },
      {
        heading: '2. Applicable VAT Categories & Calculation',
        body: 'Standard Rate (20.0%) applies to all cosmetic and personal care formulations and postage fees. All storefront prices are shown inclusive of VAT: Net Taxable Amount = (Gross Amount × 100) / 120; VAT Amount (20%) = Gross Amount − Net Taxable Amount.',
      },
      {
        heading: '3. Commercial VAT Invoices',
        body: 'You can view and print itemized VAT receipts directly from your Customer Account order history or request a commercial PDF invoice via parth.mehta@bfuturecompany.uk.',
      },
    ],
  },
  accessibility: {
    title: 'Accessibility Policy',
    subtitle: 'Web Content Accessibility Guidelines (WCAG) 2.2 AA Commitment',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Our Accessibility Commitment',
        body: 'B Future Innovation UK Ltd is committed to ensuring digital accessibility for people with disabilities. We continually improve the user experience and apply the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA standards.',
      },
      {
        heading: '2. Implemented Accessibility Features',
        body: 'Full keyboard navigation (Tab, Enter, Space, Esc), semantic HTML5 landmarks (<header>, <main>, <nav>, <footer>) with descriptive ARIA labels, high-contrast color pairings exceeding 4.5:1 ratio, responsive text scaling up to 200%, and 44×44px minimum mobile touch targets.',
      },
      {
        heading: '3. Accessibility Feedback',
        body: 'If you encounter any accessibility barrier, email parth.mehta@bfuturecompany.uk (Subject: "Accessibility Feedback") or call +44 (0) 20 7946 0912. We aim to respond within 2 business days.',
      },
    ],
  },
  complaints: {
    title: 'Complaints Procedure',
    subtitle: 'Transparent 4-Stage Customer Resolution & ADR Process',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Step-by-Step Resolution Process',
        body: 'Stage 1: Submit Complaint via the form below or email (acknowledged within 24 hours). Stage 2: Customer Care Investigation reviewing batch & courier logs (formal resolution proposed within 3 business days). Stage 3: Escalation to Operations Director (final decision within 5 business days). Stage 4: Alternative Dispute Resolution (ADR) / UK Consumer Rights.',
      },
      {
        heading: '2. Direct Escalation Channels',
        body: 'Email parth.mehta@bfuturecompany.uk with subject FORMAL COMPLAINT - [Order Number], or call +44 (0) 20 7946 0912 (Monday to Friday, 09:00–17:30 GMT).',
      },
    ],
  },
  'contact-company': {
    title: 'Company Information',
    subtitle: 'Official UK Statutory & Regulatory Disclosures',
    lastUpdated: '19 August 2026',
    sections: [
      {
        heading: '1. Official UK Registered Business Details',
        body: 'Legal Company Name: B FUTURE INNOVATION UK LTD. Trading Name: Vanya Earth. Company Type: Private Limited Company registered in England and Wales. Company Registration Number: 15978560. UK VAT Registration Number: GB 488 4181 50. Information Commissioner’s Office (ICO) Registration: ZB598412.',
      },
      {
        heading: '2. Registered Office & Communication Channels',
        body: 'Registered Office: 114 Hope Street, Sheerness, England, ME12 1QD. General Enquiries: parth.mehta@bfuturecompany.uk. Telephone Support: +44 (0) 20 7946 0912. Operating Hours: Monday – Friday: 9:00 AM – 6:00 PM GMT.',
      },
    ],
  },
};

export function getCategoryLabel(slug: CategorySlug): string {
  switch (slug) {
    case 'hair-care':
      return 'Hair Care';
    case 'face-care':
      return 'Face Care';
    case 'body-wellness':
      return 'Body & Wellness';
  }
}
