// server.ts
import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";

// src/shared/catalog.ts
var BRAND_ASSETS = {
  heroSanctuary: "/src/assets/images/hero_botanical_sanctuary_1798108472736.jpg",
  heroSprayFilm: "/src/assets/images/hero_spray_mist_film_1798110386237.jpg",
  heroElixirFilm: "/src/assets/images/hero_elixir_pour_film_1798110384961.jpg",
  heroSaltFilm: "/src/assets/images/hero_salt_botanical_film_1798110387505.jpg",
  hairCare: "/src/assets/images/category_hair_care_1798108474020.jpg",
  faceCare: "/src/assets/images/category_face_care_1798108474474.jpg",
  bodyWellness: "/src/assets/images/category_body_wellness_1798108474285.jpg",
  storyLab: "/src/assets/images/alchemy_story_lab_1798108474967.jpg",
  elixirSpotlight: "/src/assets/images/signature_elixir_spotlight_1798108475027.jpg"
};
var COMPANY_INFO = {
  brandName: "Vanya Earth",
  legalEntity: "B Future Innovation UK Ltd",
  companyNumber: "15978560",
  vatNumber: "GB 488 4181 50",
  icoRegistration: "ZB598412",
  address: "114 Hope Street, Sheerness, England, ME12 1QD",
  email: "parth.mehta@bfuturecompany.uk",
  phone: "+44 (0) 20 7946 0912",
  whatsapp: "+44 7700 900123",
  hours: "Monday \u2013 Friday: 9:00 AM \u2013 6:00 PM GMT",
  website: "https://vanyaearth.com",
  freeShippingThreshold: 40,
  standardShippingFee: 4.5,
  expressShippingFee: 7.95,
  vatRate: 0.2,
  phRange: "pH 7.4\u20137.8",
  dispatchPromise: "Royal Mail Tracked 48",
  guaranteeDays: 30,
  ratingDisplay: "4.9",
  verifiedCountLabel: "850+"
};
var CATEGORIES = [
  {
    slug: "hair-care",
    name: "Hair Care",
    countLabel: "5 Formulations",
    subtitle: "Physiological Scalp Care",
    description: "Alkaline shampoos, clarifying conditioners, and root oils calibrated to dissolve hard water buildup and nurture follicle vitality.",
    startingPrice: 24,
    image: BRAND_ASSETS.hairCare,
    accent: "#53347F"
  },
  {
    slug: "face-care",
    name: "Face Care",
    countLabel: "3 Formulations",
    subtitle: "Cellular Radiance",
    description: "Cold-pressed botanical cleansers and luminous face nectar buffered to respect your lipid barrier and restore natural clarity.",
    startingPrice: 22,
    image: BRAND_ASSETS.faceCare,
    accent: "#6F48A3"
  },
  {
    slug: "body-wellness",
    name: "Body & Wellness",
    countLabel: "4 Formulations",
    subtitle: "Restorative Bath Rituals",
    description: "Aromatherapeutic shower gels, velveteen body oil, and mineral soaking salts that turn daily bathing into a restorative sanctuary.",
    startingPrice: 18,
    image: BRAND_ASSETS.bodyWellness,
    accent: "#422768"
  }
];
var SEED_PRODUCTS = [
  {
    id: "prod-hc-001",
    slug: "shampoo-smooth-and-silk-300ml",
    sku: "VE-HC-001",
    ritualNumber: "Hair Care Ritual No. 001",
    name: "Shampoo Smooth & Silk",
    category: "hair-care",
    categoryLabel: "Hair Care",
    shortDescription: "Alkaline formulated shampoo for dry hair to cleanse, nourish, and impart smooth silk texture.",
    fullDescription: "Crafted specifically for dry, brittle, or hard-water-stressed hair, Shampoo Smooth & Silk pairs rice and potato botanical starches with mango leaf, amla fruit, and cold-pressed nigella seed oil. Buffered to physiological alkaline pH 7.4\u20137.8, it gently lifts mineral residue without stripping the scalp mantle.",
    price: 24,
    originalPrice: 28,
    size: "300mL e 10.14 US FL. OZ",
    label: "Best Seller",
    targetConcern: "Dry Hair & Frizz",
    formulaType: "Alkaline Formulated \xB7 Gentle Silk Cleanse",
    keyBotanicals: ["Mango Leaf", "Amla Fruit", "Nigella Seed Oil", "Neem Leaf", "Rice Starch"],
    inci: "Aqua (Water), Oryza Sativa (Rice) Starch, Solanum Tuberosum (Potato) Starch, Mangifera Indica (Mango) Leaf Extract, Glycerin, Phyllanthus Emblica (Amla) Fruit Extract, Nigella Sativa (Nigella) Seed Oil, Sodium Chloride, Azadirachta Indica (Neem) Leaf Extract, Acetic Acid.",
    directions: "Apply generously to thoroughly wet hair. Massage gently into the scalp with fingertips for 60 seconds to dissolve mineral deposits. Rinse cleanly with warm water and follow with Hair Conditioner for Dry Hair.",
    ritualSteps: [
      {
        step: "01",
        title: "Saturate",
        detail: "Rinse hair thoroughly with warm water to open the surface layer and soften mineral film."
      },
      {
        step: "02",
        title: "Massage",
        detail: "Work a measured pump through scalp and roots using circular fingertip motions for one minute."
      },
      {
        step: "03",
        title: "Finish",
        detail: "Rinse completely and seal lengths with Hair Conditioner for Dry Hair for lasting silkiness."
      }
    ],
    benefits: [
      "Helps counteract dry, dull strands caused by hard UK tap water.",
      "Botanical starches and amla fruit leave lengths smooth and manageable.",
      "Zero sulfates (SLS/SLES), parabens, silicones, or synthetic fragrance.",
      "Protected in recyclable violet apothecary glass."
    ],
    caution: "Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly with clean water if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 48,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.hairCare,
    vesselType: "pump",
    vesselTint: "#361c5c",
    liquidTint: "#6c48a1",
    accentHex: "#b69fdc"
  },
  {
    id: "prod-hc-002",
    slug: "shampoo-nutra-cleanse-300ml",
    sku: "VE-HC-002",
    ritualNumber: "Hair Care Ritual No. 002",
    name: "Shampoo Nutra Cleanse",
    category: "hair-care",
    categoryLabel: "Hair Care",
    shortDescription: "Alkaline clarifying shampoo for oily hair with Ginger Root, Soapberry, and Eucalyptus.",
    fullDescription: "Engineered to refresh congested scalps and lift excess sebum cleanly, Shampoo Nutra Cleanse blends natural saponins from soapberry with invigorating ginger root and eucalyptus. Calibrated to alkaline pH 7.4\u20137.8, it clarifies thoroughly while preserving natural scalp equilibrium.",
    price: 24,
    originalPrice: 28,
    size: "300mL e 10.14 US FL. OZ",
    label: "Scalp Clarifying",
    targetConcern: "Oily Scalp & Buildup",
    formulaType: "Alkaline Clarifying \xB7 Refreshing Botanical Cleanse",
    keyBotanicals: ["Ginger Root", "Soapberry", "Eucalyptus"],
    inci: "Aqua (Water), Sapindus Mukorossi (Soapberry) Fruit Extract, Zingiber Officinale (Ginger) Root Extract, Eucalyptus Globulus Leaf Extract, Glycerin, Sodium Chloride, Acetic Acid.",
    directions: "Distribute evenly across wet hair and scalp. Lather gently with fingertips, focusing on oily roots and crown. Rinse thoroughly with lukewarm water.",
    ritualSteps: [
      {
        step: "01",
        title: "Reset",
        detail: "Thoroughly wet hair from scalp to ends so botanical saponins disperse evenly."
      },
      {
        step: "02",
        title: "Clarify",
        detail: "Massage ginger and eucalyptus emulsion across the scalp to lift excess oil and city residue."
      },
      {
        step: "03",
        title: "Balance",
        detail: "Rinse cleanly and pair with Hair Conditioner for Oily Hair from mid-lengths downward."
      }
    ],
    benefits: [
      "Natural soapberry cleanses without harsh synthetic detergents.",
      "Eucalyptus and ginger root invigorate the scalp with crisp botanical clarity.",
      "Balances oily roots while leaving hair weightless and airy.",
      "Formulated without SLS, SLES, parabens, or silicones."
    ],
    caution: "Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly with clean water if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 41,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.hairCare,
    vesselType: "pump",
    vesselTint: "#2b164b",
    liquidTint: "#5d3e8f",
    accentHex: "#9d82cb"
  },
  {
    id: "prod-hc-003",
    slug: "hair-root-oil-300ml",
    sku: "VE-HC-003",
    ritualNumber: "Hair Care Ritual No. 003",
    name: "Hair Root Oil",
    category: "hair-care",
    categoryLabel: "Hair Care",
    shortDescription: "Alkaline root strengthening oil with Argan Kernel, Jojoba, Hibiscus, Holy Basil, and Jasmine.",
    fullDescription: "A rich, restorative pre-wash scalp and root treatment uniting cold-pressed argan kernel and jojoba oils with revered botanical extracts of hibiscus flower, holy basil (tulsi), and jasmine. Formulated to nourish hair follicles, support natural resilience, and soften dry scalp.",
    price: 28,
    originalPrice: 34,
    size: "300mL e 10.14 US FL. OZ",
    label: "Award Winner",
    targetConcern: "Root Strength & Dry Scalp",
    formulaType: "Cold-Pressed Botanical Oil \xB7 Pre-Wash Treatment",
    keyBotanicals: ["Argan Kernel", "Jojoba", "Hibiscus", "Holy Basil (Tulsi)", "Jasmine"],
    inci: "Argania Spinosa (Argan) Kernel Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Hibiscus Rosa-Sinensis Flower Extract, Ocimum Tenuiflorum (Holy Basil) Extract, Jasminum Officinale (Jasmine) Flower Oil.",
    directions: "Part dry hair into sections and massage a small amount directly into the scalp and roots. Leave for 30 minutes or overnight for deeper conditioning before washing with your Vanya Earth shampoo.",
    ritualSteps: [
      {
        step: "01",
        title: "Part & Apply",
        detail: "Dispense oil along hair partings directly onto dry scalp."
      },
      {
        step: "02",
        title: "Slow Massage",
        detail: "Use slow circular pressure for 3\u20135 minutes to soothe tension and distribute nectar evenly."
      },
      {
        step: "03",
        title: "Cleanse",
        detail: "Allow botanical oils to steep, then rinse cleanly with Shampoo Smooth & Silk or Nutra Cleanse."
      }
    ],
    benefits: [
      "Nourishes roots and softens dry, flaky scalps stressed by seasonal shifts.",
      "Lightweight jojoba and argan base rinses cleanly without heaviness.",
      "Infused with aromatic hibiscus, tulsi, and jasmine for a grounding ritual."
    ],
    caution: "Use as directed. If irritation occurs discontinue use. Avoid contact with eyes. For external use only. Keep out of reach of children. Store away from direct sunlight. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 34,
    rating: 5,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.elixirSpotlight,
    vesselType: "dropper",
    vesselTint: "#3b1d5e",
    liquidTint: "#c98a1c",
    accentHex: "#f5b942"
  },
  {
    id: "prod-hc-004",
    slug: "hair-conditioner-dry-hair-240g",
    sku: "VE-HC-004",
    ritualNumber: "Hair Care Ritual No. 004",
    name: "Hair Conditioner for Dry Hair",
    category: "hair-care",
    categoryLabel: "Hair Care",
    shortDescription: "Deeply moisturising botanical conditioner for dry hair with Coconut Fruit, Jasmine, Avocado, and ProVitamin B5.",
    fullDescription: "A velvety alkaline conditioning treatment tailored for parched, coarse, or moisture-depleted strands. Enriched with coconut fruit extract, avocado, aromatic jasmine, and ProVitamin B5 to restore supple slip and effortless detangling without synthetic silicones.",
    price: 26,
    originalPrice: 30,
    size: "240G e NET WT 8.46 OZ",
    label: "Intense Moisture",
    targetConcern: "Dryness & Detangling",
    formulaType: "Alkaline Conditioning Mask \xB7 Silicone-Free",
    keyBotanicals: ["Coconut Fruit", "Jasmine", "Avocado", "ProVitamin B5"],
    inci: "Aqua (Water), Cocos Nucifera (Coconut) Fruit Extract, Persea Gratissima (Avocado) Oil, Panthenol (ProVitamin B5), Jasminum Officinale (Jasmine) Extract, Glycerin, Cetearyl Alcohol.",
    directions: "After cleansing, squeeze excess water from hair. Smooth through mid-lengths to ends, leave on for 2\u20134 minutes, and rinse thoroughly with cool-to-lukewarm water.",
    ritualSteps: [
      {
        step: "01",
        title: "Prepare",
        detail: "Gently press excess moisture from hair after rinsing shampoo."
      },
      {
        step: "02",
        title: "Envelope",
        detail: "Smooth conditioner along mid-lengths and ends where dryness concentrates."
      },
      {
        step: "03",
        title: "Rinse Cool",
        detail: "Rest 2\u20134 minutes before rinsing thoroughly for soft, natural lustre."
      }
    ],
    benefits: [
      "Deeply hydrates parched lengths without heavy silicone buildup.",
      "Avocado lipids and ProVitamin B5 cushion fragile strands.",
      "Delicate jasmine aroma leaves hair subtly perfumed."
    ],
    caution: "Use as directed. Avoid contact with eyes; rinse thoroughly if contact occurs. For external use only. Store in a cool, dry place. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 29,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.hairCare,
    vesselType: "jar",
    vesselTint: "#3f2067",
    liquidTint: "#e9dff5",
    accentHex: "#b69fdc"
  },
  {
    id: "prod-hc-005",
    slug: "hair-conditioner-oily-hair-240g",
    sku: "VE-HC-005",
    ritualNumber: "Hair Care Ritual No. 005",
    name: "Hair Conditioner for Oily Hair",
    category: "hair-care",
    categoryLabel: "Hair Care",
    shortDescription: "Weightless clarifying conditioner for oily hair with Peppermint, Shikakai, Lemon Peel, and ProVitamin B5.",
    fullDescription: "Balanced specifically for fine or oil-prone hair that craves clean hydration without limpness. Combining cooling peppermint, traditional shikakai botanical extract, lemon peel, and ProVitamin B5, this lightweight formula leaves hair airy, detangled, and fresh.",
    price: 26,
    originalPrice: 30,
    size: "240G e NET WT 8.46 OZ",
    label: "Clarifying",
    targetConcern: "Oily Hair & Weightless Volume",
    formulaType: "Weightless Alkaline Conditioner \xB7 Silicone-Free",
    keyBotanicals: ["Peppermint", "Shikakai", "Lemon Peel", "ProVitamin B5"],
    inci: "Aqua (Water), Acacia Concinna (Shikakai) Fruit Extract, Mentha Piperita (Peppermint) Oil, Citrus Limon (Lemon) Peel Extract, Panthenol (ProVitamin B5), Glycerin, Cetearyl Alcohol.",
    directions: "Following Shampoo Nutra Cleanse, apply lightly from mid-lengths to tips avoiding the scalp. Leave for 1\u20132 minutes and rinse completely with cool water.",
    ritualSteps: [
      {
        step: "01",
        title: "Target Ends",
        detail: "Apply a modest scoop strictly from ear level down through hair ends."
      },
      {
        step: "02",
        title: "Invigorate",
        detail: "Let peppermint and shikakai smooth tangles for 1\u20132 minutes."
      },
      {
        step: "03",
        title: "Lift & Rinse",
        detail: "Rinse cleanly until lengths feel featherlight and resilient."
      }
    ],
    benefits: [
      "Detangles cleanly with zero heavy residue or root collapse.",
      "Lemon peel and shikakai clarify shine and natural movement.",
      "100% free from silicones, sulfates, and synthetic fragrance."
    ],
    caution: "Use as directed. Avoid contact with eyes. For external use only. Store in a cool, dry place. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 31,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.hairCare,
    vesselType: "jar",
    vesselTint: "#311a54",
    liquidTint: "#dfd8ec",
    accentHex: "#a58cd1"
  },
  {
    id: "prod-fc-001",
    slug: "facewash-hydrating-actives-300ml",
    sku: "VE-FC-001",
    ritualNumber: "Face Care Ritual No. 001",
    name: "Facewash with Hydrating Actives",
    category: "face-care",
    categoryLabel: "Face Care",
    shortDescription: "Alkaline hydrating facewash for dry skin enriched with Peach Fruit, Apple Extract, and Moringa.",
    fullDescription: "A gentle physiological alkaline facial cleanser crafted to comfort dry, tight, or moisture-compromised complexions. Enriched with peach fruit, apple extract, moringa leaf, and lemon peel, it clears daily impurities while leaving the skin soft, supple, and calm.",
    price: 22,
    originalPrice: 26,
    size: "300mL e 10.14 US FL. OZ",
    label: "Deep Hydration",
    targetConcern: "Dry & Dehydrated Skin",
    formulaType: "Alkaline Gentle Gel Cleanser \xB7 Barrier Respecting",
    keyBotanicals: ["Peach Fruit", "Apple Extract", "Moringa Leaf", "Lemon Peel"],
    inci: "Aqua (Water), Prunus Persica (Peach) Fruit Extract, Pyrus Malus (Apple) Fruit Extract, Moringa Oleifera Leaf Extract, Citrus Limon (Lemon) Peel Extract, Glycerin, Sodium Chloride.",
    directions: "Dispense one pump onto damp palms and massage lightly across face and neck using upward circular motions. Rinse thoroughly with lukewarm water and pat dry with a soft towel.",
    ritualSteps: [
      {
        step: "01",
        title: "Dampen",
        detail: "Splash face gently with lukewarm water to soften surface dust."
      },
      {
        step: "02",
        title: "Emulsify",
        detail: "Sweep one pump over cheeks, forehead, and neck for 45 seconds without scrubbing."
      },
      {
        step: "03",
        title: "Seal Hydration",
        detail: "Pat dry and immediately press 2\u20133 drops of Face Oil into slightly damp skin."
      }
    ],
    benefits: [
      "Cleanses thoroughly without leaving that stripped, tight post-wash feeling.",
      "Peach and apple botanical extracts nurture soft, supple radiance.",
      "Buffered to physiological alkaline pH 7.4\u20137.8 to defend against hard water."
    ],
    caution: "Use as directed. Avoid direct contact with eyes. Discontinue use if irritation occurs. For external use only. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 52,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.faceCare,
    vesselType: "pump",
    vesselTint: "#482973",
    liquidTint: "#c8b2e3",
    accentHex: "#d3bfe8"
  },
  {
    id: "prod-fc-002",
    slug: "facewash-oily-skin-300ml",
    sku: "VE-FC-002",
    ritualNumber: "Face Care Ritual No. 002",
    name: "Facewash for Oily Skin",
    category: "face-care",
    categoryLabel: "Face Care",
    shortDescription: "Alkaline purifying facewash for oily skin with Holy Basil (Tulsi), Centella Asiatica, and Lemon Peel.",
    fullDescription: "Designed for shine-prone, congested, or combination skin, Facewash for Oily Skin harnesses clarifying holy basil (tulsi), soothing centella asiatica, and bright lemon peel. Its calm alkaline profile lifts excess sebum and urban pollutants cleanly without triggering rebound oiliness.",
    price: 22,
    originalPrice: 26,
    size: "300mL e 10.14 US FL. OZ",
    label: "Pore Clarifying",
    targetConcern: "Oily & Combination Skin",
    formulaType: "Alkaline Purifying Cleanser \xB7 Sebum Balancing",
    keyBotanicals: ["Holy Basil (Tulsi)", "Centella Asiatica", "Lemon Peel"],
    inci: "Aqua (Water), Ocimum Tenuiflorum (Holy Basil) Extract, Centella Asiatica Extract, Citrus Limon (Lemon) Peel Extract, Glycerin, Sodium Chloride.",
    directions: "Massage one pump onto damp skin morning and evening, paying close attention to the T-zone. Rinse thoroughly with cool-to-lukewarm water and pat dry.",
    ritualSteps: [
      {
        step: "01",
        title: "Refresh",
        detail: "Wet face and palms with cool-to-lukewarm water."
      },
      {
        step: "02",
        title: "Purify T-Zone",
        detail: "Focus delicate circular massage across forehead, nose, and chin for 45 seconds."
      },
      {
        step: "03",
        title: "Restore Calm",
        detail: "Rinse cleanly so skin feels balanced, matte, and composed."
      }
    ],
    benefits: [
      "Clarifies congested pores and daily shine without over-drying.",
      "Centella asiatica comforts reactive skin while tulsi purifies.",
      "Strictly sulfate-free, paraben-free, and vegan."
    ],
    caution: "Use as directed. Avoid direct contact with eyes. Discontinue use if irritation occurs. For external use only. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 46,
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    image: BRAND_ASSETS.faceCare,
    vesselType: "pump",
    vesselTint: "#361f5e",
    liquidTint: "#9f86c9",
    accentHex: "#b69fdc"
  },
  {
    id: "prod-fc-003",
    slug: "face-oil-100ml",
    sku: "VE-FC-003",
    ritualNumber: "Face Care Ritual No. 003",
    name: "Face Oil",
    category: "face-care",
    categoryLabel: "Face Care",
    shortDescription: "Luminous alkaline face nectar with Holy Grass, Sea Kelp, White Waterlily, and Rice Bran Oil.",
    fullDescription: "Our crown facial elixir. Cold-pressed rice bran oil forms a silky, fast-absorbing canvas infused with holy grass, mineral-rich sea kelp, and delicate white waterlily extract. Pressed gently into damp skin, it leaves a serene, luminous finish while protecting the epidermal barrier overnight.",
    price: 32,
    originalPrice: 38,
    size: "100mL e 3.38 US FL. OZ",
    label: "Radiant Glow",
    targetConcern: "Dullness & Barrier Radiance",
    formulaType: "Cold-Pressed Botanical Elixir \xB7 Luminous Finish",
    keyBotanicals: ["Holy Grass", "Sea Kelp", "White Waterlily", "Rice Bran Oil"],
    inci: "Oryza Sativa (Rice) Bran Oil, Hierochloe Odorata (Holy Grass) Extract, Laminaria Digitata (Sea Kelp) Extract, Nymphaea Alba (White Waterlily) Flower Extract.",
    directions: "Warm 2\u20133 drops between palms after cleansing. Gently press over cheeks, forehead, neck, and d\xE9collet\xE9 morning or evening on slightly damp skin.",
    ritualSteps: [
      {
        step: "01",
        title: "Warm the Nectar",
        detail: "Dispense 2\u20133 drops into clean palms and press hands together gently."
      },
      {
        step: "02",
        title: "Inhale & Press",
        detail: "Cup palms near face to breathe in delicate botanical aromatics, then press into damp skin."
      },
      {
        step: "03",
        title: "Lift",
        detail: "Glide fingertips outward from the centre of the face along cheekbones and jawline."
      }
    ],
    benefits: [
      "Imparts immediate luminous suppleness with zero greasy film.",
      "White waterlily and sea kelp nourish calm, hydrated luminosity.",
      "Housed in light-shielding violet apothecary glass to preserve delicate lipids."
    ],
    caution: "Patch test prior to first use. Avoid eye area. For external use only. Store upright away from direct sunlight. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 27,
    rating: 5,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.elixirSpotlight,
    vesselType: "dropper",
    vesselTint: "#3e1e68",
    liquidTint: "#e3a524",
    accentHex: "#f5b942"
  },
  {
    id: "prod-bw-001",
    slug: "shower-gel-hydration-300ml",
    sku: "VE-BW-001",
    ritualNumber: "Body & Wellness Ritual No. 001",
    name: "Shower Gel Hydration",
    category: "body-wellness",
    categoryLabel: "Body & Wellness",
    shortDescription: "Alkaline body wash for dry skin with Sandalwood, Agarwood, Centella, and Rice Extract.",
    fullDescription: "A deeply comforting daily shower ritual formulated to envelop dry skin in warm botanical aromatics of sandalwood and agarwood. Blended with soothing centella and softening rice extract at alkaline pH 7.4\u20137.8 to leave limbs calm, smooth, and delicately scented.",
    price: 20,
    originalPrice: 24,
    size: "300mL e 10.14 US FL. OZ",
    label: "Sensory Luxury",
    targetConcern: "Dry Body Skin",
    formulaType: "Alkaline Hydrating Body Wash \xB7 Sulfate-Free",
    keyBotanicals: ["Sandalwood", "Agarwood", "Centella Asiatica", "Rice Extract"],
    inci: "Aqua (Water), Santalum Album (Sandalwood) Oil, Aquilaria Agallocha (Agarwood) Extract, Centella Asiatica Extract, Oryza Sativa (Rice) Extract, Glycerin, Sodium Chloride.",
    directions: "Lather generously onto damp skin with hands or a natural bath sponge. Breathe in the warm woody aroma, then rinse cleanly with warm water.",
    ritualSteps: [
      {
        step: "01",
        title: "Warm Steam",
        detail: "Step into warm water to awaken the sandalwood and agarwood aromatics."
      },
      {
        step: "02",
        title: "Envelope",
        detail: "Smooth rich botanical lather across arms, torso, and legs."
      },
      {
        step: "03",
        title: "Lock Moisture",
        detail: "Pat skin partially dry and follow with Body Oil for velveteen softness."
      }
    ],
    benefits: [
      "Cleanses gently without stripping dry skin in hard water areas.",
      "Grounded, meditative aroma of authentic sandalwood and agarwood.",
      "Zero SLS/SLES, parabens, or synthetic dyes."
    ],
    caution: "Use as directed. Avoid contact with eyes. For external use only. Keep out of reach of children. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 44,
    rating: 4.9,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: "pump",
    vesselTint: "#321754",
    liquidTint: "#8b63bd",
    accentHex: "#b69fdc"
  },
  {
    id: "prod-bw-002",
    slug: "body-oil-100ml",
    sku: "VE-BW-002",
    ritualNumber: "Body & Wellness Ritual No. 002",
    name: "Body Oil",
    category: "body-wellness",
    categoryLabel: "Body & Wellness",
    shortDescription: "Alkaline relaxing body oil with Avocado, Lotus, White Waterlily, and Rice Bran Oil.",
    fullDescription: "A serene, fast-absorbing botanical body oil blending nutrient-dense avocado and rice bran oils with soothing lotus and white waterlily extracts. Applied post-bath while skin remains dewy, it restores velveteen comfort and calm aromatic repose.",
    price: 28,
    originalPrice: 34,
    size: "100mL e 3.38 US FL. OZ",
    label: "Velveteen Touch",
    targetConcern: "Body Hydration & Relaxation",
    formulaType: "Cold-Pressed Botanical Body Oil \xB7 Fast-Absorbing",
    keyBotanicals: ["Avocado", "Lotus", "White Waterlily", "Rice Bran Oil"],
    inci: "Oryza Sativa (Rice) Bran Oil, Persea Gratissima (Avocado) Oil, Nelumbo Nucifera (Lotus) Flower Extract, Nymphaea Alba (White Waterlily) Flower Extract.",
    directions: "Massage generously onto warm, slightly damp skin immediately after showering or soaking in Bathing Salt. Allow a moment to absorb before dressing.",
    ritualSteps: [
      {
        step: "01",
        title: "Post-Bath Window",
        detail: "Towel skin gently so light water droplets remain on the surface."
      },
      {
        step: "02",
        title: "Long Strokes",
        detail: "Sweep oil upward along limbs toward the heart with firm, relaxing strokes."
      },
      {
        step: "03",
        title: "Unwind",
        detail: "Focus lingering warmth over shoulders, elbows, and dry shins."
      }
    ],
    benefits: [
      "Seals post-bath moisture for lasting satin-velvet softness.",
      "Lotus and white waterlily deliver tranquil evening aromatherapy.",
      "Free from mineral oils, silicones, and synthetic fragrance."
    ],
    caution: "For external use only. Take care as bath surfaces may become slippery. Store in a cool, dry place away from direct light. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 36,
    rating: 4.9,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: "dropper",
    vesselTint: "#44236f",
    liquidTint: "#d89b2d",
    accentHex: "#f5b942"
  },
  {
    id: "prod-bw-003",
    slug: "bathing-salt-240g",
    sku: "VE-BW-003",
    ritualNumber: "Body & Wellness Ritual No. 003",
    name: "Bathing Salt",
    category: "body-wellness",
    categoryLabel: "Body & Wellness",
    shortDescription: "Detoxifying alkaline bath salt with Mineral Salts, Sodium Bicarbonate, Waterlily, and French Lavender.",
    fullDescription: "A deeply relaxing alkaline bathing salt formulated to soften bathwater and soothe tired muscles. Blends pure mineral salt, alkaline sodium bicarbonate, waterlily extract, and French lavender oil to turn an ordinary evening soak into an unhurried spa sanctuary.",
    price: 18,
    originalPrice: 22,
    size: "240G e NET WT 8.46 OZ",
    label: "Spa Ritual",
    targetConcern: "Muscle Tension & Evening Unwind",
    formulaType: "Alkaline Mineral Soak \xB7 Aromatherapeutic",
    keyBotanicals: ["Pure Mineral Salts", "Sodium Bicarbonate", "White Waterlily", "French Lavender"],
    inci: "Sodium Chloride, Sodium Bicarbonate, Nymphaea Alba (Waterlily) Flower Extract, Lavandula (Lavender) Oil/Extract.",
    directions: "Add to warm bathwater, swirl the water to dissolve, soak and relax for 20 minutes.",
    ritualSteps: [
      {
        step: "01",
        title: "Run Warm Bath",
        detail: "Scatter 2\u20133 generous scoops beneath running warm water so crystals dissolve completely."
      },
      {
        step: "02",
        title: "Swirl & Breathe",
        detail: "Swirl gently to release French lavender and waterlily aromatics into the steam."
      },
      {
        step: "03",
        title: "Rest 20 Minutes",
        detail: "Soak unhurriedly to let alkaline mineral water soften skin and ease fatigue."
      }
    ],
    benefits: [
      "Alkaline sodium bicarbonate softens hard tap water immediately.",
      "Pure mineral crystals and French lavender calm tired muscles and mind.",
      "Recyclable violet glass apothecary jar preserves delicate essential oils."
    ],
    caution: "Use as directed. If irritation occurs discontinue use. Avoid contact with eyes; rinse thoroughly if contact occurs. For external use only. Keep out of reach of children. Store in a cool, dry place. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 61,
    rating: 5,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: "jar",
    vesselTint: "#482475",
    liquidTint: "#dfd0f2",
    accentHex: "#c6b1e5"
  },
  {
    id: "prod-bw-004",
    slug: "shower-gel-fresh-300ml",
    sku: "VE-BW-004",
    ritualNumber: "Body & Wellness Ritual No. 004",
    name: "Shower Gel Fresh",
    category: "body-wellness",
    categoryLabel: "Body & Wellness",
    shortDescription: "Alkaline refreshing shower gel for oily skin with White Waterlily, Seaweed, and Rice Extract.",
    fullDescription: "Crisp, revitalizing, and effortlessly clean. Shower Gel Fresh unites mineral-rich seaweed, delicate white waterlily, and gentle rice extract in a physiological alkaline formula designed to purify oily or humid skin without leaving residue.",
    price: 20,
    originalPrice: 24,
    size: "300mL e 10.14 US FL. OZ",
    label: "Energizing",
    targetConcern: "Oily Skin & Morning Renewal",
    formulaType: "Alkaline Refreshing Body Wash \xB7 Sulfate-Free",
    keyBotanicals: ["White Waterlily", "Seaweed", "Rice Extract"],
    inci: "Aqua (Water), Nymphaea Alba (Waterlily) Flower Extract, Laminaria Digitata (Seaweed) Extract, Oryza Sativa (Rice) Extract, Glycerin, Sodium Chloride.",
    directions: "Apply to wet skin in the shower, lather gently across body, and rinse cleanly with cool or warm water.",
    ritualSteps: [
      {
        step: "01",
        title: "Awaken",
        detail: "Apply directly to wet shoulders and arms for a crisp botanical wake-up."
      },
      {
        step: "02",
        title: "Purify",
        detail: "Sweep seaweed and waterlily foam across back and chest to rinse away perspiration."
      },
      {
        step: "03",
        title: "Cool Finish",
        detail: "Rinse cleanly with cool water to leave skin refreshed and balanced."
      }
    ],
    benefits: [
      "Refreshing coastal botanical clarity ideal for mornings or post-exercise.",
      "Rinses completely clean with zero filmy residue.",
      "100% vegan, cruelty-free, and free from sulfates and parabens."
    ],
    caution: "Use as directed. Avoid contact with eyes. For external use only. Keep out of reach of children. PAO: 12M.",
    originNote: "Vanya Earth by B Future Innovation UK Ltd, 114 Hope Street, Sheerness, Kent, ME12 1QD. Made in India.",
    phRange: "pH 7.4\u20137.8",
    stock: 39,
    rating: 4.8,
    reviewCount: 38,
    featured: false,
    image: BRAND_ASSETS.bodyWellness,
    vesselType: "pump",
    vesselTint: "#2c184c",
    liquidTint: "#7f9cb8",
    accentHex: "#b69fdc"
  }
];
var SEED_REVIEWS = [
  {
    id: "rev-1",
    productId: "prod-hc-002",
    productName: "Shampoo Nutra Cleanse",
    author: "Charlotte Davies",
    location: "Kensington, London",
    rating: 5,
    title: "Remarkable improvement in scalp health",
    comment: "The Nutra-Cleanse Alkaline Shampoo completely eased my winter scalp flakiness caused by London hard water. The texture feels like an exclusive British botanical spa treatment.",
    verified: true,
    createdAt: "2026-10-14"
  },
  {
    id: "rev-2",
    productId: "prod-fc-003",
    productName: "Face Oil",
    author: "Dr. James Thornton",
    location: "Bath, Somerset",
    rating: 5,
    title: "Clinically thoughtful, genuinely calming",
    comment: "As someone sensitive to synthetic perfumes and harsh surfactants, the Face Oil absorbs instantly with a quiet, healthy sheen. My skin barrier stayed calm all autumn.",
    verified: true,
    createdAt: "2026-10-29"
  },
  {
    id: "rev-3",
    productId: "prod-bw-003",
    productName: "Bathing Salt",
    author: "Sophie Alistair",
    location: "Edinburgh, Scotland",
    rating: 5,
    title: "An instant evening sanctuary",
    comment: "Two scoops in warm bathwater genuinely softens the feel of the water. The French lavender and waterlily aroma is subtle, authentic, and never overpowering.",
    verified: true,
    createdAt: "2026-11-08"
  },
  {
    id: "rev-4",
    productId: "prod-hc-001",
    productName: "Shampoo Smooth & Silk",
    author: "Priya Nair",
    location: "Surrey, England",
    rating: 5,
    title: "Soft hair without silicone heaviness",
    comment: "I switched from conventional salon shampoos and noticed softer, lighter movement within two weeks. The violet glass pump also looks wonderful in my bathroom.",
    verified: true,
    createdAt: "2026-11-19"
  },
  {
    id: "rev-5",
    productId: "prod-fc-001",
    productName: "Facewash with Hydrating Actives",
    author: "Hannah Mercer",
    location: "Oxford, England",
    rating: 5,
    title: "Zero tightness after rinsing",
    comment: "Every other cleanser left my cheeks tight in winter. This leaves my skin genuinely cushioned and ready for Face Oil right after patting dry.",
    verified: true,
    createdAt: "2026-12-01"
  },
  {
    id: "rev-6",
    productId: "prod-bw-002",
    productName: "Body Oil",
    author: "Olivia Grant",
    location: "Bristol, England",
    rating: 5,
    title: "Velveteen finish that absorbs fast",
    comment: "Pressed into damp skin after Shower Gel Hydration, it gives a satin comfort without sticking to linen or sleepwear.",
    verified: true,
    createdAt: "2026-12-09"
  }
];
var SEED_INQUIRIES = [
  {
    id: "inq-1",
    name: "Eleanor Wright",
    email: "eleanor.wright@example.co.uk",
    subject: "Hard water haircare regimen recommendation",
    message: "I live in Cambridge where water is very hard. Should I begin with Shampoo Smooth & Silk or Nutra Cleanse?",
    status: "new",
    createdAt: "2026-12-18"
  }
];
function getCategoryLabel(slug) {
  switch (slug) {
    case "hair-care":
      return "Hair Care";
    case "face-care":
      return "Face Care";
    case "body-wellness":
      return "Body & Wellness";
  }
}

