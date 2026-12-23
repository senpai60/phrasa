import React from "react";

type ConversationMessagesProps = {
  conversation: Conversation;
};

export const ConversationMessages: React.FC<ConversationMessagesProps> = ({
  conversation,
}) => {
  return (
    <>
      <div className="conv-meta">
        <span className="category-pill">{conversation.situation}</span>
        <span className="conv-count">
          {conversation.sentences.length} exchanges
        </span>
      </div>

      <div className="chat-messages">
        {conversation.sentences.map((pair, index) => (
          <React.Fragment key={`${conversation.conversationId}-${index}`}>
            <div className="chat-bubble is-assistant">
              <span className="chat-role">AI · red</span>
              <p>{pair.red}</p>
            </div>
            <div className="chat-bubble is-user">
              <span className="chat-role">You · green</span>
              <p>{pair.green}</p>
            </div>
          </React.Fragment>
        ))}
      </div>
    </>
  );
};
