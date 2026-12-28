import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../lib/api.js";
import "./ProfileForm.css";

const MAX_AVATAR_MB = 2;

/**
 * Edit your name and profile photo. Phone and email are shown but locked,
 * since they are used to log in.
 * - onSaved(): optional, e.g. to close a modal after saving
 */
export default function ProfileForm({ onSaved }) {
  const { user, token, updateProfile } = useAuth();
  const fileRef = useRef(null);

  // New accounts start as "New User". Show an empty box instead, so people fill it in.
  const [name, setName] = useState(user?.name || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const changed = name.trim() !== (user?.name || "") || avatarUrl !== (user?.avatarUrl || null);
  const initial = (name.trim() || "?")[0].toUpperCase();

  async function handlePhotoPicked(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets you pick the same file again later
    if (!file) return;

    setError(null);
    setSuccess(null);

    if (!file.type.startsWith("image/")) {
      setError("Please pick an image file.");
      return;
    }
    if (file.size > MAX_AVATAR_MB * 1024 * 1024) {
      setError(`Photo must be ${MAX_AVATAR_MB}MB or smaller.`);
      return;
    }

    setUploading(true);
    try {
      const { urls } = await api.upload("/uploads/images", [file], token);
      setAvatarUrl(urls[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 letters).");
      return;
    }

    setSaving(true);
    try {
     await updateProfile({ name: name.trim(), avatarUrl });
      setSuccess("Profile saved.");
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="profile-avatar-row">
        <div className="profile-avatar">
          {avatarUrl ? <img src={avatarUrl} alt="Your profile photo" /> : <span>{initial}</span>}
        </div>
        <div className="profile-avatar-actions">
          <div className="profile-avatar-buttons">
            <button type="button" className="btn btn-outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? "Uploading…" : avatarUrl ? "Change Photo" : "Upload Photo"}
            </button>
            {avatarUrl && (
              <button type="button" className="profile-avatar-remove" onClick={() => setAvatarUrl(null)}>
                Remove
              </button>
            )}
          </div>
          <small>JPG, PNG or WebP, up to {MAX_AVATAR_MB}MB.</small>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={handlePhotoPicked}
        />
      </div>

      <label className="profile-form-field">
        <span>Full Name</span>
        <input
          type="text"
          value={name}
          placeholder="e.g. Amina Kones"
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className="profile-form-field">
        <span>Phone Number</span>
        <input type="tel" value={user?.phone || "Not added"} disabled />
      </label>

      <label className="profile-form-field">
        <span>Email</span>
        <input type="email" value={user?.email || "Not added"} disabled />
      </label>

      <p className="profile-form-note">Phone and email are used to log in, so they can't be changed here yet.</p>

      {error && <p className="profile-form-error">{error}</p>}
      {success && <p className="profile-form-success">{success}</p>}

      <button type="submit" className="btn btn-primary profile-form-submit" disabled={saving || uploading || !changed}>
        {saving ? "Saving…" : "Save Changes"}
      </button>
    </form>
  );
}