/**
 * Placeholder data for both dashboards. Replace each export with the real
 * endpoint noted above it — every dashboard component already just
 * consumes plain objects/arrays, so nothing downstream needs to change
 * shape-wise as long as these fields stay the same.
 */

// GET /api/owner/listings
export const OWNER_LISTINGS = [
  {
    id: "kilimani-executive-suite",
    title: "Kilimani Executive Suite",
    location: "Nairobi, Kenya",
    price: 85000,
    status: "verified",
    verifiedDate: "18/07/2026",
    inquiries: 5,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=70",
  },
  {
    id: "lavington-green-duplex",
    title: "Lavington Green Duplex",
    location: "Nairobi, Kenya",
    price: 120000,
    status: "pending",
    inquiries: 0,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=70",
  },
  {
    id: "garden-estate-cottage",
    title: "Garden Estate Cottage",
    location: "Nairobi, Kenya",
    price: 45000,
    status: "rented",
    inquiries: 0,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=200&q=70",
  },
];

// GET /api/owner/activity
export const OWNER_ACTIVITY = [
  {
    id: "a1",
    kind: "inquiry",
    actor: "John Doe",
    action: "sent an inquiry for",
    target: "Kilimani Suite",
    quote: "Is the Borehole water available 24/7?",
    time: "2 hours ago",
    actionable: true,
  },
  {
    id: "a2",
    kind: "verified",
    action: "Your listing",
    target: "Westlands Plaza",
    suffix: "has been Verified",
    time: "Yesterday",
  },
  {
    id: "a3",
    kind: "payment",
    action: "Rent payment of KES 45,000 received for",
    target: "Garden Estate",
    time: "2 days ago",
  },
];

// GET /api/owner/earnings
export const OWNER_EARNINGS = {
  balance: 245300,
  scheduledPayout: "Oct 28, 2026",
  platformFeePct: 3,
  platformFee: 7359,
};

// GET /api/bookings (tenant)
export const TENANT_BOOKINGS = [
  {
    id: "b1",
    title: "Skyline Terrace Loft",
    location: "Kilimani, Nairobi",
    status: "pending",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=70",
    viewingDate: "Oct 24, 2:00 PM",
  },
  {
    id: "b2",
    title: "The Garden Studio",
    location: "Karen Estate",
    status: "approved",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=200&q=70",
    awaitingPayment: true,
  },
];

// GET /api/payments (tenant)
/*export const TENANT_PAYMENT = {
  amount: 42500,
  label: "Rent for November",
  dueInDays: 8,
  progressPct: 70,
};*/
// GET /api/payments/upcoming (tenant) — itemized bill for the tenant's active rental.
// Line items vary per property (whatever that listing bills separately),
// so this array is what you'd tailor per rental once this is real data.
export const TENANT_BILLING = {
  propertyTitle: "The Garden Studio, Karen",
  dueInDays: 8,
  progressPct: 70,
  lineItems: [
    { key: "rent", label: "Rent", amount: 35000 },
    { key: "wifi", label: "WiFi", amount: 3000 },
    { key: "water", label: "Water", amount: 1500 },
    { key: "garbage", label: "Garbage Collection", amount: 500 },
    { key: "security", label: "Security", amount: 2500 },
  ],
};

// GET /api/messages (tenant)
export const TENANT_MESSAGES = [
  {
    id: "m1",
    name: "Agent David M.",
    time: "10:45 AM",
    preview: "The lease agreement is ready for your di…",
    avatarUrl: "",
  },
  {
    id: "m2",
    name: "Sarah J. (Landlord)",
    time: "Yesterday",
    preview: "Can we confirm the move-in date for nex…",
    avatarUrl: "",
  },
];
