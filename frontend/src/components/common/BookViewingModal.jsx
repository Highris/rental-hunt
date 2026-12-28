import { useState } from "react";
import Modal from "./Modal.jsx";
import "./BookViewingModal.css";

function toLocalInputValue(date) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/**
 * Date and time picker for requesting a viewing.
 * Also used to pick a new date when rescheduling.
 */
export default function BookViewingModal({
  open,
  onClose,
  onConfirm,
  propertyTitle,
  initialDate,
  title = "Book a Viewing",
  confirmLabel = "Request Viewing",
}) {
  const [value, setValue] = useState(initialDate ? toLocalInputValue(initialDate) : "");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const minValue = toLocalInputValue(Date.now() + 60 * 60 * 1000); // at least an hour from now

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!value) {
      setError("Pick a date and time first.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(new Date(value).toISOString());
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form className="book-viewing" onSubmit={handleSubmit}>
        {propertyTitle && <p className="book-viewing-property">{propertyTitle}</p>}

        <label className="book-viewing-field">
          <span>Preferred date and time</span>
          <input
            type="datetime-local"
            value={value}
            min={minValue}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>

        <p className="book-viewing-note">
          The owner has to approve your request. You will see the answer on your dashboard.
        </p>

        {error && <p className="book-viewing-error">{error}</p>}

        <button type="submit" className="btn btn-primary book-viewing-submit" disabled={submitting}>
          {submitting ? "Sending…" : confirmLabel}
        </button>
      </form>
    </Modal>
  );
}