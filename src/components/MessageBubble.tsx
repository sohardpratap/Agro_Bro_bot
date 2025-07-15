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
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-4`}>
      <div className={`flex max-w-xs lg:max-w-md ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isAI ? 'mr-2' : 'ml-2'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isAI ? 'bg-green-500' : 'bg-blue-500'
          }`}>
            {isAI ? (
              <Bot className="h-5 w-5 text-white" />
            ) : (
              <User className="h-5 w-5 text-white" />
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className={`px-4 py-2 rounded-lg ${
          isAI 
            ? isDarkMode
              ? 'bg-gray-700 border border-gray-600 text-gray-100'
              : 'bg-white border border-green-100 text-gray-800'
            : 'bg-green-500 text-white'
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
          <div className={`text-xs mt-1 ${
            isAI 
              ? isDarkMode 
                ? 'text-gray-400' 
                : 'text-gray-500'
              : 'text-green-100'
          }`}>
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
            {message.isEdited && (
              <span className="ml-2 italic">(edited)</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
          <div className={`text-xs mt-1 ${
            isAI ? 'text-gray-500' : 'text-green-100'
              ? isDarkMode 
                ? 'text-gray-400' 
                : 'text-gray-500'
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
            {message.isEdited && (
              <span className="ml-2 italic">(edited)</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;