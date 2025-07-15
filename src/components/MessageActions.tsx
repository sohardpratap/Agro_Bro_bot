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
      onEdit(message.id, editText);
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
        <div className="space-y-2">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className={`w-full p-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors ${
              isDarkMode
                ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-400'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
            }`}
            rows={3}
          />
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
            >
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className={`px-3 py-1 text-sm rounded transition-colors ${
                isDarkMode
                  ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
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
          <p className={`text-sm whitespace-pre-wrap ${
            isDarkMode ? 'text-gray-100' : 'text-gray-900'
          }`}>{message.text}</p>
          
          {showActions && (
            <div className={`absolute top-0 ${isAI ? 'right-0' : 'left-0'} flex items-center space-x-1 border rounded-lg shadow-lg p-1 z-10 transition-colors ${
              isDarkMode
                ? 'bg-gray-800 border-gray-600'
                : 'bg-white border-gray-200'
            }`}>
              <button
                onClick={() => onCopy(message.text)}
                className={`p-1 rounded transition-colors ${
                  isDarkMode
                    ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="Copy"
              >
                <Copy className="h-3 w-3" />
              </button>
              
              {!isAI && (
                <button
                  onClick={handleEdit}
                  className={`p-1 rounded transition-colors ${
                    isDarkMode
                      ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title="Edit"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
              )}
              
              {isAI && (
                <button
                  onClick={() => onRegenerate(message.id)}
                  className={`p-1 rounded transition-colors ${
                    isDarkMode
                      ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title="Regenerate"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
              )}
              
              <button
                onClick={() => onShare(message)}
                className={`p-1 rounded transition-colors ${
                  isDarkMode
                    ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="Share"
              >
                <Share className="h-3 w-3" />
              </button>
              
              <button
                onClick={() => onDelete(message.id)}
                className={`p-1 rounded transition-colors ${
                  isDarkMode
                    ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700'
                    : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'
                }`}
                title="Delete"
              >
                <Trash2 className="h-3 w-3" />
              </button>
              
              {isAI && (
                <>
                  <div className={`w-px h-4 ${
                    isDarkMode ? 'bg-gray-600' : 'bg-gray-300'
                  }`} />
                  <button
                    onClick={() => onRate(message.id, 'up')}
                    className={`p-1 rounded transition-colors ${
                      isDarkMode
                        ? 'text-gray-400 hover:text-green-400 hover:bg-gray-700'
                        : 'text-gray-500 hover:text-green-600 hover:bg-gray-100'
                    }`}
                    title="Good response"
                  >
                    <ThumbsUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => onRate(message.id, 'down')}
                    className={`p-1 rounded transition-colors ${
                      isDarkMode
                        ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700'
                        : 'text-gray-500 hover:text-red-600 hover:bg-gray-100'
                    }`}
                    title="Poor response"
                  >
                    <ThumbsDown className="h-3 w-3" />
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