// src/utils/commerce.ts
var VOUCHER_CODES = {
  VANYA10: {
    code: "VANYA10",
    percentOff: 10,
    minSubtotal: 0,
    description: "10% off your botanical ritual"
  },
  WELCOME10: {
    code: "WELCOME10",
    percentOff: 10,
    minSubtotal: 0,
    description: "10% welcome privilege"
  },
  RITUAL15: {
    code: "RITUAL15",
    percentOff: 15,
    minSubtotal: 50,
    description: "15% off orders over \xA350"
  }
};
function validateVoucherCode(rawCode, subtotal) {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountAmount: 0, message: "Enter a voucher code." };
  }
  const def = VOUCHER_CODES[code];
  if (!def) {
    return {
      valid: false,
      discountAmount: 0,
      message: "Invalid voucher code. Try VANYA10 or RITUAL15."
    };
  }
  if (subtotal < def.minSubtotal) {
    return {
      valid: false,
      discountAmount: 0,
      message: `${code} requires a minimum bag subtotal of \xA3${def.minSubtotal.toFixed(2)}.`
    };
  }
  const discountAmount = roundMoney(subtotal * def.percentOff / 100);
  return {
    valid: true,
    code,
    discountAmount,
    message: `${code} applied (${def.description}).`
  };
}
function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
function calculateCartTotals(items, deliveryMethod = "standard", voucherCode) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const originalSubtotal = roundMoney(
    items.reduce((sum, item) => sum + Math.max(item.originalPrice, item.price) * item.quantity, 0)
  );
  const discountSavings = roundMoney(Math.max(0, originalSubtotal - subtotal));
  const voucherCheck = voucherCode ? validateVoucherCode(voucherCode, subtotal) : null;
  const appliedVoucherCode = voucherCheck?.valid ? voucherCheck.code : void 0;
  const voucherDiscount = voucherCheck?.valid ? voucherCheck.discountAmount : 0;
  const netAfterVoucher = roundMoney(Math.max(0, subtotal - voucherDiscount));
  const threshold = COMPANY_INFO.freeShippingThreshold;
  const qualifiesForFreeShipping = netAfterVoucher >= threshold;
  const amountToFreeShipping = roundMoney(Math.max(0, threshold - netAfterVoucher));
  const freeShippingProgress = Math.min(100, Math.round(netAfterVoucher / threshold * 100));
  let shippingCost = 0;
  if (items.length > 0) {
    if (deliveryMethod === "express") {
      shippingCost = COMPANY_INFO.expressShippingFee;
    } else {
      shippingCost = qualifiesForFreeShipping ? 0 : COMPANY_INFO.standardShippingFee;
    }
  }
  const total = roundMoney(netAfterVoucher + shippingCost);
  const vatIncluded = roundMoney(total - total / (1 + COMPANY_INFO.vatRate));
  return {
    itemCount,
    subtotal,
    originalSubtotal,
    discountSavings,
    voucherCode: appliedVoucherCode,
    voucherDiscount,
    shippingCost,
    amountToFreeShipping,
    freeShippingProgress,
    qualifiesForFreeShipping,
    vatIncluded,
    total
  };
}

