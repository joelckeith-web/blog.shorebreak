/**
 * Verified site configuration for Shorebreak Roofing.
 * All data sourced directly from shorebreakservices.com — do NOT fabricate.
 */
export const siteConfig = {
  name: "Shorebreak Roofing",
  legalName: "Shorebreak Roofing & Painting",
  url: "https://shorebreakservices.com",
  blogUrl:
    process.env.NEXT_PUBLIC_SITE_URL || "https://blog-shorebreak.vercel.app",
  phone: "904-624-0225",
  phoneFormatted: "(904) 624-0225",
  address: {
    street: "851010 US Hwy 17",
    city: "Yulee",
    state: "FL",
    zip: "32097",
    region: "North Florida",
    county: "Nassau County",
  },
  hours: "Mon-Thu 8AM-4PM, Fri 8AM-1PM | 24/7 Emergency",
  tagline: "Your Trusted Roofing & Painting Experts in North Florida",
  description:
    "Expert Roofing & Painting Services in North Florida — GAF Master Elite Certified, FL Licensed #CCC1331275, Woman-Owned Since 2013",

  /**
   * Entity Bridge — sameAs array for LocalBusiness schema.
   * Links the blog subdomain back to the verified business entity.
   */
  sameAs: [
    "https://shorebreakservices.com",
    "https://facebook.com/shorebreakservices/",
    "https://instagram.com/shorebreakinc",
  ],

  /** Verified service areas — focused on Nassau and Duval County */
  serviceAreas: [
    "Yulee",
    "Fernandina Beach",
    "Amelia Island",
    "Callahan",
    "Hilliard",
    "Jacksonville",
    "Jacksonville Beach",
    "Atlantic Beach",
    "Neptune Beach",
    "Baldwin",
    "Nassau County",
    "Duval County",
  ],

  /**
   * North Florida neighborhoods / hyper-local areas for geo-anchor footer links.
   * Used by the Service Area Footer component for geographic silhouette SEO.
   */
  neighborhoods: [
    { name: "Yulee", city: "Nassau County" },
    { name: "Fernandina Beach", city: "Nassau County" },
    { name: "Amelia Island", city: "Nassau County" },
    { name: "Callahan", city: "Nassau County" },
    { name: "Hilliard", city: "Nassau County" },
    { name: "Jacksonville", city: "Duval County" },
    { name: "Jacksonville Beach", city: "Duval County" },
    { name: "Atlantic Beach", city: "Duval County" },
    { name: "Neptune Beach", city: "Duval County" },
    { name: "Baldwin", city: "Duval County" },
  ],

  /**
   * Verified service pages — URLs confirmed from site navigation.
   * Use ONLY these URLs for internal linking in blog posts.
   */
  services: {
    roofing: {
      label: "Roofing",
      url: "https://shorebreakservices.com/services/roofing/",
      subpages: {
        "Residential Roofing":
          "https://shorebreakservices.com/services/roofing/residential-roofing/",
        "Commercial Roofing":
          "https://shorebreakservices.com/services/roofing/commercial-roofing/",
        "Roof Repair":
          "https://shorebreakservices.com/services/roofing/roof-repair/",
        "Metal Roofing":
          "https://shorebreakservices.com/services/roofing/metal-roofing/",
        "Shingle Roofing":
          "https://shorebreakservices.com/services/roofing/shingle-roofing/",
        "Insurance Claims":
          "https://shorebreakservices.com/services/roofing/insurance-claims/",
      },
    },
    residentialRoofing: {
      label: "Residential Roofing",
      url: "https://shorebreakservices.com/services/roofing/residential-roofing/",
      subpages: {},
    },
    commercialRoofing: {
      label: "Commercial Roofing",
      url: "https://shorebreakservices.com/services/roofing/commercial-roofing/",
      subpages: {},
    },
    roofRepair: {
      label: "Roof Repair",
      url: "https://shorebreakservices.com/services/roofing/roof-repair/",
      subpages: {},
    },
    metalRoofing: {
      label: "Metal Roofing",
      url: "https://shorebreakservices.com/services/roofing/metal-roofing/",
      subpages: {},
    },
    shingleRoofing: {
      label: "Shingle Roofing",
      url: "https://shorebreakservices.com/services/roofing/shingle-roofing/",
      subpages: {},
    },
    insuranceClaims: {
      label: "Insurance Claims",
      url: "https://shorebreakservices.com/services/roofing/insurance-claims/",
      subpages: {},
    },
    painting: {
      label: "Painting",
      url: "https://shorebreakservices.com/services/painting/",
      subpages: {
        "Interior Painting":
          "https://shorebreakservices.com/services/painting/interior-painting/",
        "Exterior Painting":
          "https://shorebreakservices.com/services/painting/exterior-painting/",
        "Commercial Painting":
          "https://shorebreakservices.com/services/painting/commercial-painting/",
        "Cabinet Painting":
          "https://shorebreakservices.com/services/painting/cabinet-painting/",
      },
    },
    interiorPainting: {
      label: "Interior Painting",
      url: "https://shorebreakservices.com/services/painting/interior-painting/",
      subpages: {},
    },
    exteriorPainting: {
      label: "Exterior Painting",
      url: "https://shorebreakservices.com/services/painting/exterior-painting/",
      subpages: {},
    },
    commercialPainting: {
      label: "Commercial Painting",
      url: "https://shorebreakservices.com/services/painting/commercial-painting/",
      subpages: {},
    },
    cabinetPainting: {
      label: "Cabinet Painting",
      url: "https://shorebreakservices.com/services/painting/cabinet-painting/",
      subpages: {},
    },
  },

  /** Key pages for internal linking */
  pages: {
    home: "https://shorebreakservices.com/",
    services: "https://shorebreakservices.com/services/",
    roofing: "https://shorebreakservices.com/services/roofing/",
    painting: "https://shorebreakservices.com/services/painting/",
    contact: "https://shorebreakservices.com/contact/",
  },

  social: {
    facebook: "https://facebook.com/shorebreakservices/",
    instagram: "https://instagram.com/shorebreakinc",
  },

  /** Credentials and certifications — verified from website */
  credentials: [
    "GAF Master Elite Certified (Top 3% of Roofers)",
    "FL License #CCC1331275",
    "BBB A+ Rated",
    "Woman-Owned Business Since 2013",
    "12+ Years Experience",
    "Premium Sherwin Williams Products",
  ],
} as const;

