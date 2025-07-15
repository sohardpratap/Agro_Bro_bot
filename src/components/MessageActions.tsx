import React, { useState } from 'react';
import { Copy, Edit3, Trash2, RefreshCw, ThumbsUp, ThumbsDown, Share, MoreHorizontal } from 'lucide-react';
import { Message } from '../types/chat';

interface MessageActionsProps {
  message: Message;
  onCopy: (text: string) => void;
  onEdit: (messageId: string, newText: string) => void;
  onDelete: (messageId: string) => void;
  onRegenerate: (messageId: string) => void;
  onRate: (messageId: string, rating: 'up' | 'down') => void;
  onShare: (message: Message) => void;
  isDarkMode: boolean;
}

const MessageActions: React.FC<MessageActionsProps> = ({
  message,
  onCopy,
  onEdit,
  onDelete,
  onRegenerate,
  onRate,
  onShare,
  isDarkMode
}) => {
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);

  const handleEdit = () => {
    if (isEditing) {
      const trimmedText = editText.trim();
      if (trimmedText && trimmedText !== message.text) {
        onEdit(message.id, trimmedText);
      }
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(message.text);
  };

  const isAI = message.sender === 'ai';

  return (
    <div className="relative">
      {isEditing ? (
        <div className="space-y-3">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            maxLength={10000}
            className={`w-full p-3 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-200 ${
              isDarkMode
                ? 'bg-slate-600 border-slate-500 text-white placeholder-slate-400'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
            }`}
            rows={4}
            placeholder="Edit your message..."
          />
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              disabled={!editText.trim() || editText.trim() === message.text}
              className="px-4 py-2 bg-emerald-500 text-white text-sm rounded-lg hover:bg-emerald-600 transition-colors font-medium"
            >
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className={`px-4 py-2 text-sm rounded-lg transition-colors font-medium ${
                isDarkMode
                  ? 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                  : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
              }`}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          className="group relative"
          onMouseEnter={() => setShowActions(true)}
          onMouseLeave={() => setShowActions(false)}
        >
          <p className={`text-sm sm:text-base whitespace-pre-wrap leading-relaxed ${
            isAI 
              ? isDarkMode ? 'text-slate-100' : 'text-gray-800'
              : 'text-white'
          }`} style={{ wordBreak: 'break-word' }}>
            {message.text}
          </p>
          
          {showActions && (
            <div className={`absolute top-0 ${isAI ? 'right-0' : 'left-0'} flex items-center space-x-0.5 sm:space-x-1 border rounded-xl shadow-xl p-1.5 sm:p-2 z-10 backdrop-blur-sm transition-all duration-200 ${
              isDarkMode
                ? 'bg-slate-800/90 border-slate-600'
                : 'bg-white/90 border-gray-200'
            }`}>
              <button
                onClick={() => onCopy(message.text)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="Copy"
              >
                <Copy className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
              
              {!isAI && (
                <button
                  onClick={handleEdit}
                  className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                    isDarkMode
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title="Edit"
                >
                  <Edit3 className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              )}
              
              {isAI && (
                <button
                  onClick={() => onRegenerate(message.id)}
                  className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                    isDarkMode
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title="Regenerate"
                >
                  <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              )}
              
              <button
                onClick={() => onShare(message)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="Share"
              >
                <Share className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
              
              <button
                onClick={() => onDelete(message.id)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-400 hover:text-red-400 hover:bg-slate-700'
                    : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'
                }`}
                title="Delete"
              >
                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
              
              {isAI && (
                <>
                  <div className={`w-px h-6 ${
                    isDarkMode ? 'bg-slate-600' : 'bg-gray-300'
                  }`} />
                  <button
                    onClick={() => onRate(message.id, 'up')}
                    className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                      isDarkMode
                        ? 'text-slate-400 hover:text-emerald-400 hover:bg-slate-700'
                        : 'text-gray-500 hover:text-emerald-600 hover:bg-gray-100'
                    }`}
                    title="Good response"
                  >
                    <ThumbsUp className="h-3 w-3 sm:h-4 sm:w-4" />
                  </button>
                  <button
                    onClick={() => onRate(message.id, 'down')}
                    className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                      isDarkMode
                        ? 'text-slate-400 hover:text-red-400 hover:bg-slate-700'
                        : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'
                    }`}
                    title="Poor response"
                  >
                    <ThumbsDown className="h-3 w-3 sm:h-4 sm:w-4" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageActions;