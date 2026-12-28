import { useRef, useState } from "react";
import "./GalleryUpload.css";

/**
 * Drag-and-drop photo uploader with thumbnail previews.
 *
 * Props (backend hooks):
 * - images: [{ id, url }] — already-added photos (e.g. previously uploaded
 *   URLs when editing a draft).
 * - onFilesAdded(fileList): called with the raw File[] the user picked or
 *   dropped. Upload each to your storage (S3, Cloudinary, Supabase Storage)
 *   and push the resulting URL into `images`.
 * - onRemove(id): called when a thumbnail's remove button is clicked.
 * - maxSizeMb / maxPhotos: shown in the helper copy only — enforce for real
 *   in onFilesAdded before uploading.
 */
export default function GalleryUpload({
  images = [],
  onFilesAdded = () => {},
  onRemove = () => {},
  maxSizeMb = 5,
  maxPhotos = 12,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) onFilesAdded(e.dataTransfer.files);
  }

  return (
    <div className="gallery-upload">
      <div
        className={`gallery-dropzone ${dragActive ? "is-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <UploadIcon />
        <p>Drag and drop photos here</p>
        <span>
          Upload 8-{maxPhotos} high-quality photos. Max size {maxSizeMb}MB per image.
        </span>
        <button type="button" className="btn btn-primary" onClick={() => inputRef.current?.click()}>
          Browse Files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => e.target.files?.length && onFilesAdded(e.target.files)}
        />
      </div>

      <div className="gallery-thumbs">
        {images.map((img) => (
          <div key={img.id} className="gallery-thumb">
            <img src={img.url} alt="" />
            <button
              type="button"
              className="gallery-thumb-remove"
              aria-label="Remove photo"
              onClick={() => onRemove(img.id)}
            >
              <CloseIcon />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="gallery-thumb-add"
          aria-label="Add another photo"
          onClick={() => inputRef.current?.click()}
        >
          <PlusIcon />
        </button>
      </div>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path d="M12 15V4M7 8l5-5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
