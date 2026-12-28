import "./EmptyState.css";

/**
 * Generic "nothing here yet" panel — no saved properties, no messages,
 * no listings, no bookings. Pass an icon to match the context.
 */
export default function EmptyState({ icon, title, body, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {action}
    </div>
  );
}
