import { useState } from "react";
import "./UnitsEditor.css";

const FURNISHING = ["Unfurnished", "Semi-furnished", "Fully furnished"];
const STATUSES = [
  { value: "vacant", label: "Free" },
  { value: "reserved", label: "Reserved" },
  { value: "occupied", label: "Taken" },
];

export function makeUnit(label = "Main", name = "") {
  return {
    label,
    name,
    beds: "1",
    baths: "1",
    sqft: "",
    furnishing: "Unfurnished",
    price: "",
    deposit: "",
    status: "vacant",
    note: "",
  };
}

/** Makes labels A1, A2, A3… */
function generateLabels(count) {
  return Array.from({ length: count }, (_, i) => `A${i + 1}`);
}

export default function UnitsEditor({ units, onChange, multiUnit, errors = {} }) {
  const [howMany, setHowMany] = useState("6");

  function update(index, field, value) {
    onChange(units.map((u, i) => (i === index ? { ...u, [field]: value } : u)));
  }

  function addUnit() {
    const next = `A${units.length + 1}`;
    const taken = new Set(units.map((u) => u.label));
    let label = next;
    let n = units.length + 1;
    while (taken.has(label)) label = `A${++n}`;
    onChange([...units, makeUnit(label, units[0]?.name || "")]);
  }

  function removeUnit(index) {
    onChange(units.filter((_, i) => i !== index));
  }

  function generate() {
    const count = Math.max(1, Math.min(60, Number(howMany) || 1));
    const template = units[0] || makeUnit();
    onChange(
      generateLabels(count).map((label) => ({ ...template, id: undefined, label }))
    );
  }

  /** Copies the first unit's details onto all the others, keeping labels. */
  function copyToAll() {
    const [first, ...rest] = units;
    if (!first) return;
    onChange([
      first,
      ...rest.map((u) => ({
        ...u,
        name: first.name,
        beds: first.beds,
        baths: first.baths,
        sqft: first.sqft,
        furnishing: first.furnishing,
        price: first.price,
        deposit: first.deposit,
      })),
    ]);
  }

  return (
    <div className="units-editor">
      {multiUnit && (
        <div className="units-bulk">
          <label className="form-field units-bulk-count">
            <span>How many units in total?</span>
            <input type="number" min="1" max="60" value={howMany} onChange={(e) => setHowMany(e.target.value)} />
          </label>
          <button type="button" className="btn btn-outline" onClick={generate}>
            Create {Math.max(1, Math.min(60, Number(howMany) || 1))} units
          </button>
          {units.length > 1 && (
            <button type="button" className="units-copy" onClick={copyToAll}>
              Copy first unit's details to all
            </button>
          )}
        </div>
      )}

      {multiUnit && units.length > 0 && (
        <p className="form-hint">
          Fill in the first one, press "Copy to all", then change only the units that differ.
        </p>
      )}

      {units.map((unit, i) => (
        <div className={`unit-row ${errors[i] ? "has-error" : ""}`} key={unit.id || i}>
          {multiUnit && (
            <div className="unit-row-head">
              <label className="unit-label-field">
                <span>Unit</span>
                <input
                  type="text"
                  maxLength={12}
                  value={unit.label}
                  onChange={(e) => update(i, "label", e.target.value)}
                />
              </label>
              <select
                className={`unit-status unit-status-${unit.status}`}
                value={unit.status}
                onChange={(e) => update(i, "status", e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              {units.length > 1 && (
                <button type="button" className="unit-row-remove" onClick={() => removeUnit(i)}>
                  Remove
                </button>
              )}
            </div>
          )}

          {multiUnit && (
            <label className="form-field">
              <span>What type is it?</span>
              <input
                type="text"
                placeholder="e.g. 2 Bedroom, Bedsitter"
                value={unit.name}
                onChange={(e) => update(i, "name", e.target.value)}
              />
            </label>
          )}

          <div className="form-row">
            <label className="form-field">
              <span>Monthly Rent (KES)</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 85000"
                value={unit.price}
                onChange={(e) => update(i, "price", e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>Deposit (KES)</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 170000"
                value={unit.deposit}
                onChange={(e) => update(i, "deposit", e.target.value)}
              />
            </label>
          </div>

          <div className="form-row form-row-3">
            <label className="form-field">
              <span>Bedrooms</span>
              <input type="number" min="0" value={unit.beds} onChange={(e) => update(i, "beds", e.target.value)} />
            </label>
            <label className="form-field">
              <span>Bathrooms</span>
              <input type="number" min="0" value={unit.baths} onChange={(e) => update(i, "baths", e.target.value)} />
            </label>
            <label className="form-field">
              <span>Size (sqft)</span>
              <input type="number" min="0" placeholder="Optional" value={unit.sqft} onChange={(e) => update(i, "sqft", e.target.value)} />
            </label>
          </div>

          <label className="form-field">
            <span>Furnishing</span>
            <select value={unit.furnishing} onChange={(e) => update(i, "furnishing", e.target.value)}>
              {FURNISHING.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>

          {errors[i] && <small className="form-field-error">{errors[i]}</small>}
        </div>
      ))}

      {multiUnit && (
        <button type="button" className="unit-add" onClick={addUnit}>
          + Add one more unit
        </button>
      )}
    </div>
  );
}