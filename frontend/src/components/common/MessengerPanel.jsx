import ChatBox from "./ChatBox.jsx";
import LoadingSpinner from "./LoadingSpinner.jsx";
import EmptyState from "./EmptyState.jsx";
import { useMessageThreads } from "../../hooks/useMessageThreads.js";
import { useMessageThread } from "../../hooks/useMessageThread.js";
import { formatMessageTimestamp } from "../../utils/time.js";
import "./InboxModal.css";

/**
 * Controlled thread-list <-> conversation view. Shared by the tenant's
 * floating InboxModal and the owner dashboard's inline Inquiries tab —
 * both just show "your" conversations based on the logged-in user.
 *
 * Props:
 * - selectedThread / onSelectThread(thread | null): lift this state to
 *   the parent so it can also drive things like a modal title.
 */
export default function MessengerPanel({
  selectedThread,
  onSelectThread,
  emptyTitle = "No conversations yet",
  emptyBody = "Message an owner from any listing to start one.",
}) {
  return selectedThread ? (
    <ThreadView thread={selectedThread} onBack={() => onSelectThread(null)} />
  ) : (
    <ThreadList onSelect={onSelectThread} emptyTitle={emptyTitle} emptyBody={emptyBody} />
  );
}

function ThreadList({ onSelect, emptyTitle, emptyBody }) {
  const { threads, loading, error } = useMessageThreads();

  if (loading) return <LoadingSpinner label="Loading conversations…" />;
  if (error) return <p className="inbox-error">Couldn't load messages: {error}</p>;
  if (threads.length === 0) {
    return <EmptyState icon={<ChatIcon />} title={emptyTitle} body={emptyBody} />;
  }

  return (
    <div className="inbox-thread-list">
      {threads.map((t) => (
        <button key={t.id} className="inbox-thread-row" onClick={() => onSelect(t)}>
          <div className="inbox-thread-avatar">
            {t.otherUserAvatar ? <img src={t.otherUserAvatar} alt="" /> : t.otherUserName[0]}
          </div>
          <div className="inbox-thread-body">
            <div className="inbox-thread-top">
              <strong>{t.otherUserName}</strong>
              <span>{formatMessageTimestamp(t.lastMessageAt)}</span>
            </div>
            {t.propertyTitle && <p className="inbox-thread-property">{t.propertyTitle}</p>}
            <p className="inbox-thread-preview">{t.lastMessage}</p>
          </div>
          {t.unreadCount > 0 && <span className="inbox-thread-badge">{t.unreadCount}</span>}
        </button>
      ))}
    </div>
  );
}

function ThreadView({ thread, onBack }) {
  const { messages, loading, sendMessage } = useMessageThread({
    otherUserId: thread.otherUserId,
    propertyId: thread.propertyId,
  });

  return (
    <div className="inbox-thread-view">
      <button className="inbox-back" onClick={onBack}>
        <BackIcon /> All conversations
      </button>
      {thread.propertyTitle && <p className="inbox-thread-view-property">Re: {thread.propertyTitle}</p>}
      {loading ? <LoadingSpinner label="Loading conversation…" /> : <ChatBox messages={messages} onSend={sendMessage} />}
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}