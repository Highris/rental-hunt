import "./UnitsTable.css";

/**
 * Units grouped by type. Free ones are buttons a tenant can pick to
 * book. Taken ones are shown but can't be chosen.
 */
export default function UnitsTable({ units, selectedUnitId, onSelect }) {
  const groups = [];
  for (const unit of [...units].sort((a, b) => a.price - b.price || a.position - b.position)) {
    const key = `${unit.name}|${unit.price}|${unit.beds}|${unit.baths}`;
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, sample: unit, units: [] };
      groups.push(group);
    }
    group.units.push(unit);
  }

  return (
    <div className="units-table">
      {groups.map(({ key, sample, units: groupUnits }) => {
        const free = groupUnits.filter((u) => u.status === "vacant");

        return (
          <div className="unit-group" key={key}>
            <div className="unit-group-head">
              <div>
                <h4>{sample.name}</h4>
                <p>
                  {sample.beds} bed · {sample.baths} bath
                  {sample.sqft ? ` · ${sample.sqft.toLocaleString()} sqft` : ""} · {sample.furnishing}
                </p>
              </div>
              <div className="unit-group-price">
                <strong>KES {sample.price.toLocaleString()}</strong>
                <span>Deposit KES {sample.deposit.toLocaleString()}</span>
              </div>
            </div>

            <div className="unit-chips">
              {groupUnits.map((unit) => {
                const isFree = unit.status === "vacant";
                const isPicked = unit.id === selectedUnitId;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    className={`unit-chip unit-chip-${unit.status} ${isPicked ? "is-picked" : ""}`}
                    disabled={!isFree}
                    onClick={() => isFree && onSelect(isPicked ? null : unit)}
                    title={isFree ? `Pick unit ${unit.label}` : `Unit ${unit.label} is taken`}
                  >
                    {unit.label}
                  </button>
                );
              })}
            </div>

            <p className="unit-group-free">
              {free.length ? `${free.length} free in this type` : "All taken in this type"}
            </p>
          </div>
        );
      })}
    </div>
  );
}