/** Weather-to-service mapping for Roofing & Painting content generation */
export const weatherServiceMap: Record<
  string,
  { services: string[]; priority: number }
> = {
  hurricane: {
    services: ["roofRepair", "insuranceClaims", "residentialRoofing"],
    priority: 1,
  },
  tropical_storm: {
    services: ["roofRepair", "insuranceClaims", "residentialRoofing"],
    priority: 1,
  },
  high_wind: {
    services: ["roofRepair", "metalRoofing", "insuranceClaims"],
    priority: 1,
  },
  storm: {
    services: ["roofRepair", "insuranceClaims", "commercialRoofing"],
    priority: 1,
  },
  heavy_rain: {
    services: ["roofRepair", "insuranceClaims", "commercialRoofing"],
    priority: 2,
  },
  flooding: {
    services: ["roofRepair", "insuranceClaims", "commercialRoofing"],
    priority: 2,
  },
  hail: {
    services: ["roofRepair", "insuranceClaims", "shingleRoofing"],
    priority: 1,
  },
  extreme_heat: {
    services: ["metalRoofing", "exteriorPainting", "residentialRoofing"],
    priority: 3,
  },
  mild: {
    services: [
      "exteriorPainting",
      "interiorPainting",
      "residentialRoofing",
      "commercialRoofing",
    ],
    priority: 4,
  },
};
