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
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 shadow-xl animate-pulse backdrop-blur-sm">
            <Bot className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className={`border px-6 py-4 rounded-3xl shadow-xl backdrop-blur-sm transition-all duration-200 ${
          isDarkMode
            ? 'bg-slate-800/80 border-slate-600/50 shadow-2xl'
            : 'bg-white/90 border-slate-200/30 shadow-lg'
        }`}>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;