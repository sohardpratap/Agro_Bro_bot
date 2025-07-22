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
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shadow-xl backdrop-blur-sm ${
            isAI 
              ? 'bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 animate-pulse' 
              : 'bg-gradient-to-br from-slate-600 to-slate-700'
          }`}>
            {isAI ? (
              <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            ) : (
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className={`px-3 py-3 sm:px-6 sm:py-4 rounded-3xl shadow-xl backdrop-blur-sm transition-all duration-200 min-w-0 flex-1 border ${
          isAI 
            ? isDarkMode
              ? 'bg-slate-800/80 border-slate-600/50 text-slate-100 shadow-2xl'
              : 'bg-white/90 border-slate-200/30 text-slate-800 shadow-lg'
            : 'bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white shadow-2xl border-blue-400/30'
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