import "./StatCard.css";

export default function StatCard({ icon, label, value, tag, tint = "green" }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-card-icon stat-card-icon-${tint}`}>{icon}</div>
        {tag && <span className={`stat-card-tag stat-card-tag-${tint}`}>{tag}</span>}
      </div>
      <span className="stat-card-label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
