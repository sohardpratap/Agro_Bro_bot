import React, { useState } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  Settings, 
  Download, 
  Trash2, 
  Edit3,
  Calendar,
  Archive,
  Star,
  Filter
} from 'lucide-react';
import { Conversation } from '../types/chat';

interface SidebarProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onToggleSettings: () => void;
  onExportConversation: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isDarkMode: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  currentConversationId,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
  onRenameConversation,
  onToggleSettings,
  onExportConversation,
  isCollapsed,
  onToggleCollapse,
  isDarkMode
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;
    
    const now = new Date();
    const convDate = new Date(conv.updatedAt);
    
    switch (filter) {
      case 'today':
        return convDate.toDateString() === now.toDateString();
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return convDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return convDate >= monthAgo;
      default:
        return true;
    }
  });

  const handleStartEdit = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const handleSaveEdit = () => {
    if (editingId && editTitle.trim()) {
      onRenameConversation(editingId, editTitle.trim());
    }
    setEditingId(null);
    setEditTitle('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  if (isCollapsed) {
    return (
      <div className={`w-16 border-r flex flex-col items-center py-4 space-y-4 transition-colors ${
        isDarkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-green-100'
      }`}>
        <button
          onClick={onNewConversation}
          className="p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          title="New Conversation"
        >
          <Plus className="h-5 w-5" />
        </button>
        <button
          onClick={onToggleSettings}
          className={`p-3 rounded-lg transition-colors ${
            isDarkMode
              ? 'text-gray-300 hover:bg-gray-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="Settings"
        >
          <Settings className="h-5 w-5" />
        </button>
        <button
          onClick={onToggleCollapse}
          className={`p-3 rounded-lg transition-colors ${
            isDarkMode
              ? 'text-gray-300 hover:bg-gray-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          title="Expand Sidebar"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      </div>
    );
  }

  return (
    <div className={`w-80 border-r flex flex-col h-full transition-colors ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-green-100'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b ${
        isDarkMode ? 'border-gray-700' : 'border-green-100'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-lg font-semibold ${
            isDarkMode ? 'text-green-400' : 'text-green-800'
          }`}>Conversations</h2>
          <button
            onClick={onToggleCollapse}
            className={`p-1 transition-colors ${
              isDarkMode
                ? 'text-gray-500 hover:text-gray-300'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
          </button>
        </div>
        
        <button
          onClick={onNewConversation}
          className="w-full flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
              isDarkMode
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                : 'bg-white border-gray-200 text-gray-900 placeholder-gray-500'
            }`}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className={`h-4 w-4 ${
            isDarkMode ? 'text-gray-500' : 'text-gray-400'
          }`} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className={`flex-1 px-3 py-1 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors ${
              isDarkMode
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-200 text-gray-900'
            }`}
            className="flex-1 px-3 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className={`p-4 text-center ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <MessageSquare className={`h-8 w-8 mx-auto mb-2 ${
              isDarkMode ? 'text-gray-600' : 'text-gray-300'
            }`} />
            <p className="text-sm">No conversations found</p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${
                  currentConversationId === conversation.id
                    ? isDarkMode
                      ? 'bg-green-900 border border-green-700'
                      : 'bg-green-50 border border-green-200'
                    : isDarkMode
                      ? 'hover:bg-gray-700'
                      : 'hover:bg-gray-50'
                }`}
                onClick={() => onSelectConversation(conversation.id)}
              >
                {editingId === conversation.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className={`w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-green-500 transition-colors ${
                        isDarkMode
                          ? 'bg-gray-600 border-green-600 text-white'
                          : 'bg-white border-green-300 text-gray-900'
                      }`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit();
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSaveEdit}
                        className="px-2 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className={`px-2 py-1 text-xs rounded transition-colors ${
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
                  <>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium truncate text-sm ${
                          isDarkMode ? 'text-gray-100' : 'text-gray-900'
                        }`}>
                          {conversation.title}
                        </h3>
                        <p className={`text-xs mt-1 ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {formatDate(conversation.updatedAt)}
                        </p>
                        <p className={`text-xs mt-1 ${
                          isDarkMode ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          {conversation.messages.length} messages
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(conversation);
                          }}
                          className={`p-1 transition-colors ${
                            isDarkMode
                              ? 'text-gray-500 hover:text-gray-300'
                              : 'text-gray-400 hover:text-gray-600'
                          }`}
                          title="Rename"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onExportConversation(conversation.id);
                          }}
                          className={`p-1 transition-colors ${
                            isDarkMode
                              ? 'text-gray-500 hover:text-gray-300'
                              : 'text-gray-400 hover:text-gray-600'
                          }`}
                          title="Export"
                        >
                          <Download className="h-3 w-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conversation.id);
                          }}
                          className={`p-1 transition-colors ${
                            isDarkMode
                              ? 'text-gray-500 hover:text-red-400'
                              : 'text-gray-400 hover:text-red-600'
                          }`}
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={`p-4 border-t ${
        isDarkMode ? 'border-gray-700' : 'border-green-100'
      }`}>
        <button
          onClick={onToggleSettings}
          className={`w-full flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            isDarkMode
              ? 'text-gray-300 hover:bg-gray-700'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;