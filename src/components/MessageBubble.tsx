import React from 'react';
import { User, Bot } from 'lucide-react';
import { Message } from '../types/chat';
import MessageActions from './MessageActions';

interface MessageBubbleProps {
  message: Message;
  onCopy: (text: string) => void;
  onEdit: (messageId: string, newText: string) => void;
  onDelete: (messageId: string) => void;
  onRegenerate: (messageId: string) => void;
  onRate: (messageId: string, rating: 'up' | 'down') => void;
  onShare: (message: Message) => void;
  isDarkMode: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  onCopy, 
  onEdit, 
  onDelete, 
  onRegenerate, 
  onRate, 
  onShare,
  isDarkMode
}) => {
  const isAI = message.sender === 'ai';
  
  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-4 sm:mb-6`}>
      <div className={`flex max-w-full sm:max-w-2xl lg:max-w-4xl ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isAI ? 'mr-2 sm:mr-3' : 'ml-2 sm:ml-3'}`}>
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-lg ${
            isAI 
              ? 'bg-gradient-to-br from-emerald-500 to-green-600' 
              : 'bg-gradient-to-br from-blue-500 to-indigo-600'
          }`}>
            {isAI ? (
              <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            ) : (
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className={`px-3 py-3 sm:px-6 sm:py-4 rounded-2xl shadow-lg backdrop-blur-sm transition-all duration-200 min-w-0 flex-1 ${
          isAI 
            ? isDarkMode
              ? 'bg-slate-700/80 border border-slate-600/50 text-slate-100'
              : 'bg-white/90 border border-gray-200/50 text-gray-800 shadow-md'
            : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
        }`}>
          <MessageActions
            message={message}
            onCopy={onCopy}
            onEdit={onEdit}
            onDelete={onDelete}
            onRegenerate={onRegenerate}
            onRate={onRate}
            onShare={onShare}
            isDarkMode={isDarkMode}
          />
          <div className={`text-xs mt-2 sm:mt-3 flex items-center space-x-2 ${
            isAI 
              ? isDarkMode 
                ? 'text-slate-400' 
                : 'text-gray-500'
              : 'text-blue-100'
          }`}>
            <span>
              {message.timestamp.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
            {message.isEdited && (
              <>
                <span>•</span>
                <span className="italic">edited</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;