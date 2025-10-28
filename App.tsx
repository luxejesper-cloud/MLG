
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message, Sender } from './types';
import { SYSTEM_INSTRUCTION, SOUND_EFFECTS, QUICK_CHAT_COMMANDS } from './constants';
import ChatHeader from './components/ChatHeader';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

const PLAYER_SENDER = Sender.CaptainScopeZ;

// Utility to play sound effects based on message text
const playSoundForText = (text: string) => {
  const lowerCaseText = text.toLowerCase().replace(/\*/g, '');
  for (const cue in SOUND_EFFECTS) {
    if (lowerCaseText.includes(cue)) {
      try {
        const audio = new Audio(SOUND_EFFECTS[cue]);
        audio.volume = 0.4; // Adjust volume to a reasonable level
        audio.play().catch(e => {
          // This can happen if the user hasn't interacted with the page yet,
          // or if the browser blocks it. It's a non-critical feature.
          console.warn("Audio playback was blocked by the browser.", e);
        });
        return; // Play only the first matched sound per message
      } catch (error) {
        console.error("Error playing sound:", error);
      }
    }
  }
};

interface QuickChatProps {
  commands: string[];
  onCommandClick: (command: string) => void;
  isLoading: boolean;
}

const QuickChat: React.FC<QuickChatProps> = ({ commands, onCommandClick, isLoading }) => {
  return (
    <div className="mb-2 flex flex-wrap justify-center gap-2">
      {commands.map((command) => (
        <button
          key={command}
          onClick={() => onCommandClick(command)}
          disabled={isLoading}
          className="px-3 py-1 bg-gray-800 border border-lime-500 text-lime-400 text-xs rounded-md hover:bg-lime-900 hover:text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {command}
        </button>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: Sender.System,
      text: 'Welcome, Captain ScopeZ. Your squad is waiting. Drop a message to lead the charge!',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const initializeChat = useCallback(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
      chatSessionRef.current = chat;
    } catch (error) {
      console.error('Failed to initialize Gemini chat session:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: 'error-init',
          sender: Sender.System,
          text: 'ERROR: Could not connect to Gemini. Check your API key and console.',
        },
      ]);
    }
  }, []);

  useEffect(() => {
    initializeChat();
  }, [initializeChat]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim() || isLoading || !chatSessionRef.current) return;

    setIsLoading(true);
    const userMessage: Message = {
      id: Date.now().toString(),
      sender: PLAYER_SENDER,
      text: userInput,
    };
    setMessages((prev) => [...prev, userMessage]);

    let delay = 0;
    try {
      const result = await chatSessionRef.current.sendMessage({ message: userInput });
      
      const responseText = result.text;
      const responseLines = responseText.split('\n').filter(line => line.trim() !== '');

      responseLines.forEach((line) => {
        const parts = line.split(': ');
        if (parts.length >= 2) {
          const senderName = parts[0].trim() as Sender;
          const text = parts.slice(1).join(': ').trim();

          const isValidSender = Object.values(Sender).includes(senderName);
          
          if (isValidSender && senderName !== Sender.User && senderName !== Sender.System) {
             // Play sound effect if a cue is found in the message
             playSoundForText(text);
            
             setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `${Date.now()}-${senderName}`,
                        sender: senderName,
                        text,
                    },
                ]);
            }, delay);
            delay += Math.floor(Math.random() * 500) + 200;
          }
        }
      });

    } catch (error) {
      console.error('Error sending message to Gemini:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: 'error-send',
          sender: Sender.System,
          text: 'My controller disconnected! Could not get a response. Try again.',
        },
      ]);
    } finally {
        setTimeout(() => setIsLoading(false), delay);
    }
  };

  return (
    <div className="bg-gray-900 text-white flex flex-col h-screen p-2 sm:p-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
      <ChatHeader />
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 bg-black bg-opacity-30 rounded-lg border-2 border-lime-400 mb-4 scrollbar-thin scrollbar-thumb-lime-400 scrollbar-track-gray-800"
      >
        <div className="flex flex-col space-y-4">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} playerSender={PLAYER_SENDER} />
          ))}
          {isLoading && (
             <div className="flex items-center space-x-2 animate-pulse self-start">
                <div className="text-lime-400 text-sm">Squad is typing...</div>
                <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-lime-400 rounded-full animate-bounce"></div>
            </div>
          )}
        </div>
      </div>
      <QuickChat
        commands={QUICK_CHAT_COMMANDS}
        onCommandClick={handleSendMessage}
        isLoading={isLoading}
      />
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
