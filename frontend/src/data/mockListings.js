/**
 * Single source of mock listing data so the same `id` resolves correctly
 * whether you land on it from the homepage's featured grid, the search
 * results grid, or a direct `/property/:id` link.
 *
 * Replace `getListings()` / `getListingById()` with real calls to
 * `GET /api/properties` and `GET /api/properties/:id` — every component
 * downstream already just consumes plain listing objects, so swapping the
 * data source here is the only change needed.
 */
export const MOCK_LISTINGS = [
  {
    id: "elite-heights-duplex",
    title: "Elite Heights Duplex",
    price: 85000,
    deposit: 170000,
    location: "Riverside, Westlands",
    neighborhood: "Westlands",
    beds: 2,
    baths: 2,
    sqft: 1200,
    furnishing: "Semi-furnished",
    status: "verified",
    verifiedDate: "12/07/2026",
    tags: ["GYM", "POOL", "FIBER OPTIC"],
    amenities: ["High-speed WiFi", "Gym / Pool", "Secure Parking", "Backup Generator", "24/7 Security"],
    description:
      "A bright, airy duplex tucked into a quiet cul-de-sac in Riverside, five minutes' walk from Westlands' restaurants and malls. Floor-to-ceiling windows in the living room open onto a private balcony with skyline views. Both bedrooms are en-suite, and the building runs on a shared backup generator and fibre connection.",
    images: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
    ],
    latitude: -1.2634,
    longitude: 36.8047,
    owner: { name: "Grace Njeri", phone: "+254 712 345 678", avatarUrl: "" },
  },
  {
    id: "serene-kilimani-studio",
    title: "Serene Kilimani Studio",
    price: 45000,
    deposit: 90000,
    location: "Argwings Kodhek, Kilimani",
    neighborhood: "Kilimani",
    beds: 1,
    baths: 1,
    sqft: 650,
    furnishing: "Unfurnished",
    status: "verified",
    verifiedDate: "28/06/2026",
    tags: ["ELEVATOR", "CCTV", "BACKUP GEN"],
    amenities: ["Elevator", "CCTV Surveillance", "Backup Generator", "Secure Parking"],
    description:
      "A compact, well-lit studio in the heart of Kilimani, ideal for a single professional. The open-plan living/sleeping area gets full afternoon sun, and the building has 24-hour CCTV, a backup generator, and reserved parking.",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=75",
    ],
    latitude: -1.2921,
    longitude: 36.7872,
    badge: { type: "hot-deal", label: "Hot Deal" },
    owner: { name: "Kevin Otieno", phone: "+254 700 112 233", avatarUrl: "" },
  },
  {
    id: "karen-garden-manor",
    title: "Karen Garden Manor",
    price: 220000,
    deposit: 440000,
    location: "Mbagathi Ridge, Karen",
    neighborhood: "Karen",
    beds: 4,
    baths: 4,
    sqft: 4500,
    furnishing: "Fully furnished",
    status: "verified",
    verifiedDate: "03/07/2026",
    tags: ["GARDEN", "DSQ", "SECURITY"],
    amenities: ["Landscaped Garden", "DSQ", "24/7 Security", "Borehole", "Backup Generator", "Secure Parking"],
    description:
      "A gated, fully-furnished family home set on a mature quarter-acre garden plot in Karen. Four en-suite bedrooms, a separate DSQ for staff, borehole water, and round-the-clock guarded security. Ten minutes from Karen Shopping Centre.",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=75",
    ],
    latitude: -1.3572,
    longitude: 36.7108,
    badge: { type: "premium", label: "Premium Partner" },
    premium: true,
    owner: { name: "Rental Hunt Partner Homes", phone: "+254 733 998 877", avatarUrl: "" },
  },
  {
    id: "lavington-garden-flat",
    title: "Lavington Garden Flat",
    price: 68000,
    deposit: 136000,
    location: "James Gichuru Rd, Lavington",
    neighborhood: "Lavington",
    beds: 2,
    baths: 1,
    sqft: 950,
    furnishing: "Semi-furnished",
    status: "pending",
    tags: ["GARDEN", "PARKING"],
    amenities: ["Shared Garden", "Secure Parking", "Borehole"],
    description:
      "Newly listed 2-bedroom garden flat in a leafy, low-density block in Lavington. Awaiting physical verification — full contact details and booking unlock once our field team confirms the listing.",
    images: [
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185008-a33f5c1a3b73?auto=format&fit=crop&w=1200&q=75",
    ],
    latitude: -1.281,
    longitude: 36.769,
    owner: { name: "Peter Kamau", phone: "+254 722 556 789", avatarUrl: "" },
  },
];

export function getListings() {
  return MOCK_LISTINGS;
}

export function getListingById(id) {
  return MOCK_LISTINGS.find((listing) => listing.id === id) || null;
}
