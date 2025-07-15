import React from 'react';
import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  isDarkMode: boolean;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ isDarkMode }) => {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex flex-row">
        <div className="flex-shrink-0 mr-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-500">
            <Bot className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className={`border px-4 py-2 rounded-lg transition-colors ${
          isDarkMode
            ? 'bg-gray-700 border-gray-600'
            : 'bg-white border-green-100'
        }`}>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;