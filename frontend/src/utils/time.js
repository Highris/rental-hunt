const DAY_MS = 24 * 60 * 60 * 1000;

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * "Now" for anything sent in the last minute, otherwise a clock time
 * like "10:45 AM".
 */
export function formatMessageTimestamp(dateInput) {
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();

  if (diffMs >= 0 && diffMs < 60 * 1000) return "Now";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/**
 * "Today" / "Yesterday" / weekday name / short date, for the divider line
 * between each day's messages.
 */
export function formatDayDivider(dateInput) {
  const date = new Date(dateInput);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today - target) / DAY_MS);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return date.toLocaleDateString([], { weekday: "long" });
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: today.getFullYear() === date.getFullYear() ? undefined : "numeric",
  });
}

/**
 * Splits a flat message list into per-day groups: [{ dividerLabel, items }].
 * Assumes messages are already in chronological order.
 */
export function groupMessagesByDay(messages) {
  const groups = [];
  let currentDay = null;

  for (const msg of messages) {
    const date = new Date(msg.time);
    if (!currentDay || !isSameDay(currentDay, date)) {
      currentDay = date;
      groups.push({ dividerLabel: formatDayDivider(date), items: [] });
    }
    groups[groups.length - 1].items.push(msg);
  }

  return groups;
}
/** "Just now", "5 min ago", "2 hours ago", "Yesterday", "3 days ago", or a date. */
export function formatRelativeTime(dateInput) {
  const date = new Date(dateInput);
  const diffSec = Math.round((Date.now() - date.getTime()) / 1000);

  if (diffSec < 60) return "Just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? "" : "s"} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return "Yesterday";
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}