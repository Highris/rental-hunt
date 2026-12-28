import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../lib/api.js";
import { useProperty } from "../hooks/useProperty.js";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import Stepper from "../components/listing/Stepper.jsx";
import GalleryUpload from "../components/listing/GalleryUpload.jsx";
import LocationMap from "../components/listing/LocationMap.jsx";
import ListingLivePreview from "../components/listing/ListingLivePreview.jsx";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";
import "./ListPropertyPage.css";
import UnitsEditor, { makeUnit } from "../components/listing/UnitsEditor.jsx";
const NEIGHBORHOODS = [
  "Westlands", "Kilimani", "Kileleshwa", "Lavington", "Karen", "Parklands",
  "Runda", "Upper Hill", "South B", "South C", "Other",
];
const PROPERTY_TYPES = ["Apartment", "Townhouse", "Studio", "Bedsitter", "Villa / Standalone"];
const FURNISHING_OPTIONS = ["Unfurnished", "Semi-furnished", "Fully furnished"];

// `label` is what gets saved and shown to tenants. `tag` is the short chip on cards.
const AMENITIES = [
  { key: "wifi", label: "High-speed WiFi", tag: "WIFI" },
  { key: "parking", label: "Secure Parking", tag: "PARKING" },
  { key: "borehole", label: "Borehole", tag: "BOREHOLE" },
  { key: "generator", label: "Backup Generator", tag: "BACKUP GEN" },
  { key: "gym", label: "Gym / Pool", tag: "GYM" },
  { key: "security", label: "24/7 Security", tag: "SECURITY" },
];

const TIPS = [
  "Bright, natural lighting in photos increases inquiries by 40%.",
  "Detailed descriptions build trust and reduce repetitive questions.",
  'Mentioning "Borehole" and "Backup Generator" is a top-requested feature in Nairobi.',
];

const MAX_PHOTOS = 12;
const MAX_PHOTO_MB = 5;
const DRAFT_KEY = "rental-hunt-listing-draft";

const EMPTY_FORM = {
  title: "",
  propertyType: "Apartment",
  neighborhood: "",
  address: "",
  latitude: null,
  longitude: null,
  amenities: Object.fromEntries(AMENITIES.map((a) => [a.key, false])),
  description: "",
};

function loadDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function listingToForm(listing) {
  return {
    title: listing.title || "",
    propertyType: listing.propertyType || "Apartment",
    neighborhood: listing.neighborhood || "",
    address: listing.location || "",
    latitude: listing.latitude ?? null,
    longitude: listing.longitude ?? null,
    amenities: Object.fromEntries(AMENITIES.map((a) => [a.key, (listing.amenities || []).includes(a.label)])),
    description: listing.description || "",
  };
}

function listingToUnits(listing) {
  return (listing.units || []).map((u) => ({
    id: u.id,
    label: u.label || "Main",
    name: u.name || "",
    beds: String(u.beds ?? ""),
    baths: String(u.baths ?? ""),
    sqft: String(u.sqft || ""),
    furnishing: u.furnishing || "Unfurnished",
    price: String(u.price ?? ""),
    deposit: String(u.deposit ?? ""),
    status: u.status || "vacant",
    note: u.note || "",
  }));
}

function buildLocation(address, neighborhood) {
  const trimmed = address.trim();
  if (!neighborhood || neighborhood === "Other") return trimmed;
  return trimmed.toLowerCase().includes(neighborhood.toLowerCase()) ? trimmed : `${trimmed}, ${neighborhood}`;
}

/**
 * Create a listing (/list-property) or edit one (/list-property?edit=<id>).
 * New listings are saved as "pending" until our team inspects them.
 */
