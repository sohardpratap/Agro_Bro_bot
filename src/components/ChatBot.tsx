import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Leaf, Mic, Camera, Paperclip, MicOff, X, Menu, RotateCcw, Maximize2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import QuickActions from './QuickActions';
import MediaUpload from './MediaUpload';
import Sidebar from './Sidebar';
import SettingsModal from './SettingsModal';
import { Message, Conversation, UserSettings } from '../types/chat';
import { getAIResponse } from '../utils/aiResponses';

const ChatBot: React.FC = () => {
  // State management
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showMediaUpload, setShowMediaUpload] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  
  // Settings
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    language: 'en',
    notifications: true,
    autoSave: true,
    responseLength: 'medium'
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome conversation
  useEffect(() => {
    const welcomeConversation: Conversation = {
      id: 'welcome',
      title: 'Welcome to Agro Buddy',
      messages: [
        {
          id: '1',
          text: "Hello! I'm Agro Buddy, your AI farming assistant. I'm here to help you with crops, livestock, weather, pest management, and all your farming questions. How can I assist you today?",
          sender: 'ai',
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setConversations([welcomeConversation]);
    setCurrentConversationId('welcome');
    setMessages(welcomeConversation.messages);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Auto-save conversations
  useEffect(() => {
    if (settings.autoSave && currentConversationId) {
      const updatedConversations = conversations.map(conv => 
        conv.id === currentConversationId 
          ? { ...conv, messages, updatedAt: new Date() }
          : conv
      );
      setConversations(updatedConversations);
    }
  }, [messages, currentConversationId, settings.autoSave]);

  // Conversation management
  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [
        {
          id: Date.now().toString(),
          text: "Hello! I'm ready to help you with your farming questions. What would you like to know?",
          sender: 'ai',
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversationId(newConversation.id);
    setMessages(newConversation.messages);
    setInputValue('');
  }, []);

  const selectConversation = useCallback((id: string) => {
    const conversation = conversations.find(conv => conv.id === id);
    if (conversation) {
      setCurrentConversationId(id);
      setMessages(conversation.messages);
    }
  }, [conversations]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(conv => conv.id !== id));
    if (currentConversationId === id) {
      const remaining = conversations.filter(conv => conv.id !== id);
      if (remaining.length > 0) {
        selectConversation(remaining[0].id);
      } else {
        createNewConversation();
      }
    }
  }, [conversations, currentConversationId, selectConversation, createNewConversation]);

  const renameConversation = useCallback((id: string, newTitle: string) => {
    setConversations(prev => prev.map(conv => 
      conv.id === id ? { ...conv, title: newTitle, updatedAt: new Date() } : conv
    ));
  }, []);

  // Message actions
  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  }, []);

  const handleEditMessage = useCallback((messageId: string, newText: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, text: newText, isEdited: true, originalText: msg.originalText || msg.text }
        : msg
    ));
  }, []);

  const handleDeleteMessage = useCallback((messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  }, []);

  const handleRegenerateResponse = useCallback((messageId: string) => {
    const messageIndex = messages.findIndex(msg => msg.id === messageId);
    if (messageIndex > 0) {
      const previousMessage = messages[messageIndex - 1];
      if (previousMessage.sender === 'user') {
        // Remove the AI message and regenerate
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
        handleSendMessage(previousMessage.text, true);
      }
    }
  }, [messages]);

  const handleRateMessage = useCallback((messageId: string, rating: 'up' | 'down') => {
    // In a real app, you'd send this rating to your backend
    console.log(`Message ${messageId} rated: ${rating}`);
  }, []);

  const handleShareMessage = useCallback((message: Message) => {
    const shareText = `Agro Buddy: ${message.text}`;
    if (navigator.share) {
      navigator.share({
        title: 'Agro Buddy Response',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
    }
  }, []);

  // Export/Import functions
  const exportConversation = useCallback((conversationId: string) => {
    const conversation = conversations.find(conv => conv.id === conversationId);
    if (conversation) {
      const dataStr = JSON.stringify(conversation, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `agro-buddy-${conversation.title.replace(/\s+/g, '-').toLowerCase()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
  }, [conversations]);

  const exportAllData = useCallback(() => {
    const data = { conversations, settings };
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agro-buddy-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }, [conversations, settings]);

  const importData = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.conversations) {
          setConversations(data.conversations);
          if (data.conversations.length > 0) {
            selectConversation(data.conversations[0].id);
          }
        }
        if (data.settings) {
          setSettings(data.settings);
        }
      } catch (error) {
        console.error('Error importing data:', error);
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  }, [selectConversation]);

  const clearAllData = useCallback(() => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      setConversations([]);
      createNewConversation();
    }
  }, [createNewConversation]);

  // Update title based on first user message
  const updateConversationTitle = useCallback((userMessage: string) => {
    if (currentConversationId) {
      const conversation = conversations.find(conv => conv.id === currentConversationId);
      if (conversation && conversation.title === 'New Conversation') {
        const title = userMessage.length > 50 
          ? userMessage.substring(0, 50) + '...' 
          : userMessage;
        renameConversation(currentConversationId, title);
      }
    }
  }, [currentConversationId, conversations, renameConversation]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Update conversation title if it's a new conversation
    updateConversationTitle(text);

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = getAIResponse(text.trim(), settings.responseLength);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleQuickAction = (question: string) => {
    handleSendMessage(question);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        // In a real app, you'd send this to a speech-to-text service
        handleSendMessage("🎤 Voice message recorded (Speech-to-text would process this in a real implementation)");
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check your permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      setMediaRecorder(null);
      setIsRecording(false);
    }
  };

  const handleFileUpload = (file: File, type: 'image' | 'document') => {
    const fileMessage = type === 'image' 
      ? `📷 Image uploaded: ${file.name} (AI would analyze this image in a real implementation)`
      : `📄 Document uploaded: ${file.name} (AI would process this document in a real implementation)`;
    
    handleSendMessage(fileMessage);
    setShowMediaUpload(false);
  };

  const handleCameraCapture = (imageData: string) => {
    handleSendMessage("📸 Photo captured (AI would analyze this image for crop diseases, pests, or other farming issues in a real implementation)");
    setShowMediaUpload(false);
  };

  const currentConversation = conversations.find(conv => conv.id === currentConversationId);

  return (
    <div className={`flex h-screen ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onNewConversation={createNewConversation}
        onSelectConversation={selectConversation}
        onDeleteConversation={deleteConversation}
        onRenameConversation={renameConversation}
        onToggleSettings={() => setShowSettings(true)}
        onExportConversation={exportConversation}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-green-100 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="bg-green-500 p-2 rounded-full">
                <Leaf className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-green-800">Agro Buddy</h1>
                <p className="text-sm text-green-600">
                  {currentConversation?.title || 'Your AI Farming Assistant'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Toggle Fullscreen"
              >
                <Maximize2 className="h-5 w-5" />
              </button>
              <button
                onClick={createNewConversation}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="New Conversation"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <MessageBubble 
              key={message.id} 
              message={message}
              onCopy={handleCopy}
              onEdit={handleEditMessage}
              onDelete={handleDeleteMessage}
              onRegenerate={handleRegenerateResponse}
              onRate={handleRateMessage}
              onShare={handleShareMessage}
            />
          ))}
          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <QuickActions onQuickAction={handleQuickAction} />

        {/* Input Area */}
        <div className="bg-white border-t border-green-100 p-4">
          {showMediaUpload && (
            <MediaUpload
              onFileUpload={handleFileUpload}
              onCameraCapture={handleCameraCapture}
              onClose={() => setShowMediaUpload(false)}
            />
          )}
          <form onSubmit={handleSubmit} className="flex space-x-2">
            {/* Media Upload Button */}
            <button
              type="button"
              onClick={() => setShowMediaUpload(!showMediaUpload)}
              className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Paperclip className="h-5 w-5" />
            </button>

            {/* Voice Recording Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`px-3 py-2 rounded-lg transition-colors ${
                isRecording 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
              }`}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isRecording ? "Recording..." : "Ask me anything about farming..."}
              className="flex-1 px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={isRecording}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping || isRecording}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
          
          {isRecording && (
            <div className="mt-2 flex items-center justify-center space-x-2 text-red-600">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Recording... Click the mic button to stop</span>
            </div>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        onExportAllData={exportAllData}
        onImportData={importData}
        onClearAllData={clearAllData}
      />
    </div>
  );
};

export default ChatBot;