import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Leaf, Mic, Camera, Paperclip, MicOff, X, Menu, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import QuickActions from './QuickActions';
import MediaUpload from './MediaUpload';
import Sidebar from './Sidebar';
import SettingsModal from './SettingsModal';
import { Message, Conversation, UserSettings } from '../types/chat';
import { getAIResponse } from '../utils/aiResponses';

const ChatBot: React.FC = () => {
  // Settings - must be declared first
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    language: 'en',
    notifications: true,
    autoSave: true,
    responseLength: 'medium'
  });
  
  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(false);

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

  // Update dark mode when settings change
  useEffect(() => {
    const updateDarkMode = () => {
      if (settings.theme === 'dark') {
        setIsDarkMode(true);
      } else if (settings.theme === 'light') {
        setIsDarkMode(false);
      } else if (settings.theme === 'auto') {
        setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
    };

    updateDarkMode();

    // Listen for system theme changes when in auto mode
    if (settings.theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => updateDarkMode();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [settings.theme]);

  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedConversations = localStorage.getItem('agro-buddy-conversations');
    const savedSettings = localStorage.getItem('agro-buddy-settings');
    const savedCurrentId = localStorage.getItem('agro-buddy-current-conversation');

    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }

    if (savedConversations) {
      try {
        const parsedConversations = JSON.parse(savedConversations).map((conv: any) => ({
          ...conv,
          createdAt: new Date(conv.createdAt),
          updatedAt: new Date(conv.updatedAt),
          messages: conv.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        setConversations(parsedConversations);
        
        if (savedCurrentId && parsedConversations.find((c: Conversation) => c.id === savedCurrentId)) {
          setCurrentConversationId(savedCurrentId);
          const currentConv = parsedConversations.find((c: Conversation) => c.id === savedCurrentId);
          if (currentConv) {
            setMessages(currentConv.messages);
          }
        } else if (parsedConversations.length > 0) {
          setCurrentConversationId(parsedConversations[0].id);
          setMessages(parsedConversations[0].messages);
        }
      } catch (error) {
        console.error('Error loading conversations:', error);
        initializeWelcomeConversation();
      }
    } else {
      initializeWelcomeConversation();
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem('agro-buddy-conversations', JSON.stringify(conversations));
    }
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('agro-buddy-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (currentConversationId) {
      localStorage.setItem('agro-buddy-current-conversation', currentConversationId);
    }
  }, [currentConversationId]);

  const initializeWelcomeConversation = () => {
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
  };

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
    if (conversations.length <= 1) {
      alert("You can't delete the last conversation. Create a new one first.");
      return;
    }

    if (confirm('Are you sure you want to delete this conversation?')) {
      setConversations(prev => prev.filter(conv => conv.id !== id));
      if (currentConversationId === id) {
        const remaining = conversations.filter(conv => conv.id !== id);
        if (remaining.length > 0) {
          selectConversation(remaining[0].id);
        } else {
          createNewConversation();
        }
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
    navigator.clipboard.writeText(text).then(() => {
      if (settings.notifications) {
        console.log('Text copied to clipboard');
      }
    });
  }, [settings.notifications]);

  const handleEditMessage = useCallback((messageId: string, newText: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, text: newText, isEdited: true, originalText: msg.originalText || msg.text }
        : msg
    ));
  }, []);

  const handleDeleteMessage = useCallback((messageId: string) => {
    if (confirm('Are you sure you want to delete this message?')) {
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
    }
  }, []);

  const handleRegenerateResponse = useCallback(async (messageId: string) => {
    const messageIndex = messages.findIndex(msg => msg.id === messageId);
    if (messageIndex > 0) {
      const previousMessage = messages[messageIndex - 1];
      if (previousMessage.sender === 'user') {
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
        setIsTyping(true);

        setTimeout(() => {
          const aiResponse = getAIResponse(previousMessage.text, settings.responseLength);
          const aiMessage: Message = {
            id: Date.now().toString(),
            text: aiResponse,
            sender: 'ai',
            timestamp: new Date(),
          };

          setMessages(prev => [...prev, aiMessage]);
          setIsTyping(false);
        }, 1000 + Math.random() * 2000);
      }
    }
  }, [messages, settings.responseLength]);

  const handleRateMessage = useCallback((messageId: string, rating: 'up' | 'down') => {
    console.log(`Message ${messageId} rated: ${rating}`);
    if (settings.notifications) {
      alert(`Thank you for rating this response ${rating === 'up' ? 'positively' : 'negatively'}!`);
    }
  }, [settings.notifications]);

  const handleShareMessage = useCallback((message: Message) => {
    const shareText = `Agro Buddy: ${message.text}`;
    if (navigator.share) {
      navigator.share({
        title: 'Agro Buddy Response',
        text: shareText,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        if (settings.notifications) {
          alert('Message copied to clipboard!');
        }
      });
    }
  }, [settings.notifications]);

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
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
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
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [conversations, settings]);

  const importData = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.conversations) {
          const importedConversations = data.conversations.map((conv: any) => ({
            ...conv,
            createdAt: new Date(conv.createdAt),
            updatedAt: new Date(conv.updatedAt),
            messages: conv.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }))
          }));
          setConversations(importedConversations);
          if (importedConversations.length > 0) {
            selectConversation(importedConversations[0].id);
          }
        }
        if (data.settings) {
          setSettings(data.settings);
        }
        if (settings.notifications) {
          alert('Data imported successfully!');
        }
      } catch (error) {
        console.error('Error importing data:', error);
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  }, [selectConversation, settings.notifications]);

  const clearAllData = useCallback(() => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('agro-buddy-conversations');
      localStorage.removeItem('agro-buddy-current-conversation');
      setConversations([]);
      createNewConversation();
      if (settings.notifications) {
        alert('All data cleared successfully!');
      }
    }
  }, [createNewConversation, settings.notifications]);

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
        handleSendMessage("🎤 Voice message recorded: 'How do I improve my crop yield?' (This is a simulated transcription - in a real app, this would be processed by speech-to-text)");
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
      ? `📷 Image uploaded: ${file.name} - I can see this appears to be a crop photo. Based on typical issues, I recommend checking for signs of disease, pest damage, or nutrient deficiencies. Can you describe what specific concerns you have about this plant?`
      : `📄 Document uploaded: ${file.name} - I've received your document. If this is a soil test report, I can help interpret the results and recommend fertilization strategies. If it's another type of document, please let me know what specific questions you have about it.`;
    
    handleSendMessage(fileMessage);
    setShowMediaUpload(false);
  };

  const handleCameraCapture = (imageData: string) => {
    handleSendMessage("📸 Photo captured - I can see you've taken a photo of your crops. Based on common issues farmers face, I'd recommend looking for: leaf discoloration (nutrient deficiency), spots or lesions (disease), holes or damage (pests), or wilting (water stress). What specific symptoms are you noticing?");
    setShowMediaUpload(false);
  };

  const currentConversation = conversations.find(conv => conv.id === currentConversationId);

  return (
    <div className={`flex h-screen transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50' : ''} ${
      isDarkMode ? 'bg-slate-900' : 'bg-gray-50'
    }`}>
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
        isDarkMode={isDarkMode}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className={`backdrop-blur-sm border-b p-4 transition-all duration-300 ${
          isDarkMode 
            ? 'bg-slate-800/80 border-slate-700 shadow-lg' 
            : 'bg-white/80 border-gray-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={`lg:hidden p-2 rounded-xl transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-2.5 rounded-xl shadow-lg">
                <Leaf className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
                  isDarkMode 
                    ? 'from-emerald-400 to-green-400' 
                    : 'from-emerald-600 to-green-600'
                }`}>
                  Agro Buddy
                </h1>
                <p className={`text-sm ${
                  isDarkMode ? 'text-slate-400' : 'text-gray-500'
                }`}>
                  {currentConversation?.title || 'Your AI Farming Assistant'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
              </button>
              <button
                onClick={createNewConversation}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                title="New Conversation"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className={`flex-1 overflow-y-auto p-6 space-y-4 transition-all duration-300 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
            : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'
        }`}>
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
              isDarkMode={isDarkMode}
            />
          ))}
          {isTyping && <TypingIndicator isDarkMode={isDarkMode} />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <QuickActions onQuickAction={handleQuickAction} isDarkMode={isDarkMode} />

        {/* Input Area */}
        <div className={`backdrop-blur-sm border-t p-4 transition-all duration-300 ${
          isDarkMode 
            ? 'bg-slate-800/80 border-slate-700' 
            : 'bg-white/80 border-gray-200'
        }`}>
          {showMediaUpload && (
            <MediaUpload
              onFileUpload={handleFileUpload}
              onCameraCapture={handleCameraCapture}
              onClose={() => setShowMediaUpload(false)}
              isDarkMode={isDarkMode}
            />
          )}
          <form onSubmit={handleSubmit} className="flex space-x-3">
            {/* Media Upload Button */}
            <button
              type="button"
              onClick={() => setShowMediaUpload(!showMediaUpload)}
              className={`px-4 py-3 rounded-xl transition-all duration-200 ${
                showMediaUpload
                  ? isDarkMode
                    ? 'bg-emerald-900 text-emerald-300 shadow-lg'
                    : 'bg-emerald-100 text-emerald-700 shadow-md'
                  : isDarkMode
                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
              }`}
            >
              <Paperclip className="h-5 w-5" />
            </button>

            {/* Voice Recording Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`px-4 py-3 rounded-xl transition-all duration-200 ${
                isRecording 
                  ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg animate-pulse' 
                  : isDarkMode
                    ? 'bg-blue-900 text-blue-300 hover:bg-blue-800 hover:text-blue-200'
                    : 'bg-blue-100 text-blue-600 hover:bg-blue-200 hover:text-blue-700'
              }`}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isRecording ? "Recording..." : "Ask me anything about farming..."}
              className={`flex-1 px-6 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 ${
                isDarkMode
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 shadow-inner'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-500 shadow-sm'
              }`}
              disabled={isRecording}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping || isRecording}
              className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-emerald-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
          
          {isRecording && (
            <div className={`mt-3 flex items-center justify-center space-x-2 ${
              isDarkMode ? 'text-red-400' : 'text-red-600'
            }`}>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Recording... Click the mic button to stop</span>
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
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export default ChatBot;