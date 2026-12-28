/*import { useState } from "react";
import Modal from "./Modal.jsx";
import ChatBox from "./ChatBox.jsx";
import LoadingSpinner from "./LoadingSpinner.jsx";
import EmptyState from "./EmptyState.jsx";
import { formatMessageTimestamp } from "../../utils/time.js";
import { useMessageThreads } from "../../hooks/useMessageThreads.js";
import { useMessageThread } from "../../hooks/useMessageThread.js";
import "./InboxModal.css";

/**
 * Floating inbox: a thread list that drops into a full conversation when
 * you pick one, using the same ChatBox as the property-details chat.
 * Reusable from either dashboard — it just shows *your* conversations,
 * whoever "you" are.
 */
/*export default function InboxModal({ open, onClose }) {
  const [selectedThread, setSelectedThread] = useState(null);

  function handleClose() {
    setSelectedThread(null);
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title={selectedThread ? selectedThread.otherUserName : "Messages"} size="lg">
      {selectedThread ? (
        <ThreadView thread={selectedThread} onBack={() => setSelectedThread(null)} />
      ) : (
        <ThreadList onSelect={setSelectedThread} />
      )}
    </Modal>
  );
}

function ThreadList({ onSelect }) {
  const { threads, loading, error } = useMessageThreads();

  if (loading) return <LoadingSpinner label="Loading conversations…" />;
  if (error) return <p className="inbox-error">Couldn't load messages: {error}</p>;
  if (threads.length === 0) {
    return (
      <EmptyState
        icon={<ChatIcon />}
        title="No conversations yet"
        body="Message an owner from any listing to start one."
      />
    );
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
}*/

import { useState } from "react";
import Modal from "./Modal.jsx";
import MessengerPanel from "./MessengerPanel.jsx";

export default function InboxModal({ open, onClose }) {
  const [selectedThread, setSelectedThread] = useState(null);

  function handleClose() {
    setSelectedThread(null);
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title={selectedThread ? selectedThread.otherUserName : "Messages"} size="lg">
      <MessengerPanel selectedThread={selectedThread} onSelectThread={setSelectedThread} />
    </Modal>
  );
}