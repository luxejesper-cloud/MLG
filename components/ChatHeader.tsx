
import React from 'react';

const ChatHeader: React.FC = () => {
  return (
    <header className="mb-4 text-center">
      <h1 className="text-2xl sm:text-4xl font-bold text-lime-400 animate-pulse">
        MLG SQUAD CHAT
      </h1>
      <p className="text-xs text-gray-400">Voice Channel: #GET-REKT</p>
    </header>
  );
};

export default ChatHeader;
