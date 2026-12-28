/**
 * Single source of truth for Williams Carpet Cleaning facts, pricing, and
 * policies shown across the site, booking flow, and emails.
 */

export const business = {
  name: "Williams Carpet Cleaning",
  legalName: "Williams Carpet Cleaning",
  phone: {
    raw: "5127391534",
    display: "(512) 739-1534",
    tel: "+15127391534",
  },
  email: "williamscarpetcleaningatx@gmail.com",
  hours: {
    /** Human-readable summary used on the site and in emails. */
    summary: "Every day · 7:00 AM – 12:00 AM (midnight)",
    short: "7 AM – midnight, every day",
    timezone: "America/Chicago",
    timezoneLabel: "Central Time",
  },
  serviceArea: {
    city: "Austin",
    state: "TX",
    baseZip: "78723",
    baseLat: 30.304238,
    baseLng: -97.68575,
    radiusMiles: 15,
    /**
     * 2023 Census ZCTA centroids within 15 miles of the 78723 centroid.
     * Covers Austin and nearby communities (Pflugerville, Manor, Del Valle,
     * parts of Round Rock, Lakeway, Bee Cave, and Four Points).
     */
    zips: [
      "78617",
      "78653",
      "78660",
      "78664",
      "78701",
      "78702",
      "78703",
      "78704",
      "78705",
      "78712",
      "78717",
      "78719",
      "78721",
      "78722",
      "78723",
      "78724",
      "78725",
      "78726",
      "78727",
      "78728",
      "78729",
      "78730",
      "78731",
      "78732",
      "78733",
      "78735",
      "78741",
      "78742",
      "78744",
      "78745",
      "78746",
      "78747",
      "78748",
      "78749",
      "78750",
      "78751",
      "78752",
      "78753",
      "78754",
      "78756",
      "78757",
      "78758",
      "78759",
    ],
  },
  paymentTerms:
    "Payment is due after service. We'll confirm accepted payment methods when we confirm your booking.",
  booking: {
    minRooms: 3,
    maxRooms: 12,
    wholeHomeRooms: 6,
    maxAdvanceDays: 60,
    minLeadMinutes: 60,
    maxRequestsPerEmailPerDay: 8,
  },
} as const;

export type ServiceId = "standard" | "deep" | "whole_home";
export type AddonId = "pet_odor" | "stain" | "stairs" | "hallway" | "walkin_closet";

export type ServiceDef = {
  id: ServiceId;
  name: string;
  tag: string;
  unit: string;
  priceCents: number;
  priceLabel: string;
  note: string;
  description: string;
  pricing: "per_room" | "flat";
  minRooms: number;
  maxRooms: number;
  includesRooms: number;
};

export const services: readonly ServiceDef[] = [
  {
    id: "standard",
    name: "Standard Room Cleaning",
    tag: "Everyday clean",
    unit: "per room",
    priceCents: 5500,
    priceLabel: "$55",
    note: "3-room minimum · $165 total",
    description:
      "An everyday clean for carpeted rooms up to 200 sq ft. Three-room minimum applies to room-based packages.",
    pricing: "per_room",
    minRooms: business.booking.minRooms,
    maxRooms: business.booking.maxRooms,
    includesRooms: 0,
  },
  {
    id: "deep",
    name: "Deep-Soil Cleaning",
    tag: "High-traffic areas",
    unit: "per room",
    priceCents: 7500,
    priceLabel: "$75",
    note: "3-room minimum · $225 total",
    description:
      "A deeper clean built for heavily soiled, high-traffic carpet. Three-room minimum applies to room-based packages.",
    pricing: "per_room",
    minRooms: business.booking.minRooms,
    maxRooms: business.booking.maxRooms,
    includesRooms: 0,
  },
  {
    id: "whole_home",
    name: "Whole-Home Package",
    tag: "Up to 6 rooms",
    unit: "flat rate",
    priceCents: 32500,
    priceLabel: "$325",
    note: "One package, one flat price",
    description:
      "Refresh up to six rooms across your home for one flat rate — our simplest way to clean the whole house.",
    pricing: "flat",
    minRooms: 0,
    maxRooms: business.booking.wholeHomeRooms,
    includesRooms: business.booking.wholeHomeRooms,
  },
] as const;

export type AddonDef = {
  id: AddonId;
  name: string;
  priceCents: number;
  priceLabel: string;
  unit: string;
  maxQty: number;
};

export const addons: readonly AddonDef[] = [
  {
    id: "pet_odor",
    name: "Pet urine / odor treatment",
    priceCents: 3500,
    priceLabel: "$35",
    unit: "per room",
    maxQty: 10,
  },
  {
    id: "stain",
    name: "Spot / stain treatment",
    priceCents: 2500,
    priceLabel: "$25",
    unit: "per area",
    maxQty: 20,
  },
  {
    id: "stairs",
    name: "Stair cleaning",
    priceCents: 4500,
    priceLabel: "$45",
    unit: "per flight",
    maxQty: 6,
  },
  {
    id: "hallway",
    name: "Hallway",
    priceCents: 3000,
    priceLabel: "$30",
    unit: "",
    maxQty: 6,
  },
  {
    id: "walkin_closet",
    name: "Walk-in closet",
    priceCents: 2000,
    priceLabel: "$20",
    unit: "",
    maxQty: 6,
  },
] as const;

export function getService(id: string): ServiceDef | undefined {
  return services.find((service) => service.id === id);
}

export function getAddon(id: string): AddonDef | undefined {
  return addons.find((addon) => addon.id === id);
}
