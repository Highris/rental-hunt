# Rental Hunt

A React + Vite implementation of Rental Hunt: a verified, scam-free rental
marketplace for Nairobi. Tenant search & booking, an owner listing flow,
role-based dashboards, and phone/OTP auth — all wired for a backend that
doesn't exist yet.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # serve the production build locally
```

## Route map

| Route | Page | Notes |
|---|---|---|
| `/` | Home / landing | |
| `/search` | Search & browse | filters, grid/map toggle, pagination |
| `/property/:id` | Listing details | gallery, specs, map + directions, contact/message |
| `/how-it-works` | How It Works | tenant steps + owner pitch |
| `/about` | About | |
| `/login` | Sign in / sign up | role picker → phone or email → OTP |
| `/verify-otp` | OTP verification | completes the flow started at `/login` |
| `/list-property` | Create listing | protected, owners only |
| `/dashboard/owner` | Owner dashboard | protected, owners only |
| `/dashboard/tenant` | Tenant dashboard | protected, tenants only |
| `/privacy`, `/terms`, `/help`, `/forgot-password` | Placeholder | linked from the UI, not yet designed |
| `*` | Not found | |

`/list-property` and `/dashboard/*` are wrapped in `<ProtectedRoute>`
(`src/components/common/ProtectedRoute.jsx`): signed-out visitors are sent
to `/login`, and a signed-in user hitting the other role's route is bounced
to their own dashboard.

## Structure

```
src/
  components/
    auth/          AuthLayout (shared shell for the OTP step)
    common/         ProtectedRoute, Modal, ChatBox, StatusBadge,
                     MapDirections, EmptyState, LoadingSpinner
    dashboard/      DashboardShell/Tabs, OwnerSidebar, StatCard, ListingRow
    listing/        Stepper, GalleryUpload, LocationMap, ListingLivePreview
    search/         AppHeader, FilterSidebar, PropertyCard, Pagination,
                     MarketplaceFooter
    Navbar, Hero, Promise, FeaturedHomes, HowItWorks, TrustSection,
    CTASection, Footer, Logo   — landing-page sections
  context/
    AuthContext.jsx   mock auth state (see below)
  data/
    mockListings.js       shared listing dataset (search, featured, details)
    mockDashboardData.js  owner/tenant dashboard placeholder data
  pages/            one file per route, matching the table above
  App.jsx           router + AuthProvider
```

Every component ships with its own CSS file, scoped by component-specific
class prefixes so nothing collides.

## Auth (mock, ready to swap)

`src/context/AuthContext.jsx` implements a phone/email + OTP flow entirely
in memory (persisted to `localStorage` just so a refresh doesn't log you
out mid-demo). To wire up a real backend:

1. `requestAccess({ identifier, method, role })` → `POST /api/auth/request-otp`.
   Have the backend send a real SMS/email OTP and return a verification id;
   store that id in `pendingVerification` instead of the raw identifier.
2. `verifyOtp(code)` → `POST /api/auth/verify-otp { verificationId, code }`.
   Store the returned JWT (not the whole user object) and attach it to an
   axios instance's `Authorization` header for every subsequent call.
3. `logout()` → clear the token and any client-side query cache.

Every consumer downstream only calls `useAuth()` and reads
`{ user, isAuthenticated, role, login/register/requestAccess, verifyOtp, logout }`,
so the swap is contained to this one file.

## Backend integration points, by page

| Page | Hook up |
|---|---|
| `Hero` (home) | `onSearch(filters)` → `GET /api/properties?...` or route to `/search` |
| `SearchRentalsPage` | `FilterSidebar` → `GET /api/properties?filters`; `PropertyCard.onViewDetails` → `/property/:id` |
| `PropertyDetailsPage` | `getListingById(id)` → `GET /api/properties/:id`; `onToggleFavorite` → `POST/DELETE /api/favorites`; `ChatBox.onSend` → `POST /api/messages`; `onBookViewing` → `POST /api/bookings` |
| `ListPropertyPage` | `onSaveDraft`/`onSubmit` → `POST /api/properties` (FormData for images); `uploadImage(file)` → your storage provider, return a hosted URL |
| `OwnerDashboardPage` | `listings/activity/earnings` → `GET /api/owner/listings`, `/activity`, `/earnings`; `onEditListing`/`onDeleteListing`/`onMarkRented` → `PATCH`/`DELETE /api/properties/:id`; `onWithdraw` → `POST /api/payments/withdraw` |
| `TenantDashboardPage` | `bookings`/`payment`/`messages`/`savedListings` → `GET /api/bookings`, `/payments/upcoming`, `/messages`, `/favorites`; `onPayRent`/`onPayDeposit` → `POST /api/payments/initiate` (M-Pesa STK push) |

`src/data/mockListings.js` and `mockDashboardData.js` are the single source
of placeholder data — swap the exported functions/constants for real API
calls and every page that imports them keeps working unchanged.

## Notes on assets

- The hero background photo (landing page + `/login`) is the Nairobi
  apartment-tower image supplied for this build, compressed to JPEG.
- The logo is an **original mark** (a roofline folding into a checkmark),
  reused as the "verified" badge icon across listing cards, the trust
  section, and the auth screens. The stock logo mockup shared early on was
  a watermarked Design.com proof, which isn't a licensed asset — swap
  `src/components/Logo.jsx` out once you own a real one.
- The map on `/property/:id` and inside `/list-property` is an abstract
  placeholder (`MapDirections` / `LocationMap`) with a working "Get
  Directions" deep link to Google Maps (no API key needed). Swap in a real
  Google Maps / Mapbox embed when ready — both components isolate that to
  one file each.
- Listing photos are placeholder Unsplash URLs — swap for real listing
  images from your backend.
