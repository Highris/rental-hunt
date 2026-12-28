import { useState } from "react";
import { formatMessageTimestamp, groupMessagesByDay } from "../../utils/time.js";
import { Fragment } from "react";
import "./ChatBox.css";

/**
 * Props (backend hooks):
 * - messages: [{ id, author: "me" | "them", text, time }] — `time` should
 *   be a real timestamp (ISO string or Date), not a pre-formatted label —
 *   this component formats it (and groups by day) itself.
 * - onSend(text): POST /api/messages.
 */
export default function ChatBox({ messages = [], onSend = () => {}, placeholder = "Type a message…" }) {
  const [draft, setDraft] = useState("");
  const dayGroups = groupMessagesByDay(messages);

  function handleSubmit(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft("");
  }

  return (
    <div className="chatbox">
      <div className="chatbox-thread">
        {messages.length === 0 ? (
          <p className="chatbox-empty">No messages yet — say hello.</p>
        ) : (
          dayGroups.map((group) => (
        <Fragment key={group.dividerLabel + group.items[0].id}>
          <div className="chatbox-divider">{group.dividerLabel}</div>
          {group.items.map((m) => (
            <div key={m.id} className={`chatbox-bubble chatbox-bubble-${m.author}`}>
              <p>{m.text}</p>
              {m.time && <span>{formatMessageTimestamp(m.time)}</span>}
            </div>
          ))}
        </Fragment>
      ))


        )}
      </div>

      <form className="chatbox-input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn btn-primary chatbox-send" aria-label="Send message">
          <SendIcon />
        </button>
      </form>
    </div>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 11l17-8-8 17-2-7-7-2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}