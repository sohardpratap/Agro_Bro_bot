import React from 'react';
import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  isDarkMode: boolean;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ isDarkMode }) => {
  return (
    <div className="flex justify-start mb-6">
      <div className="flex flex-row">
        <div className="flex-shrink-0 mr-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg">
            <Bot className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className={`border px-6 py-4 rounded-2xl shadow-lg backdrop-blur-sm transition-all duration-200 ${
          isDarkMode
            ? 'bg-slate-700/80 border-slate-600/50'
            : 'bg-white/90 border-gray-200/50 shadow-md'
        }`}>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;