// server.ts
dotenv.config();
var DATA_DIR = path.resolve(process.cwd(), "data");
var STORE_FILE = path.join(DATA_DIR, "store.json");
function createInitialStore() {
  return {
    products: structuredClone(SEED_PRODUCTS),
    reviews: structuredClone(SEED_REVIEWS),
    orders: [
      {
        id: "ord-seed-1041",
        orderNumber: "VE-1041",
        customerName: "Charlotte Davies",
        email: "charlotte.davies@example.co.uk",
        phone: "+44 20 7946 0182",
        address: "24 Kensington Church Street",
        city: "London",
        postcode: "W8 4EP",
        country: "United Kingdom",
        items: [
          {
            productId: "prod-hc-002",
            slug: "shampoo-nutra-cleanse-300ml",
            name: "Shampoo Nutra Cleanse",
            size: "300mL e 10.14 US FL. OZ",
            categoryLabel: "Hair Care",
            price: 24,
            originalPrice: 28,
            quantity: 1,
            image: SEED_PRODUCTS[1].image,
            vesselType: "pump",
            vesselTint: SEED_PRODUCTS[1].vesselTint
          },
          {
            productId: "prod-bw-003",
            slug: "bathing-salt-240g",
            name: "Bathing Salt",
            size: "240G e NET WT 8.46 OZ",
            categoryLabel: "Body & Wellness",
            price: 18,
            originalPrice: 22,
            quantity: 1,
            image: SEED_PRODUCTS[10].image,
            vesselType: "jar",
            vesselTint: SEED_PRODUCTS[10].vesselTint
          }
        ],
        subtotal: 42,
        discountSavings: 8,
        shippingCost: 0,
        vatIncluded: 7,
        total: 42,
        paymentMethod: "Card (Demo Checkout)",
        status: "dispatched",
        createdAt: "2026-12-16T10:15:00.000Z"
      }
    ],
    inquiries: structuredClone(SEED_INQUIRIES),
    newsletter: [],
    cancellations: [],
    complaints: [],
    customers: [
      {
        id: "cust-seed-1",
        name: "Charlotte Davies",
        email: "charlotte.davies@example.co.uk",
        phone: "+44 20 7946 0182",
        address: "24 Kensington Church Street",
        city: "London",
        postcode: "W8 4EP",
        createdAt: "2026-12-01T09:00:00.000Z"
      }
    ]
  };
}
function loadStore() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to read store.json, initializing seed store:", err);
  }
  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}
