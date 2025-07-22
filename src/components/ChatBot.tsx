import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Leaf, Mic, Camera, Paperclip, MicOff, X, Menu, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import QuickActions from './QuickActions';
import MediaUpload from './MediaUpload';
import Sidebar from './Sidebar';
import SettingsModal from './SettingsModal';
import WelcomeScreen from './WelcomeScreen';
import CostCalculator from './CostCalculator';
import DiseaseIdentifier from './DiseaseIdentifier';
import KitchenGardenGuide from './KitchenGardenGuide';
import NotificationToast from './NotificationToast';
import { Message, Conversation, UserSettings } from '../types/chat';
import { getAIResponse } from '../utils/aiResponses';
import { analytics } from '../utils/analytics';
import { storage } from '../utils/storage';
import { NotificationManager } from '../utils/notifications';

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
  const [showCostCalculator, setShowCostCalculator] = useState(false);
  const [showDiseaseIdentifier, setShowDiseaseIdentifier] = useState(false);
  const [showKitchenGardenGuide, setShowKitchenGardenGuide] = useState(false);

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
    // Initialize storage migration
    try {
      storage.migrate();
    } catch (error) {
      console.error('Storage migration failed:', error);
      analytics.trackError(error as Error, 'storage_migration');
    }
    
    // Request notification permission
    NotificationManager.requestPermission().catch(error => {
      console.error('Notification permission request failed:', error);
    });
    
    try {
      // Clear all conversations for now
      storage.remove('conversations');
      storage.remove('current-conversation');
      
      const savedSettings = storage.get('settings');

      if (savedSettings) {
        setSettings(savedSettings);
      }

      // Always start with welcome screen
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([]);
    } catch (error) {
      console.error('Error loading saved data:', error);
      analytics.trackError(error as Error, 'data_loading');
      // Reset to clean state on error
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([]);
    }
    
    // Track app initialization
    analytics.track('app_initialized', 'system');
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    try {
      if (conversations.length > 0) {
        storage.set('conversations', conversations, { compress: true });
      }
    } catch (error) {
      console.error('Error saving conversations:', error);
      analytics.trackError(error as Error, 'conversation_save');
    }
  }, [conversations]);

  useEffect(() => {
    try {
      storage.set('settings', settings);
    } catch (error) {
      console.error('Error saving settings:', error);
      analytics.trackError(error as Error, 'settings_save');
    }
  }, [settings]);

  useEffect(() => {
    try {
      if (currentConversationId) {
        storage.set('current-conversation', currentConversationId);
      }
    } catch (error) {
      console.error('Error saving current conversation ID:', error);
      analytics.trackError(error as Error, 'current_conversation_save');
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
    analytics.trackConversationStart();
    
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
    if (confirm('Are you sure you want to delete this conversation?')) {
      analytics.track('conversation_deleted', 'data_management');
      
      setConversations(prev => prev.filter(conv => conv.id !== id));
      if (currentConversationId === id) {
        const remaining = conversations.filter(conv => conv.id !== id);
        if (remaining.length > 0) {
          selectConversation(remaining[0].id);
        } else {
          // Show welcome screen when no conversations exist
          setCurrentConversationId(null);
          setMessages([]);
        }
      }
    }
  }, [conversations, currentConversationId, selectConversation, createNewConversation]);

  const renameConversation = useCallback((id: string, newTitle: string) => {
    analytics.track('conversation_renamed', 'data_management');
    
    setConversations(prev => prev.map(conv => 
      conv.id === id ? { ...conv, title: newTitle, updatedAt: new Date() } : conv
    ));
  }, []);

  // Message actions
  const handleCopy = useCallback((text: string) => {
    analytics.trackFeatureUsed('copy_message');
    
    navigator.clipboard.writeText(text).then(() => {
      if (settings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Copied!',
          message: 'Text copied to clipboard',
          type: 'success',
          duration: 2000
        });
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
      analytics.track('message_deleted', 'data_management');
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

        try {
          const aiResponse = await getAIResponse(previousMessage.text, settings.responseLength, messages.slice(0, messageIndex - 1));
          const aiMessage: Message = {
            id: Date.now().toString(),
            text: aiResponse,
            sender: 'ai',
            timestamp: new Date(),
          };

          setMessages(prev => [...prev, aiMessage]);
          setIsTyping(false);
        } catch (error) {
          console.error('Error regenerating response:', error);
          const errorMessage: Message = {
            id: Date.now().toString(),
            text: "I'm having trouble generating a new response. Please try again!",
            sender: 'ai',
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, errorMessage]);
          setIsTyping(false);
        }
      }
    }
  }, [messages, settings.responseLength]);

  const handleRateMessage = useCallback((messageId: string, rating: 'up' | 'down') => {
    analytics.track('message_rated', 'feedback', { rating });
    
    if (settings.notifications) {
      NotificationManager.getInstance().show({
        title: 'Thank you!',
        message: `Your ${rating === 'up' ? 'positive' : 'negative'} feedback helps improve our responses`,
        type: 'success'
      });
    }
  }, [settings.notifications]);

  const handleShareMessage = useCallback((message: Message) => {
    analytics.trackFeatureUsed('share_message');
    
    const shareText = `Agro Buddy: ${message.text}`;
    if (navigator.share) {
      navigator.share({
        title: 'Agro Buddy Response',
        text: shareText,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        if (settings.notifications) {
          NotificationManager.getInstance().show({
            title: 'Shared!',
            message: 'Message copied to clipboard',
            type: 'success'
          });
        }
      });
    }
  }, [settings.notifications]);

  // Export/Import functions
  const exportConversation = useCallback((conversationId: string) => {
    analytics.trackExport('conversation');
    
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
      
      if (settings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Export Complete',
          message: 'Conversation exported successfully',
          type: 'success'
        });
      }
    }
  }, [conversations]);

  const exportAllData = useCallback(() => {
    analytics.trackExport('all_data');
    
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
    
    if (settings.notifications) {
      NotificationManager.getInstance().show({
        title: 'Backup Complete',
        message: 'All data exported successfully',
        type: 'success'
      });
    }
  }, [conversations, settings]);

  const importData = useCallback((file: File) => {
    analytics.track('data_import_started', 'data_management');
    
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
        
        analytics.trackImport(true);
        if (settings.notifications) {
          NotificationManager.getInstance().show({
            title: 'Import Complete',
            message: 'Data imported successfully',
            type: 'success'
          });
        }
      } catch (error) {
        analytics.trackImport(false);
        analytics.trackError(error as Error, 'data_import');
        
        NotificationManager.getInstance().show({
          title: 'Import Failed',
          message: 'Error importing data. Please check the file format.',
          type: 'error'
        });
      }
    };
    reader.readAsText(file);
  }, [selectConversation, settings.notifications]);

  const clearAllData = useCallback(() => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      analytics.track('data_cleared', 'data_management');
      
      storage.clear();
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([]);
      
      if (settings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Data Cleared',
          message: 'All data cleared successfully',
          type: 'success'
        });
      }
    }
  }, [settings.notifications]);

  // Update title based on first user message
  const updateConversationTitle = useCallback((userMessage: string) => {
    const conversationId = currentConversationId || Date.now().toString();
    if (conversationId) {
      const conversation = conversations.find(conv => conv.id === currentConversationId);
      if (conversation && conversation.title === 'New Conversation') {
        const title = userMessage.length > 50 
          ? userMessage.substring(0, 50) + '...' 
          : userMessage;
        renameConversation(conversationId, title);
      }
    }
  }, [currentConversationId, conversations, renameConversation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleSendMessage = async (text: string) => {
    if (!text || !text.trim()) return;
    
    const sanitizedText = text.trim().slice(0, 10000); // Limit message length

    // Create new conversation if none exists
    if (!currentConversationId) {
      const newConversation: Conversation = {
        id: Date.now().toString(),
        title: 'New Conversation',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setConversations(prev => [newConversation, ...prev]);
      setCurrentConversationId(newConversation.id);
      setMessages([]);
      
      // Continue with message sending in the same function call
      analytics.trackConversationStart();
    }

    // Get the current conversation ID (either existing or just created)
    const conversationId = currentConversationId || Date.now().toString();

    analytics.trackMessageSent(sanitizedText.length, sanitizedText.includes('📷') || sanitizedText.includes('📄') || sanitizedText.includes('🎤'));

    updateConversationTitle(sanitizedText);

    const userMessage: Message = {
      id: Date.now().toString(),
      text: sanitizedText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Use async AI response with Gemini
    try {
      const aiResponse = await getAIResponse(sanitizedText, settings.responseLength, messages);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting right now. Please try again in a moment!",
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };

  const handleQuickAction = (question: string) => {
    // If no conversation exists, we'll let handleSendMessage create one
    handleSendMessage(question);
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Media devices not supported');
      }
      
      analytics.trackFeatureUsed('voice_recording');
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        throw new Error('Audio recording not supported');
      }
      
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        try {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        } catch (error) {
          console.error('Error creating audio blob:', error);
          analytics.trackError(error as Error, 'audio_blob_creation');
        }
        handleSendMessage("🎤 Voice message recorded: 'How do I improve my crop yield?' (This is a simulated transcription - in a real app, this would be processed by speech-to-text)");
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      analytics.trackError(error as Error, 'microphone_access');
      
      NotificationManager.getInstance().show({
        title: 'Microphone Error',
        message: 'Unable to access microphone. Please check your permissions.',
        type: 'error'
      });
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
    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      NotificationManager.getInstance().show({
        title: 'File Too Large',
        message: 'Please select a file smaller than 10MB',
        type: 'error'
      });
      return;
    }
    
    // Validate file type
    const allowedTypes = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      document: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    };
    
    if (!allowedTypes[type].includes(file.type)) {
      NotificationManager.getInstance().show({
        title: 'Invalid File Type',
        message: `Please select a valid ${type} file`,
        type: 'error'
      });
      return;
    }
    
    analytics.trackFeatureUsed(`file_upload_${type}`);
    
    const sanitizedFileName = file.name.replace(/[<>:"/\\|?*]/g, '_');
    
    const fileMessage = type === 'image' 
      ? `📷 Image uploaded: ${sanitizedFileName} - I can see this appears to be a crop photo. Based on typical issues, I recommend checking for signs of disease, pest damage, or nutrient deficiencies. Can you describe what specific concerns you have about this plant?`
      : `📄 Document uploaded: ${sanitizedFileName} - I've received your document. If this is a soil test report, I can help interpret the results and recommend fertilization strategies. If it's another type of document, please let me know what specific questions you have about it.`;
    
    handleSendMessage(fileMessage);
    setShowMediaUpload(false);
  };

  const handleCameraCapture = (imageData: string) => {
    analytics.trackFeatureUsed('camera_capture');
    
    handleSendMessage("📸 Photo captured - I can see you've taken a photo of your crops. Based on common issues farmers face, I'd recommend looking for: leaf discoloration (nutrient deficiency), spots or lesions (disease), holes or damage (pests), or wilting (water stress). What specific symptoms are you noticing?");
    setShowMediaUpload(false);
  };

  const currentConversation = conversations.find(conv => conv.id === currentConversationId);

  return (
    <div className={`flex h-screen transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50' : ''} ${
      isDarkMode ? 'bg-slate-900' : 'bg-gray-50'
    } overflow-hidden`}>
      {/* Sidebar */}
      <div className={`${sidebarCollapsed ? 'hidden' : 'block'} lg:block fixed lg:relative inset-y-0 left-0 z-40 lg:z-auto transition-all duration-300`}>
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
      </div>
      
      {/* Overlay for mobile sidebar */}
      {!sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className={`backdrop-blur-xl border-b px-3 py-3 sm:px-4 sm:py-4 transition-all duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/90 border-slate-700/50 shadow-2xl' 
            : 'bg-white/90 border-slate-200/50 shadow-xl'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={`lg:hidden p-1.5 sm:p-2 rounded-xl transition-all duration-200 flex-shrink-0 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <div className="bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 p-1.5 sm:p-2.5 rounded-2xl shadow-xl flex-shrink-0 animate-pulse">
                <Leaf className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className={`text-xl sm:text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
                  isDarkMode 
                    ? 'from-blue-400 via-purple-400 to-indigo-400' 
                    : 'from-blue-600 via-purple-600 to-indigo-600'
                } hidden sm:block`}>
                  Agro Bro
                </h1>
                <h1 className={`text-lg sm:text-xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
                  isDarkMode 
                    ? 'from-blue-400 via-purple-400 to-indigo-400' 
                    : 'from-blue-600 via-purple-600 to-indigo-600'
                } sm:hidden`}>
                  Agro Bro
                </h1>
                <p className={`text-xs sm:text-sm truncate ${
                  isDarkMode ? 'text-slate-400' : 'text-gray-500'
                }`}>
                  {currentConversation?.title || 'Your AI Farming Assistant'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-1.5 sm:p-2.5 rounded-xl transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4 sm:h-5 sm:w-5" /> : <Maximize2 className="h-4 w-4 sm:h-5 sm:w-5" />}
              </button>
              <button
                onClick={createNewConversation}
                className={`p-1.5 sm:p-2.5 rounded-xl transition-all duration-200 ${
                  isDarkMode
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                title="New Conversation"
              >
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        {currentConversationId && messages.length > 0 ? (
          <div className={`flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 transition-all duration-300 ${
            isDarkMode 
              ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
              : 'bg-gradient-to-br from-slate-50 via-white to-blue-50'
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
        ) : (
          <WelcomeScreen 
            onQuickAction={handleQuickAction} 
            onOpenCostCalculator={() => setShowCostCalculator(true)}
            onOpenDiseaseIdentifier={() => setShowDiseaseIdentifier(true)}
            onOpenKitchenGardenGuide={() => setShowKitchenGardenGuide(true)}
            isDarkMode={isDarkMode} 
          />
        )}

        {/* Quick Actions */}
        {currentConversationId && messages.length > 0 && (
          <QuickActions onQuickAction={handleQuickAction} isDarkMode={isDarkMode} />
        )}

        {/* Input Area */}
        <div className={`backdrop-blur-xl border-t p-3 sm:p-4 transition-all duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/90 border-slate-700/50' 
            : 'bg-white/90 border-slate-200/50'
        }`}>
          {showMediaUpload && (
            <MediaUpload
              onFileUpload={handleFileUpload}
              onCameraCapture={handleCameraCapture}
              onClose={() => setShowMediaUpload(false)}
              isDarkMode={isDarkMode}
            />
          )}
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
            {/* Mobile: Buttons row */}
            <div className="flex space-x-3 sm:hidden">
              {/* Media Upload Button */}
              <button
                type="button"
                onClick={() => setShowMediaUpload(!showMediaUpload)}
                className={`flex-1 px-4 py-3 rounded-2xl transition-all duration-200 hover:scale-105 ${
                  showMediaUpload
                    ? isDarkMode
                      ? 'bg-blue-900/50 text-blue-300 shadow-xl border border-blue-700/50'
                      : 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200'
                    : isDarkMode
                      ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white backdrop-blur-sm'
                      : 'bg-slate-100/50 text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 backdrop-blur-sm'
                }`}
              >
                <Paperclip className="h-5 w-5 mx-auto" />
              </button>

              {/* Voice Recording Button */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`flex-1 px-4 py-3 rounded-2xl transition-all duration-200 hover:scale-105 ${
                  isRecording 
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 shadow-xl animate-pulse' 
                    : isDarkMode
                      ? 'bg-gradient-to-r from-purple-900/50 to-blue-900/50 text-purple-300 hover:from-purple-800/50 hover:to-blue-800/50 backdrop-blur-sm border border-purple-700/50'
                      : 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-600 hover:from-purple-200 hover:to-blue-200 border border-purple-200'
                }`}
              >
                {isRecording ? <MicOff className="h-5 w-5 mx-auto" /> : <Mic className="h-5 w-5 mx-auto" />}
              </button>
            </div>

            {/* Desktop: Inline buttons */}
            <div className="hidden sm:flex sm:space-x-3">
              {/* Media Upload Button */}
              <button
                type="button"
                onClick={() => setShowMediaUpload(!showMediaUpload)}
                className={`px-4 py-3 rounded-2xl transition-all duration-200 hover:scale-105 ${
                  showMediaUpload
                    ? isDarkMode
                      ? 'bg-blue-900/50 text-blue-300 shadow-xl border border-blue-700/50'
                      : 'bg-blue-100 text-blue-700 shadow-lg border border-blue-200'
                    : isDarkMode
                      ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white backdrop-blur-sm'
                      : 'bg-slate-100/50 text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 backdrop-blur-sm'
                }`}
              >
                <Paperclip className="h-5 w-5" />
              </button>

              {/* Voice Recording Button */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`px-4 py-3 rounded-2xl transition-all duration-200 hover:scale-105 ${
                  isRecording 
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 shadow-xl animate-pulse' 
                    : isDarkMode
                      ? 'bg-gradient-to-r from-purple-900/50 to-blue-900/50 text-purple-300 hover:from-purple-800/50 hover:to-blue-800/50 backdrop-blur-sm border border-purple-700/50'
                      : 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-600 hover:from-purple-200 hover:to-blue-200 border border-purple-200'
                }`}
              >
                {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            </div>

            {/* Input and Send Button Row */}
            <div className="flex space-x-3 flex-1">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isRecording ? "Recording..." : "Ask me anything about farming..."}
                className={`flex-1 px-4 sm:px-6 py-3 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base backdrop-blur-sm ${
                  isDarkMode
                    ? 'bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 shadow-xl'
                    : 'bg-white/50 border-slate-200/50 text-slate-900 placeholder-slate-500 shadow-lg'
                }`}
                disabled={isRecording}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping || isRecording}
                className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white px-4 sm:px-6 py-3 rounded-2xl hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none flex-shrink-0"
              >
                <Send className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </form>
          
          {/* Remove old form structure */}
          <form onSubmit={handleSubmit} className="hidden">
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
            <div className={`mt-3 flex items-center justify-center space-x-2 text-sm sm:text-base ${
              isDarkMode ? 'text-red-400' : 'text-red-600'
            }`}>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-medium">Recording... Click the mic button to stop</span>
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
      
      {/* Notification Toast */}
      <NotificationToast isDarkMode={isDarkMode} />
      
      {/* Cost Calculator Modal */}
      {showCostCalculator && (
        <CostCalculator
          onClose={() => setShowCostCalculator(false)}
          isDarkMode={isDarkMode}
        />
      )}
      
      {/* Disease Identifier Modal */}
      {showDiseaseIdentifier && (
        <DiseaseIdentifier
          onClose={() => setShowDiseaseIdentifier(false)}
          isDarkMode={isDarkMode}
        />
      )}
      
      {/* Kitchen Garden Guide Modal */}
      {showKitchenGardenGuide && (
        <KitchenGardenGuide
          onClose={() => setShowKitchenGardenGuide(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

export default ChatBot;