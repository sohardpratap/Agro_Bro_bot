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
  Filter,
  ChevronLeft,
  ChevronRight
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
    if (!conv || !conv.id) return;
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const handleSaveEdit = () => {
    const trimmedTitle = editTitle.trim();
    if (editingId && trimmedTitle && trimmedTitle.length <= 100) {
      onRenameConversation(editingId, trimmedTitle);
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
      <div className={`w-12 sm:w-16 border-r flex flex-col items-center py-3 sm:py-4 space-y-3 sm:space-y-4 transition-all duration-300 backdrop-blur-xl ${
        isDarkMode 
          ? 'bg-slate-900/90 border-slate-700/50 shadow-2xl' 
          : 'bg-white/90 border-slate-200/50 shadow-xl'
      }`}>
        <button
          onClick={onNewConversation}
          className="p-2 sm:p-3 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white rounded-2xl hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105"
          title="New Conversation"
        >
          <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          onClick={onToggleSettings}
          className={`p-2 sm:p-3 rounded-xl transition-all duration-200 ${
            isDarkMode
              ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
          title="Settings"
        >
          <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          onClick={onToggleCollapse}
          className={`p-2 sm:p-3 rounded-xl transition-all duration-200 ${
            isDarkMode
              ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
          title="Expand Sidebar"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    );
  }

  return (
    <div className={`w-full sm:w-80 lg:w-80 border-r flex flex-col h-full transition-all duration-300 backdrop-blur-xl ${
      isDarkMode 
        ? 'bg-slate-900/90 border-slate-700/50 shadow-2xl' 
        : 'bg-white/90 border-slate-200/50 shadow-xl'
    }`}>
      {/* Header */}
      <div className={`p-3 sm:p-4 border-b ${
        isDarkMode ? 'border-slate-700' : 'border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className={`text-lg font-semibold bg-gradient-to-r bg-clip-text text-transparent ${
            isDarkMode 
              ? 'from-blue-400 via-purple-400 to-indigo-400' 
              : 'from-blue-600 via-purple-600 to-indigo-600'
          }`}>
            Conversations
          </h2>
          <button
            onClick={onToggleCollapse}
            className={`p-1 sm:p-1.5 rounded-lg transition-all duration-200 ${
              isDarkMode
                ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
        </div>
        
        <button
          onClick={onNewConversation}
          className="w-full flex items-center justify-center sm:justify-start space-x-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white rounded-2xl hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105"
        >
          <Plus className="h-4 w-4 flex-shrink-0" />
          <span className="font-medium text-sm sm:text-base">New Conversation</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="relative">
          <Search className={`absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 ${
            isDarkMode ? 'text-slate-400' : 'text-gray-400'
          }`} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
              isDarkMode
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 shadow-inner'
                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 shadow-sm'
            }`}
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className={`h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 ${
            isDarkMode ? 'text-slate-500' : 'text-gray-400'
          }`} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className={`flex-1 px-2.5 sm:px-3 py-1.5 sm:py-2 border rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-200 ${
              isDarkMode
                ? 'bg-slate-700 border-slate-600 text-white'
                : 'bg-white border-gray-200 text-gray-900'
            }`}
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
          <div className={`p-4 sm:p-6 text-center ${
            isDarkMode ? 'text-slate-400' : 'text-gray-500'
          }`}>
            <MessageSquare className={`h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-2 sm:mb-3 ${
              isDarkMode ? 'text-slate-600' : 'text-gray-300'
            }`} />
            <p className="text-xs sm:text-sm font-medium">
              {searchTerm || filter !== 'all' ? 'No conversations found' : 'No conversations yet'}
            </p>
            <p className="text-xs mt-1 px-2">
              {searchTerm || filter !== 'all' 
                ? 'Try adjusting your search or filter' 
                : 'Start asking questions to begin your farming journey'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 sm:space-y-2 p-1.5 sm:p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`group relative p-3 sm:p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                  currentConversationId === conversation.id
                    ? isDarkMode
                      ? 'bg-gradient-to-r from-blue-900/50 via-purple-900/50 to-indigo-900/50 border border-blue-700/50 shadow-xl backdrop-blur-sm'
                      : 'bg-gradient-to-r from-blue-50 via-purple-50 to-indigo-50 border border-blue-200/50 shadow-lg backdrop-blur-sm'
                    : isDarkMode
                      ? 'hover:bg-slate-700/50 hover:shadow-xl backdrop-blur-sm'
                      : 'hover:bg-slate-50/50 hover:shadow-lg backdrop-blur-sm'
                }`}
                onClick={() => onSelectConversation(conversation.id)}
              >
                {editingId === conversation.id ? (
                  <div className="space-y-2 sm:space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={100}
                      className={`w-full px-2.5 sm:px-3 py-1.5 sm:py-2 border rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all duration-200 ${
                        isDarkMode
                          ? 'bg-slate-600 border-slate-500 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit();
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      placeholder="Enter conversation title..."
                      autoFocus
                    />
                    <div className="flex space-x-1.5 sm:space-x-2">
                      <button
                        onClick={handleSaveEdit}
                        disabled={!editTitle.trim() || editTitle.trim() === conversation.title}
                        className="flex-1 sm:flex-none px-2.5 sm:px-3 py-1 sm:py-1.5 bg-emerald-500 text-white text-xs rounded-lg hover:bg-emerald-600 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className={`flex-1 sm:flex-none px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs rounded-lg transition-colors ${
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
                  <>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium truncate text-xs sm:text-sm ${
                          isDarkMode ? 'text-slate-100' : 'text-gray-900'
                        }`}>
                          {conversation.title}
                        </h3>
                        <p className={`text-xs mt-0.5 sm:mt-1 ${
                          isDarkMode ? 'text-slate-400' : 'text-gray-500'
                        }`}>
                          {formatDate(conversation.updatedAt)}
                        </p>
                        <p className={`text-xs mt-0.5 sm:mt-1 flex items-center space-x-1 ${
                          isDarkMode ? 'text-slate-500' : 'text-gray-400'
                        }`}>
                          <MessageSquare className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          <span>{conversation.messages.length} messages</span>
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-0.5 sm:space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(conversation);
                          }}
                          className={`p-1 sm:p-1.5 rounded-lg transition-all duration-200 ${
                            isDarkMode
                              ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-600'
                              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'
                          }`}
                          title="Rename"
                        >
                          <Edit3 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onExportConversation(conversation.id);
                          }}
                          className={`p-1 sm:p-1.5 rounded-lg transition-all duration-200 ${
                            isDarkMode
                              ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-600'
                              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'
                          }`}
                          title="Export"
                        >
                          <Download className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conversation.id);
                          }}
                          className={`p-1 sm:p-1.5 rounded-lg transition-all duration-200 ${
                            isDarkMode
                              ? 'text-slate-500 hover:text-red-400 hover:bg-slate-600'
                              : 'text-gray-400 hover:text-red-600 hover:bg-gray-200'
                          }`}
                          title="Delete"
                        >
                          <Trash2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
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
      <div className={`p-3 sm:p-4 border-t ${
        isDarkMode ? 'border-slate-700' : 'border-gray-200'
      }`}>
        <button
          onClick={onToggleSettings}
          className={`w-full flex items-center justify-center sm:justify-start space-x-2 sm:space-x-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all duration-200 ${
            isDarkMode
              ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Settings className="h-4 w-4 flex-shrink-0" />
          <span className="font-medium text-sm sm:text-base">Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;