function saveStore(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempPath, STORE_FILE);
}
var store = loadStore();
function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  const ADMIN_ACCESS_CODE = (process.env.ADMIN_ACCESS_CODE || "4321").trim();
  const adminSessions = /* @__PURE__ */ new Set();
  const requireAdmin = (req, res, next) => {
    const token = String(req.header("x-admin-token") || "").trim();
    if (!token || !adminSessions.has(token)) {
      res.status(401).json({ error: "Admin authentication required." });
      return;
    }
    next();
  };
  app.post("/api/admin/login", (req, res) => {
    const code = String(req.body?.code || "").trim();
    if (!code || code !== ADMIN_ACCESS_CODE) {
      res.status(401).json({ error: "Invalid admin access code." });
      return;
    }
    const token = crypto.randomBytes(24).toString("hex");
    adminSessions.add(token);
    res.json({ authenticated: true, token });
  });
  app.get("/api/admin/session", (req, res) => {
    const token = String(req.header("x-admin-token") || "").trim();
    res.json({ authenticated: Boolean(token && adminSessions.has(token)) });
  });
  app.post("/api/admin/logout", (req, res) => {
    const token = String(req.header("x-admin-token") || "").trim();
    if (token) adminSessions.delete(token);
    res.json({ authenticated: false });
  });
  app.get("/api/categories", (_req, res) => {
    const counts = {
      "hair-care": 0,
      "face-care": 0,
      "body-wellness": 0
    };
    for (const product of store.products) {
      counts[product.category] = (counts[product.category] || 0) + 1;
    }
    const enriched = CATEGORIES.map((cat) => ({
      ...cat,
      count: counts[cat.slug] ?? 0
    }));
    res.json({ categories: enriched });
  });
  app.get("/api/products", (req, res) => {
    const category = String(req.query.category || "all");
    const q = String(req.query.q || "").trim().toLowerCase();
    let list = [...store.products];
    if (category && category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    if (q) {
      list = list.filter(
        (p) => [p.name, p.shortDescription, p.categoryLabel, p.sku, ...p.keyBotanicals].join(" ").toLowerCase().includes(q)
      );
    }
    res.json({ products: list });
  });
  app.get("/api/products/:slug", (req, res) => {
    const product = store.products.find(
      (p) => p.slug === req.params.slug || p.id === req.params.slug
    );
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const reviews = store.reviews.filter((r) => r.productId === product.id);
    const related = store.products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);
    res.json({ product, reviews, related });
  });
  app.post("/api/products", requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = String(body.name || "").trim();
    const category = String(body.category || "hair-care");
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice ?? price);
    if (!name || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: "Valid product name and positive price are required." });
      return;
    }
    if (!["hair-care", "face-care", "body-wellness"].includes(category)) {
      res.status(400).json({ error: "Invalid category." });
      return;
    }
    const id = `prod-${crypto.randomBytes(4).toString("hex")}`;
    const baseSlug = slugify(name);
    const slug = store.products.some((p) => p.slug === baseSlug) ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    const categoryImage = CATEGORIES.find((c) => c.slug === category)?.image || SEED_PRODUCTS[0].image;
    const newProduct = {
      id,
      slug,
      sku: String(body.sku || `VE-${category.slice(0, 2).toUpperCase()}-${store.products.length + 1}`),
      ritualNumber: `${getCategoryLabel(category)} Ritual No. ${String(store.products.length + 1).padStart(3, "0")}`,
      name,
      category,
      categoryLabel: getCategoryLabel(category),
      shortDescription: String(body.shortDescription || "Alkaline botanical formulation calibrated to pH 7.4\u20137.8.").trim(),
      fullDescription: String(body.fullDescription || body.shortDescription || "Small-batch botanical formulation crafted for physiological equilibrium.").trim(),
      price: Math.round(price * 100) / 100,
      originalPrice: Math.max(price, Math.round(originalPrice * 100) / 100),
      size: String(body.size || "300mL e 10.14 US FL. OZ").trim(),
      label: String(body.label || "New Formulation").trim(),
      targetConcern: String(body.targetConcern || "Daily Equilibrium").trim(),
      formulaType: String(body.formulaType || "Physiological Alkaline pH 7.4\u20137.8").trim(),
      keyBotanicals: Array.isArray(body.keyBotanicals) ? body.keyBotanicals.map((s) => String(s).trim()).filter(Boolean) : String(body.keyBotanicals || "Botanical Extract").split(",").map((s) => s.trim()).filter(Boolean),
      inci: String(body.inci || "Aqua (Water), Botanical Extract Blend, Glycerin.").trim(),
      directions: String(body.directions || "Use daily as part of your morning or evening ritual.").trim(),
      ritualSteps: SEED_PRODUCTS[0].ritualSteps,
      benefits: ["Buffered to alkaline pH 7.4\u20137.8.", "100% vegan and cruelty-free."],
      caution: SEED_PRODUCTS[0].caution,
      originNote: SEED_PRODUCTS[0].originNote,
      phRange: "pH 7.4\u20137.8",
      stock: Math.max(0, Number.isFinite(Number(body.stock)) ? Math.floor(Number(body.stock)) : 25),
      rating: 5,
      reviewCount: 0,
      featured: Boolean(body.featured),
      image: String(body.image || categoryImage),
      vesselType: ["pump", "dropper", "jar"].includes(body.vesselType) ? body.vesselType : "pump",
      vesselTint: "#361c5c",
      liquidTint: "#6c48a1",
      accentHex: "#b69fdc"
    };
    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json({ product: newProduct });
  });
  app.put("/api/products/:id", requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id || p.slug === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const existing = store.products[idx];
    const body = req.body ?? {};
    const price = body.price !== void 0 ? Number(body.price) : existing.price;
    const originalPrice = body.originalPrice !== void 0 ? Number(body.originalPrice) : existing.originalPrice;
    const stock = body.stock !== void 0 ? Number(body.stock) : existing.stock;
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: "Price must be a positive number." });
      return;
    }
    const updated = {
      ...existing,
      name: body.name !== void 0 ? String(body.name).trim() || existing.name : existing.name,
      shortDescription: body.shortDescription !== void 0 ? String(body.shortDescription).trim() : existing.shortDescription,
      label: body.label !== void 0 ? String(body.label).trim() : existing.label,
      size: body.size !== void 0 ? String(body.size).trim() : existing.size,
      price: Math.round(price * 100) / 100,
      originalPrice: Math.max(price, Math.round(originalPrice * 100) / 100),
      stock: Math.max(0, Math.floor(stock)),
      featured: body.featured !== void 0 ? Boolean(body.featured) : existing.featured
    };
    store.products[idx] = updated;
    saveStore(store);
    res.json({ product: updated });
  });
  app.delete("/api/products/:id", requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id || p.slug === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const [removed] = store.products.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: removed.id });
  });
  app.get("/api/reviews", (req, res) => {
    const productId = req.query.productId ? String(req.query.productId) : null;
    const list = productId ? store.reviews.filter((r) => r.productId === productId) : store.reviews;
    res.json({ reviews: list });
  });
  app.post("/api/reviews", (req, res) => {
    const body = req.body ?? {};
    const product = store.products.find((p) => p.id === body.productId);
    const author = String(body.author || "").trim();
    const title = String(body.title || "").trim();
    const comment = String(body.comment || "").trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
    if (!product || !author || !comment) {
      res.status(400).json({ error: "Product, author name, and review comment are required." });
      return;
    }
    const review = {
      id: `rev-${crypto.randomBytes(4).toString("hex")}`,
      productId: product.id,
      productName: product.name,
      author,
      location: String(body.location || "United Kingdom").trim(),
      rating,
      title: title || "Verified Ritual Experience",
      comment,
      verified: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    };
    store.reviews.unshift(review);
    product.reviewCount += 1;
    const prodReviews = store.reviews.filter((r) => r.productId === product.id);
    product.rating = Math.round(
      prodReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, prodReviews.length) * 10
    ) / 10;
    saveStore(store);
    res.status(201).json({ review });
  });
  app.delete("/api/reviews/:id", requireAdmin, (req, res) => {
    const idx = store.reviews.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Review not found" });
      return;
    }
    const [removed] = store.reviews.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: removed.id });
  });
  app.get("/api/orders", requireAdmin, (_req, res) => {
    res.json({ orders: store.orders });
  });
  app.post("/api/orders", (req, res) => {
    const body = req.body ?? {};
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: "Your shopping bag is empty." });
      return;
    }
    const customerName = String(body.customerName || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const city = String(body.city || "").trim();
    const postcode = String(body.postcode || "").trim();
    if (!customerName || !email || !address || !city || !postcode) {
      res.status(400).json({ error: "Please complete all required shipping details." });
      return;
    }
    const verifiedItems = [];
    for (const raw of rawItems) {
      const product = store.products.find((p) => p.id === raw.productId);
      if (!product) {
        res.status(400).json({ error: `Product not found: ${raw.productId}` });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity || 1))));
      verifiedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        size: product.size,
        categoryLabel: product.categoryLabel,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: qty,
        image: product.image,
        vesselType: product.vesselType,
        vesselTint: product.vesselTint
      });
      product.stock = Math.max(0, product.stock - qty);
    }
    const deliveryMethod = body.deliveryMethod === "express" ? "express" : "standard";
    const voucherCode = typeof body.voucherCode === "string" ? body.voucherCode.trim() : void 0;
    const totals = calculateCartTotals(verifiedItems, deliveryMethod, voucherCode);
    const seq = 1042 + store.orders.length;
    const order = {
      id: `ord-${crypto.randomBytes(4).toString("hex")}`,
      orderNumber: `VE-${seq}`,
      customerName,
      email,
      phone: String(body.phone || "").trim(),
      address,
      city,
      postcode: postcode.toUpperCase(),
      country: String(body.country || "United Kingdom").trim(),
      notes: String(body.notes || "").trim() || void 0,
      items: verifiedItems,
      subtotal: totals.subtotal,
      discountSavings: totals.discountSavings,
      voucherCode: totals.voucherCode,
      voucherDiscount: totals.voucherDiscount > 0 ? totals.voucherDiscount : void 0,
      shippingCost: totals.shippingCost,
      vatIncluded: totals.vatIncluded,
      total: totals.total,
      paymentMethod: body.paymentMethod === "cod" ? "Cash on Delivery (Demo)" : "Card / Apple Pay (Demo)",
      status: "pending",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json({ order });
  });
  app.patch("/api/orders/:id", requireAdmin, (req, res) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["pending", "processing", "dispatched", "delivered", "cancelled"].includes(status)) {
      res.status(400).json({ error: "Invalid order status." });
      return;
    }
    order.status = status;
    saveStore(store);
    res.json({ order });
  });
  app.get("/api/inquiries", requireAdmin, (_req, res) => {
    res.json({ inquiries: store.inquiries });
  });
  app.post("/api/inquiries", (req, res) => {
    const body = req.body ?? {};
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "General Concierge Inquiry").trim();
    const message = String(body.message || "").trim();
    if (!name || !email || !message) {
      res.status(400).json({ error: "Name, email, and message are required." });
      return;
    }
    const inquiry = {
      id: `inq-${crypto.randomBytes(4).toString("hex")}`,
      name,
      email,
      phone: String(body.phone || "").trim() || void 0,
      inquiryNature: String(body.inquiryNature || "").trim() || void 0,
      subject,
      message,
      status: "new",
      createdAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    };
    store.inquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({ inquiry });
  });
  app.patch("/api/inquiries/:id", requireAdmin, (req, res) => {
    const inquiry = store.inquiries.find((i) => i.id === req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["new", "replied", "resolved"].includes(status)) {
      res.status(400).json({ error: "Invalid inquiry status." });
      return;
    }
    inquiry.status = status;
    saveStore(store);
    res.json({ inquiry });
  });
  app.post("/api/newsletter", (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (!store.newsletter.some((n) => n.email === email)) {
      store.newsletter.push({
        id: `sub-${crypto.randomBytes(4).toString("hex")}`,
        email,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      saveStore(store);
    }
    res.status(201).json({ subscribed: true, email });
  });
  app.get("/api/cancellations", requireAdmin, (_req, res) => {
    res.json({ cancellations: store.cancellations || [] });
  });
  app.post("/api/cancellations", (req, res) => {
    const body = req.body ?? {};
    const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
    const reason = String(body.reason || "").trim();
    if (!orderNumber || !reason) {
      res.status(400).json({ error: "Order reference number and cancellation reason are required." });
      return;
    }
    if (!Array.isArray(store.cancellations)) store.cancellations = [];
    const matchedOrder = store.orders.find(
      (o) => o.orderNumber.toUpperCase() === orderNumber || o.id === orderNumber
    );
    let status = "received";
    if (matchedOrder) {
      if (matchedOrder.status === "pending" || matchedOrder.status === "processing") {
        matchedOrder.status = "cancelled";
        status = "approved";
      } else if (matchedOrder.status === "dispatched" || matchedOrder.status === "delivered") {
        status = "dispatched";
      }
    }
    const request = {
      id: `can-${crypto.randomBytes(4).toString("hex")}`,
      orderNumber,
      reason,
      email: String(body.email || "").trim() || void 0,
      status,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.cancellations.unshift(request);
    saveStore(store);
    res.status(201).json({ cancellation: request });
  });
  app.get("/api/complaints", requireAdmin, (_req, res) => {
    res.json({ complaints: store.complaints || [] });
  });
  app.patch("/api/complaints/:id", requireAdmin, (req, res) => {
    const complaint = (store.complaints || []).find((c) => c.id === req.params.id);
    if (!complaint) {
      res.status(404).json({ error: "Complaint not found" });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["acknowledged", "investigating", "resolved"].includes(status)) {
      res.status(400).json({ error: "Invalid complaint status." });
      return;
    }
    complaint.status = status;
    saveStore(store);
    res.json({ complaint });
  });
  app.post("/api/complaints", (req, res) => {
    const body = req.body ?? {};
    const subject = String(body.subject || "").trim();
    const description = String(body.description || "").trim();
    if (!subject || !description) {
      res.status(400).json({ error: "Complaint subject and description are required." });
      return;
    }
    if (!Array.isArray(store.complaints)) store.complaints = [];
    const complaint = {
      id: `cmp-${crypto.randomBytes(4).toString("hex")}`,
      subject,
      orderNumber: String(body.orderNumber || "").trim() || void 0,
      description,
      email: String(body.email || "").trim() || void 0,
      status: "acknowledged",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.complaints.unshift(complaint);
    saveStore(store);
    res.status(201).json({ complaint });
  });
  app.post("/api/account/auth", (req, res) => {
    const body = req.body ?? {};
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    if (!email || !email.includes("@")) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (!Array.isArray(store.customers)) store.customers = [];
    let customer = store.customers.find((c) => c.email.toLowerCase() === email);
    if (!customer) {
      customer = {
        id: `cust-${crypto.randomBytes(4).toString("hex")}`,
        name: name || email.split("@")[0],
        email,
        phone: String(body.phone || "").trim() || void 0,
        address: String(body.address || "").trim() || void 0,
        city: String(body.city || "").trim() || void 0,
        postcode: String(body.postcode || "").trim().toUpperCase() || void 0,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      store.customers.push(customer);
      saveStore(store);
    } else if (name && customer.name !== name) {
      customer.name = name;
      saveStore(store);
    }
    const orders = store.orders.filter((o) => o.email.toLowerCase() === email);
    res.json({ customer, orders });
  });
  app.get("/api/account/orders", (req, res) => {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!email) {
      res.json({ orders: [] });
      return;
    }
    const orders = store.orders.filter((o) => o.email.toLowerCase() === email);
    res.json({ orders });
  });
  app.get("/api/store-summary", requireAdmin, (_req, res) => {
    const revenue = store.orders.filter((o) => o.status !== "cancelled").reduce((acc, o) => acc + o.total, 0);
    const lowStock = store.products.filter((p) => p.stock < 30).length;
    res.json({
      totalProducts: store.products.length,
      totalOrders: store.orders.length,
      revenue: Math.round(revenue * 100) / 100,
      lowStock,
      pendingOrders: store.orders.filter((o) => o.status === "pending").length,
      openInquiries: store.inquiries.filter((i) => i.status === "new").length,
      reviewCount: store.reviews.length,
      subscriberCount: store.newsletter.length
    });
  });
  const isProduction = process.env.NODE_ENV === "production";
  const PORT = Number(process.env.PORT || 3e3);
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vanya Earth server running at http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