export default function ListPropertyPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const isEdit = Boolean(editId);
  const { token } = useAuth();
  const { listing: existing, loading: loadingExisting, error: loadError } = useProperty(editId);
  
  const [units, setUnits] = useState(() => (isEdit ? [] : loadDraft()?.units || [makeUnit()]));
  const [multiUnit, setMultiUnit] = useState(() => (isEdit ? false : loadDraft()?.multiUnit || false));
  const [unitErrors, setUnitErrors] = useState({});
  const [form, setForm] = useState(() => (isEdit ? EMPTY_FORM : loadDraft()?.form || EMPTY_FORM));
  const [images, setImages] = useState(() => (isEdit ? [] : loadDraft()?.images || []));
  const [extraAmenities, setExtraAmenities] = useState([]); // amenities not in our checkbox list
  const [prefilled, setPrefilled] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fill the form once when editing an existing listing.
  useEffect(() => {
       const loaded = listingToUnits(existing);
    setUnits(loaded.length ? loaded : [makeUnit()]);
    setMultiUnit(loaded.length > 1);
    if (!isEdit || !existing || prefilled) return;
    setForm(listingToForm(existing));
    setImages((existing.images || []).map((url) => ({ id: url, url })));
    setExtraAmenities((existing.amenities || []).filter((a) => !AMENITIES.some((k) => k.label === a)));
    setPrefilled(true);
  }, [isEdit, existing, prefilled]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function toggleAmenity(key) {
    setForm((prev) => ({ ...prev, amenities: { ...prev.amenities, [key]: !prev.amenities[key] } }));
  }

  async function handleFilesAdded(fileList) {
    setFormError(null);
    const files = Array.from(fileList);

    const tooBig = files.find((f) => f.size > MAX_PHOTO_MB * 1024 * 1024);
    if (tooBig) {
      setFormError(`"${tooBig.name}" is bigger than ${MAX_PHOTO_MB}MB. Please pick a smaller photo.`);
      return;
    }
    if (images.length + files.length > MAX_PHOTOS) {
      setFormError(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }

    setUploading(true);
    try {
      const { urls } = await api.upload("/uploads/images", files, token);
      setImages((prev) => [...prev, ...urls.map((url) => ({ id: url, url }))]);
      setErrors((prev) => ({ ...prev, images: undefined }));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage(id) {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }

  function handleDetectLocation() {
    if (!navigator.geolocation) {
      setFormError("Your browser can't share its location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update("latitude", pos.coords.latitude);
        update("longitude", pos.coords.longitude);
        setNotice("Location saved. Tenants will be able to get directions to this spot.");
      },
      () => setFormError("Couldn't get your location. Allow location access, or try again at the property."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function validate() {
    const found = {};
    const unitFound = {};

    if (form.title.trim().length < 5) found.title = "Give your listing a clear title.";
    if (!form.neighborhood) found.neighborhood = "Pick a neighborhood.";
    if (!form.address.trim()) found.address = "Enter the street address.";
    if (images.length === 0) found.images = "Add at least one photo.";

        units.forEach((u, i) => {
      if (!(Number(u.price) > 0)) unitFound[i] = "Enter the monthly rent.";
      else if (multiUnit && !u.label.trim()) unitFound[i] = "Give this unit a label.";
      else if (multiUnit && !u.name.trim()) unitFound[i] = "Say what type this unit is.";
    });

    setUnitErrors(unitFound);
    if (Object.keys(unitFound).length) found.units = "Check the unit details below.";
    return found;
  }

    function buildPayload() {
    const checked = AMENITIES.filter((a) => form.amenities[a.key]);
    return {
      payload: {
        title: form.title.trim(),
        propertyType: form.propertyType,
        neighborhood: form.neighborhood,
        location: buildLocation(form.address, form.neighborhood),
        latitude: form.latitude,
        longitude: form.longitude,
        amenities: [...checked.map((a) => a.label), ...extraAmenities],
        images: images.map((img) => img.url),
        description: form.description.trim(),
        units: units.map((u) => ({
          id: u.id,
          label: multiUnit ? u.label : "Main",
          name: multiUnit ? u.name : form.propertyType,
          beds: u.beds,
          baths: u.baths,
          sqft: u.sqft,
          furnishing: u.furnishing,
          price: u.price,
          deposit: u.deposit,
          status: multiUnit ? u.status : "vacant",
          note: u.note,
        })),
      },
      tags: checked.map((a) => a.tag),
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError("Please fix the fields marked in red.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    const { payload, tags } = buildPayload();
    try {
      if (isEdit) {
          const { property } = await api.patch(`/properties/${editId}`, payload, token);
          let flash = "Your listing was updated.";
          if (existing.status === "rejected") {
            flash = "Saved and sent back to our team for another inspection.";
          } else if (existing.status === "verified" && property.status === "pending") {
            flash = "Saved. Because you changed photos or location, our team will check this home again before it goes live.";
          }
          navigate("/dashboard/owner", { state: { flash } });
        }
       else {
        await api.post("/properties", { ...payload, tags }, token);
        window.localStorage.removeItem(DRAFT_KEY);
        navigate("/dashboard/owner", {
          state: { flash: "Listing submitted! Our team will inspect it before it goes live." },
        });
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

   function handleSaveDraft() {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ form, images, units, multiUnit }));
    setNotice("Draft saved on this device. You can come back and finish later.");
  }

  // Progress for the stepper, based on what's filled in.
  const basicDone = form.title.trim() && cheapest;
  const photosDone = images.length > 0;
  const locationDone = form.neighborhood && form.address.trim();
  const currentStep = !basicDone ? 1 : !photosDone ? 2 : !locationDone ? 3 : 4;

      const cheapest = units.reduce(
    (best, u) =>
      Number(u.price) > 0 && u.status !== "occupied" && (!best || Number(u.price) < Number(best.price)) ? u : best,
    null
  );

  const previewListing = {
    title: form.title,
    price: cheapest?.price || "",
    area: form.address ? buildLocation(form.address, form.neighborhood) : form.neighborhood || "Nairobi",
    beds: cheapest?.beds,
    baths: cheapest?.baths,
    sqft: cheapest?.sqft,
    image: images[0]?.url,
  };
  const previewStatus = isEdit && existing?.status !== "pending" ? "live" : "pending";

  if (isEdit && loadingExisting) {
    return (
      <div className="list-property-page">
        <AppHeader activeLink="none" />
        <LoadingSpinner label="Loading your listing…" />
        <MarketplaceFooter />
      </div>
    );
  }

  if (isEdit && (loadError || !existing)) {
    return (
      <div className="list-property-page">
        <AppHeader activeLink="none" />
        <div className="container list-property-inner">
          <p className="form-banner form-banner-error">Couldn't load this listing{loadError ? `: ${loadError}` : "."}</p>
          <button className="btn btn-primary" onClick={() => navigate("/dashboard/owner")}>
            Back to Dashboard
          </button>
        </div>
        <MarketplaceFooter />
      </div>
    );
  }

  return (
    <div className="list-property-page">
      <AppHeader activeLink="none" />

      <div className="container list-property-inner">
        <header className="list-property-head">
          <h1>{isEdit ? "Edit Your Listing" : "Create Your Listing"}</h1>
          <p>
            {isEdit
              ? "Update the details tenants see for this home."
              : "Join Kenya's most secure rental platform and find your perfect tenant today."}
          </p>
        </header>

        <Stepper currentStep={currentStep} />

        {formError && <p className="form-banner form-banner-error">{formError}</p>}
        {notice && <p className="form-banner form-banner-notice">{notice}</p>},

        {isEdit && existing?.status === "rejected" && existing.rejectionReason && (
          <p className="form-banner form-banner-error">
            Our team didn't approve this listing: {existing.rejectionReason} Fix it below and save to send it back for
            inspection.
          </p>
        )}
        {isEdit && existing?.status === "verified" && (
          <p className="form-banner form-banner-notice">
            Changing photos or location will send this home back for a fresh inspection. Price and description changes won't.
          </p>
        )}

        <div className="list-property-layout">
          <form className="list-property-form" onSubmit={handleSubmit} noValidate>
                        <section className="form-card">
              <h2>
                <HomeIcon /> General Information
              </h2>

              <label className={`form-field ${errors.title ? "has-error" : ""}`}>
                <span>Property Title</span>
                <input
                  type="text"
                  placeholder="e.g. Modern 3 Bedroom Apartment in Kilimani"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                />
                <FieldError message={errors.title} />
              </label>

              <label className="form-field">
                <span>Property Type</span>
                <select value={form.propertyType} onChange={(e) => update("propertyType", e.target.value)}>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </section>

            <section className={`form-card ${errors.units ? "has-error" : ""}`}>
              <h2>
                <ChecklistIcon /> Units &amp; Pricing
              </h2>

              <div className="unit-mode" role="radiogroup" aria-label="Type of listing">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!multiUnit}
                  className={!multiUnit ? "is-active" : ""}
                  onClick={() => {
                    setMultiUnit(false);
                    setUnits((prev) => prev.slice(0, 1));
                  }}
                >
                  <strong>One home</strong>
                  <span>A single house, flat or studio</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={multiUnit}
                  className={multiUnit ? "is-active" : ""}
                  onClick={() => setMultiUnit(true)}
                >
                  <strong>Several units</strong>
                  <span>A block with different sizes and prices</span>
                </button>
              </div>

              {multiUnit && (
                <p className="form-hint unit-mode-hint">
                  Add a row for each size you rent out. Tenants see the cheapest free one first.
                </p>
              )}

              <UnitsEditor units={units} onChange={setUnits} multiUnit={multiUnit} errors={unitErrors} />
              <FieldError message={errors.units} />
            </section>

            <section className={`form-card ${errors.images ? "has-error" : ""}`}>
              <h2>
                <CameraIcon /> Property Gallery
              </h2>
              <GalleryUpload
                images={images}
                onFilesAdded={handleFilesAdded}
                onRemove={handleRemoveImage}
                maxSizeMb={MAX_PHOTO_MB}
                maxPhotos={MAX_PHOTOS}
              />
              {uploading && <p className="form-uploading">Uploading photos…</p>}
              <FieldError message={errors.images} />
            </section>

            <section className="form-card">
              <h2>
                <MapPinIcon /> Exact Location
              </h2>

              <label className={`form-field ${errors.neighborhood ? "has-error" : ""}`}>
                <span>Neighborhood</span>
                <select value={form.neighborhood} onChange={(e) => update("neighborhood", e.target.value)}>
                  <option value="">Choose a neighborhood…</option>
                  {NEIGHBORHOODS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <FieldError message={errors.neighborhood} />
              </label>

              <LocationMap
                address={form.address}
                onAddressChange={(v) => update("address", v)}
                onDetectLocation={handleDetectLocation}
                latitude={form.latitude ?? undefined}
                longitude={form.longitude ?? undefined}
              />
              <FieldError message={errors.address} />
              <p className="form-hint">Tip: press "Detect Current" while standing at the property, so tenants get exact directions.</p>
            </section>

            <section className="form-card">
              <h2>
                <ChecklistIcon /> Amenities &amp; Features
              </h2>
              <div className="amenities-grid">
                {AMENITIES.map((item) => (
                  <label key={item.key} className="amenity-check">
                    <input type="checkbox" checked={form.amenities[item.key]} onChange={() => toggleAmenity(item.key)} />
                    <span className="amenity-box" aria-hidden="true">
                      <CheckIcon />
                    </span>
                    {item.label}
                  </label>
                ))}
              </div>
              {extraAmenities.length > 0 && (
                <p className="form-hint">Also listed: {extraAmenities.join(", ")}</p>
              )}
            </section>

            <section className="form-card">
              <h2>
                <DocIcon /> Detailed Description
              </h2>
              <div className="description-editor">
                <textarea
                  rows={6}
                  placeholder="Describe the lifestyle, the neighborhood, and unique features…"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                />
              </div>
            </section>

            <div className="form-actions">
              {isEdit ? (
                <button type="button" className="form-save-draft" onClick={() => navigate("/dashboard/owner")}>
                  Cancel
                </button>
              ) : (
                <button type="button" className="form-save-draft" onClick={handleSaveDraft}>
                  Save Draft
                </button>
              )}
              <button type="submit" className="btn btn-primary form-submit" disabled={submitting || uploading}>
                {submitting ? "Saving…" : isEdit ? "Save Changes" : "Submit for Verification"}
              </button>
            </div>
          </form>

          <aside className="list-property-sidebar">
            <ListingLivePreview listing={previewListing} status={previewStatus} />

            <div className="tips-card">
              <h3>
                <BulbIcon /> Listing Tips
              </h3>
              <ul>
                {TIPS.map((tip) => (
                  <li key={tip}>
                    <CheckIcon /> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <MarketplaceFooter />
    </div>
  );
}

function FieldError({ message }) {
  return message ? <small className="form-field-error">{message}</small> : null;
}

function HomeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M4 11l8-7 8 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 001 1h10a1 1 0 001-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CameraIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 7l1.5-3h5L16 7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="13.5" r="3.3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function ChecklistIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M4 6h2M4 12h2M4 18h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function DocIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function BulbIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M9 18h6M10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 3a6 6 0 00-3.5 10.9c.5.4.9 1 .9 1.6v.5h5.2v-.5c0-.6.4-1.2.9-1.6A6 6 0 0012 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}