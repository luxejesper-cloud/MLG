import React from 'react';
import { Message, Sender } from '../types';
import { SQUAD_MEMBERS } from '../constants';

interface ChatMessageProps {
  message: Message;
  playerSender: Sender;
}

const Avatar: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  if (!src) {
    return <div className="w-10 h-10 rounded-full bg-gray-700 border-2 border-gray-600" />;
  }
  return (
    <img
      src={src}
      alt={`${alt} avatar`}
      className="w-10 h-10 rounded-full bg-gray-800 border-2 border-gray-600 object-contain p-1"
    />
  );
};


const ChatMessage: React.FC<ChatMessageProps> = ({ message, playerSender }) => {
  const isPlayer = message.sender === playerSender;
  const isSystem = message.sender === Sender.System;
  const memberInfo = SQUAD_MEMBERS[message.sender as keyof typeof SQUAD_MEMBERS];

  if (isSystem) {
    return (
      <div className="text-center text-xs text-gray-500 italic py-2">
        <p>{message.text}</p>
      </div>
    );
  }

  return (
    <div className={`flex items-start gap-3 ${isPlayer ? 'justify-end flex-row-reverse' : 'justify-start'}`}>
       <Avatar src={memberInfo?.avatar} alt={memberInfo?.name || message.sender} />
      <div className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'} max-w-xs md:max-w-md`}>
        <p className={`text-xs mb-1 font-bold ${memberInfo?.color || 'text-gray-400'}`}>
          {memberInfo?.name || message.sender}
        </p>
        <div
          className={`px-4 py-2 rounded-lg text-sm leading-6 ${
            isPlayer
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'
          }`}
        >
          <p>{message.text}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;