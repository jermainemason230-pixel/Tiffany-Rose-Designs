import { SERVICE_CATEGORIES, type ServiceCategory } from "./types";

// Static seed data for services — also used to populate Supabase
export const SERVICES = [
  // --- Haircuts ---
  {
    category: "haircuts",
    name: "Women's Haircut",
    description:
      "A completely customized haircut tailored to your face shape, hair texture, and lifestyle. This premium experience includes a relaxing shampoo and a professional blowout to leave you feeling polished and beautiful.",
    duration_min: 60,
    price_base: 65,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "haircuts",
    name: "Men's Grooming Cut",
    description: "A tailored haircut featuring a refreshing shampoo and condition.",
    duration_min: 45,
    price_base: 50,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  // --- Add-on ---
  {
    category: "haircuts",
    name: "Customized Scalp & Deep Conditioning Treatment",
    description:
      "Elevate any hair service with a luxurious dose of self-care. We target your specific hair needs — whether it's balancing a dry scalp, repairing damage, or locking in intense moisture — leaving your strands silky, strong, and incredibly healthy.",
    duration_min: 15,
    price_base: 20,
    price_is_starting: false,
    deposit_pct: 0,
    is_addon: true,
  },
  // --- Color ---
  {
    category: "color",
    name: "Root Touch-Up",
    description:
      "Keep your color looking seamless. This service perfectly targets up to an inch of new growth to flawlessly blend away grays or maintain your solid base shade.",
    duration_min: 120,
    price_base: 95,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "color",
    name: "Full Color Application",
    description:
      "A rich, vibrant, single-process color applied from roots to ends. Perfect for deepening your shade, changing tones, or adding an all-over glossy radiance to your hair.",
    duration_min: 120,
    price_base: 135,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "color",
    name: "Gloss & Toning Treatment",
    description:
      "The ultimate refresh for dull hair. This service neutralizes unwanted brassy tones, enhances your current color dimension, and seals the hair cuticle with an incredible, high-gloss glass shine.",
    duration_min: 120,
    price_base: 65,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "color",
    name: "Partial Highlight",
    description:
      "Add beautiful dimension, brightness, and movement exactly where the light naturally hits. Focusing primarily on the crown and framing the face to elevate your look.",
    duration_min: 150,
    price_base: 145,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "color",
    name: "Full Highlight",
    description:
      "A comprehensive, head-turning transformation. This all-over blonding or multi-dimensional foiling service provides maximum brightness and contrast throughout your entire mane.",
    duration_min: 210,
    price_base: 200,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "color",
    name: "Balayage / Ombré Hand Painting",
    description:
      "The ultimate low-maintenance luxury. Using a combination of freehand, artistic painting technique and foiling, this service creates soft, sun-kissed dimension with a seamless, lived-in root grow-out, or a dramatic, beautifully melted ombré transition.",
    duration_min: 240,
    price_base: 300,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  // --- Styling ---
  {
    category: "styling",
    name: "Classic Formal Updo",
    description:
      "An expertly crafted formal look designed for weddings, galas, prom, or any special event. From elegant, smooth chignons to romantic, textured low buns, this style is tailored to stay perfectly secure all night long.",
    duration_min: 60,
    price_base: 100,
    price_is_starting: true,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "styling",
    name: "Luxury Custom Updo (with extension placement)",
    description:
      "Achieve ultimate volume, length, and drama. This service includes the precise placement and custom styling of your personal clip-in or alternative hair extensions to create a breathtaking, full-bodied masterpiece. Extensions are not included and must be provided by the client.",
    duration_min: 90,
    price_base: 135,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "styling",
    name: "Natural Hair 2 Braids",
    description:
      "Clean, classic, and beautifully secure. Two classic Dutch or French braids sculpted flawlessly on your natural hair — perfect for a low-maintenance, chic weekly look.",
    duration_min: 45,
    price_base: 50,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "styling",
    name: "Pop Smoke Braids",
    description:
      "A protective, stitch-braided look featuring a signature center part with symmetry — a striking balance of edge and clean lines.",
    duration_min: 120,
    price_base: 80,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "styling",
    name: "4–6 Cornrows",
    description:
      "Precision-parted, sharp straight-back cornrows designed to maximize style and hair protection.",
    duration_min: 60,
    price_base: 90,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  // --- Waxing ---
  {
    category: "waxing",
    name: "Signature Brow Sculpting",
    description:
      "Frame your face perfectly. This service features precise, gentle waxing and careful trimming to clean up, shape, and define your brows to complement your natural features.",
    duration_min: 15,
    price_base: 20,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "waxing",
    name: "Smooth Lip Wax",
    description:
      "An ultra-quick, gentle waxing service designed to flawlessly remove unwanted hair from the upper lip area, leaving your skin perfectly smooth and makeup-ready.",
    duration_min: 5,
    price_base: 10,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "waxing",
    name: "The Facial Waxing Duo",
    description:
      "Combine both signature brow sculpting and the smooth lip wax in a single, streamlined appointment to keep your facial framing crisp, clean, and effortlessly polished.",
    duration_min: 20,
    price_base: 30,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  // --- Makeup ---
  {
    category: "makeup",
    name: "Signature Makeup Service",
    description:
      "A flawless, camera-ready look designed to enhance your natural features and leave you feeling absolutely breathtaking. Utilizing 13 years of pro artistry, this custom service includes full complexion prep, beautiful eyeshadow design, and optional premium false lash application.",
    duration_min: 120,
    price_base: 150,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
  {
    category: "makeup",
    name: "The Full Glam Photo Package",
    description:
      "The ultimate luxury experience. Step into the studio for a full, premium makeup application tailored to perfection. Once you look and feel your absolute best, you'll transition into a private, 30-minute studio photography session right here at Tiffany Rose Designs to capture your stunning, high-end glow.",
    duration_min: 150,
    price_base: 250,
    price_is_starting: false,
    deposit_pct: 10,
    is_addon: false,
  },
] as const;

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  haircuts: "Haircuts",
  color: "Master Color Services",
  styling: "Special Occasion Formal Hair",
  waxing: "Precision Facial Waxing",
  makeup: "Professional Makeup & Photo Packages",
};

export const CATEGORY_ORDER: ServiceCategory[] = [...SERVICE_CATEGORIES];
