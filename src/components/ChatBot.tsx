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
import { translationService, supportedLanguages } from '../utils/translations';

const ChatBot: React.FC = () => {
  // Settings - must be declared first
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    language: 'hi', // Default to Hindi for Indian users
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
    // Set translation service language
    translationService.setLanguage(settings.language);
    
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
  }, [settings.theme, settings.language]);

  // Apply dark mode class to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Set document direction for RTL languages
    const languageConfig = supportedLanguages.find(lang => lang.code === settings.language);
    if (languageConfig?.rtl) {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [isDarkMode, settings.language]);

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
        translationService.setLanguage(savedSettings.language || 'hi');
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
    const t = translationService.t;
    const welcomeConversation: Conversation = {
      id: 'welcome',
      title: t('welcomeTitle'),
      messages: [
        {
          id: '1',
          text: getWelcomeMessage(settings.language),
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

  const getWelcomeMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "Hello! I'm Agro Bro, your AI farming assistant. I'm here to help you with crops, livestock, weather, pest management, and all your farming questions. How can I assist you today?",
      hi: "नमस्ते! मैं एग्रो ब्रो हूं, आपका AI कृषि सहायक। मैं यहां हूं आपकी फसलों, पशुधन, मौसम, कीट प्रबंधन और सभी कृषि प्रश्नों में मदद करने के लिए। आज मैं आपकी कैसे सहायता कर सकता हूं?",
      bn: "নমস্কার! আমি এগ্রো ব্রো, আপনার AI কৃষি সহায়ক। আমি এখানে আছি আপনার ফসল, পশুধন, আবহাওয়া, কীটপতঙ্গ ব্যবস্থাপনা এবং সমস্ত কৃষি প্রশ্নে সাহায্য করতে। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
      te: "నమస్కారం! నేను అగ్రో బ్రో, మీ AI వ్యవసాయ సహాయకుడు. మీ పంటలు, పశువులు, వాతావరణం, కీటకాల నిర్వహణ మరియు అన్ని వ్యవసాయ ప్రశ్నలలో సహాయం చేయడానికి నేను ఇక్కడ ఉన్నాను. ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
      ta: "வணக்கம்! நான் அக்ரோ ப்ரோ, உங்கள் AI விவசாய உதவியாளர். உங்கள் பயிர்கள், கால்நடைகள், வானிலை, பூச்சி மேலாண்மை மற்றும் அனைத்து விவசாய கேள்விகளிலும் உதவ நான் இங்கே இருக்கிறேன். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
      mr: "नमस्कार! मी एग्रो ब्रो आहे, तुमचा AI शेती सहाय्यक. तुमच्या पिकांमध्ये, पशुधनामध्ये, हवामानामध्ये, कीड व्यवस्थापनामध्ये आणि सर्व शेती प्रश्नांमध्ये मदत करण्यासाठी मी येथे आहे. आज मी तुम्हाला कशी मदत करू शकतो?",
      gu: "નમસ્તે! હું એગ્રો બ્રો છું, તમારો AI ખેતી સહાયક. તમારા પાક, પશુધન, હવામાન, જંતુ વ્યવસ્થાપન અને તમામ ખેતી પ્રશ્નોમાં મદદ કરવા માટે હું અહીં છું. આજે હું તમારી કેવી રીતે મદદ કરી શકું?"
    };
    
    return messages[language] || messages['en'];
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
    const t = translationService.t;
    analytics.trackConversationStart();
    
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: t('newConversation'),
      messages: [
        {
          id: Date.now().toString(),
          text: getReadyMessage(settings.language),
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
  }, [settings.language]);

  const getReadyMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "Hello! I'm ready to help you with your farming questions. What would you like to know?",
      hi: "नमस्ते! मैं आपके कृषि प्रश्नों में मदद करने के लिए तैयार हूं। आप क्या जानना चाहते हैं?",
      bn: "নমস্কার! আমি আপনার কৃষি প্রশ্নে সাহায্য করতে প্রস্তুত। আপনি কী জানতে চান?",
      te: "నమస్కారం! మీ వ్యవసాయ ప్రశ్నలలో సహాయం చేయడానికి నేను సిద్ధంగా ఉన్నాను. మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?",
      ta: "வணக்கம்! உங்கள் விவசாய கேள்விகளுக்கு உதவ நான் தயாராக இருக்கிறேன். நீங்கள் என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?",
      mr: "नमस्कार! तुमच्या शेती प्रश्नांमध्ये मदत करण्यासाठी मी तयार आहे. तुम्हाला काय जाणून घ्यायचे आहे?",
      gu: "નમસ્તે! તમારા ખેતી પ્રશ્નોમાં મદદ કરવા માટે હું તૈયાર છું. તમે શું જાણવા માંગો છો?"
    };
    
    return messages[language] || messages['en'];
  };

  const selectConversation = useCallback((id: string) => {
    const conversation = conversations.find(conv => conv.id === id);
    if (conversation) {
      setCurrentConversationId(id);
      setMessages(conversation.messages);
    }
  }, [conversations]);

  const deleteConversation = useCallback((id: string) => {
    const t = translationService.t;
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
  }, [conversations, currentConversationId, selectConversation]);

  const renameConversation = useCallback((id: string, newTitle: string) => {
    analytics.track('conversation_renamed', 'data_management');
    
    setConversations(prev => prev.map(conv => 
      conv.id === id ? { ...conv, title: newTitle, updatedAt: new Date() } : conv
    ));
  }, []);

  // Message actions
  const handleCopy = useCallback((text: string) => {
    const t = translationService.t;
    analytics.trackFeatureUsed('copy_message');
    
    navigator.clipboard.writeText(text).then(() => {
      if (settings.notifications) {
        NotificationManager.getInstance().show({
          title: t('copied'),
          message: t('textCopied'),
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
          const aiResponse = await getAIResponse(previousMessage.text, settings.responseLength, messages.slice(0, messageIndex - 1), settings.language);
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
          const errorText = getErrorMessage(settings.language);
          const errorMessage: Message = {
            id: Date.now().toString(),
            text: errorText,
            sender: 'ai',
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, errorMessage]);
          setIsTyping(false);
        }
      }
    }
  }, [messages, settings.responseLength, settings.language]);

  const getErrorMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "I'm having trouble generating a new response. Please try again!",
      hi: "मुझे नया जवाब बनाने में परेशानी हो रही है। कृपया फिर से कोशिश करें!",
      bn: "আমার নতুন উত্তর তৈরি করতে সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন!",
      te: "నాకు కొత్త సమాధానం రూపొందించడంలో ఇబ్బంది ఉంది. దయచేసి మళ్లీ ప్రయత్నించండి!",
      ta: "எனக்கு புதிய பதில் உருவாக்குவதில் சிக்கல் உள்ளது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்!",
      mr: "मला नवीन उत्तर तयार करण्यात अडचण येत आहे. कृपया पुन्हा प्रयत्न करा!",
      gu: "મને નવો જવાબ બનાવવામાં મુશ્કેલી આવી રહી છે. કૃપા કરીને ફરીથી પ્રયાસ કરો!"
    };
    
    return messages[language] || messages['en'];
  };

  const handleRateMessage = useCallback((messageId: string, rating: 'up' | 'down') => {
    const t = translationService.t;
    analytics.track('message_rated', 'feedback', { rating });
    
    if (settings.notifications) {
      NotificationManager.getInstance().show({
        title: getThankYouMessage(settings.language),
        message: getFeedbackMessage(settings.language, rating),
        type: 'success'
      });
    }
  }, [settings.notifications, settings.language]);

  const getThankYouMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Thank you!',
      hi: 'धन्यवाद!',
      bn: 'ধন্যবাদ!',
      te: 'ధన్యవాదాలు!',
      ta: 'நன்றி!',
      mr: 'धन्यवाद!',
      gu: 'આભાર!'
    };
    
    return messages[language] || messages['en'];
  };

  const getFeedbackMessage = (language: string, rating: 'up' | 'down'): string => {
    const messages: Record<string, Record<string, string>> = {
      en: {
        up: 'Your positive feedback helps improve our responses',
        down: 'Your negative feedback helps improve our responses'
      },
      hi: {
        up: 'आपकी सकारात्मक प्रतिक्रिया हमारे जवाबों को बेहतर बनाने में मदद करती है',
        down: 'आपकी नकारात्मक प्रतिक्रिया हमारे जवाबों को बेहतर बनाने में मदद करती है'
      },
      bn: {
        up: 'আপনার ইতিবাচক মতামত আমাদের উত্তর উন্নত করতে সাহায্য করে',
        down: 'আপনার নেতিবাচক মতামত আমাদের উত্তর উন্নত করতে সাহায্য করে'
      }
    };
    
    return messages[language]?.[rating] || messages['en'][rating];
  };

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
            title: getSharedMessage(settings.language),
            message: getMessageCopiedText(settings.language),
            type: 'success'
          });
        }
      });
    }
  }, [settings.notifications, settings.language]);

  const getSharedMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Shared!',
      hi: 'साझा किया गया!',
      bn: 'শেয়ার করা হয়েছে!',
      te: 'భాగస్వామ్యం చేయబడింది!',
      ta: 'பகிரப்பட்டது!',
      mr: 'सामायिक केले!',
      gu: 'શેર કર્યું!'
    };
    
    return messages[language] || messages['en'];
  };

  const getMessageCopiedText = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Message copied to clipboard',
      hi: 'संदेश क्लिपबोर्ड में कॉपी हो गया',
      bn: 'বার্তা ক্লিপবোর্ডে কপি হয়েছে',
      te: 'సందేశం క్లిప్‌బోర్డ్‌కు కాపీ చేయబడింది',
      ta: 'செய்தி கிளிப்போர்டுக்கு நகலெடுக்கப்பட்டது',
      mr: 'संदेश क्लिपबोर्डवर कॉपी झाला',
      gu: 'સંદેશ ક્લિપબોર્ડમાં કૉપિ થયો'
    };
    
    return messages[language] || messages['en'];
  };

  // Export/Import functions
  const exportConversation = useCallback((conversationId: string) => {
    const t = translationService.t;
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
          title: t('exportComplete'),
          message: t('conversationExported'),
          type: 'success'
        });
      }
    }
  }, [conversations, settings.notifications]);

  const exportAllData = useCallback(() => {
    const t = translationService.t;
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
        title: getBackupCompleteMessage(settings.language),
        message: getAllDataExportedMessage(settings.language),
        type: 'success'
      });
    }
  }, [conversations, settings]);

  const getBackupCompleteMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Backup Complete',
      hi: 'बैकअप पूर्ण',
      bn: 'ব্যাকআপ সম্পূর্ণ',
      te: 'బ్యాకప్ పూర్తయింది',
      ta: 'காப்புப்பிரதி முடிந்தது',
      mr: 'बॅकअप पूर्ण',
      gu: 'બેકઅપ પૂર્ણ'
    };
    
    return messages[language] || messages['en'];
  };

  const getAllDataExportedMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'All data exported successfully',
      hi: 'सभी डेटा सफलतापूर्वक निर्यात किया गया',
      bn: 'সমস্ত ডেটা সফলভাবে রপ্তানি করা হয়েছে',
      te: 'అన్ని డేటా విజయవంతంగా ఎగుమతి చేయబడింది',
      ta: 'அனைத்து தரவும் வெற்றிகரமாக ஏற்றுமதி செய்யப்பட்டது',
      mr: 'सर्व डेटा यशस्वीरित्या निर्यात केला',
      gu: 'બધો ડેટા સફળતાપૂર્વક નિકાસ કરવામાં આવ્યો'
    };
    
    return messages[language] || messages['en'];
  };

  const importData = useCallback((file: File) => {
    const t = translationService.t;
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
          translationService.setLanguage(data.settings.language || 'hi');
        }
        
        analytics.trackImport(true);
        if (settings.notifications) {
          NotificationManager.getInstance().show({
            title: t('importComplete'),
            message: t('dataImported'),
            type: 'success'
          });
        }
      } catch (error) {
        analytics.trackImport(false);
        analytics.trackError(error as Error, 'data_import');
        
        NotificationManager.getInstance().show({
          title: t('importFailed'),
          message: t('invalidFileFormat'),
          type: 'error'
        });
      }
    };
    reader.readAsText(file);
  }, [selectConversation, settings.notifications]);

  const clearAllData = useCallback(() => {
    const t = translationService.t;
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      analytics.track('data_cleared', 'data_management');
      
      storage.clear();
      setConversations([]);
      setCurrentConversationId(null);
      setMessages([]);
      
      if (settings.notifications) {
        NotificationManager.getInstance().show({
          title: t('dataCleared'),
          message: t('allDataCleared'),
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
      if (conversation && (conversation.title === 'New Conversation' || conversation.title === translationService.t('newConversation'))) {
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
      const t = translationService.t;
      const newConversation: Conversation = {
        id: Date.now().toString(),
        title: t('newConversation'),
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
      const aiResponse = await getAIResponse(sanitizedText, settings.responseLength, messages, settings.language);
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
      const errorText = getConnectionErrorMessage(settings.language);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: errorText,
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    }
  };

  const getConnectionErrorMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "I'm having trouble connecting right now. Please try again in a moment!",
      hi: "मुझे अभी कनेक्ट करने में परेशानी हो रही है। कृपया एक क्षण में फिर से कोशिश करें!",
      bn: "আমার এখন কানেক্ট করতে সমস্যা হচ্ছে। অনুগ্রহ করে একটু পরে আবার চেষ্টা করুন!",
      te: "నాకు ఇప్పుడు కనెక్ట్ అవ్వడంలో సమస్య ఉంది. దయచేసి కొద్దిసేపటికి మళ్లీ ప్రయత్నించండి!",
      ta: "எனக்கு இப்போது இணைப்பதில் சிக்கல் உள்ளது. தயவுசெய்து சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்!",
      mr: "मला आत्ता कनेक्ट करण्यात अडचण येत आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा!",
      gu: "મને અત્યારે કનેક્ટ કરવામાં મુશ્કેલી આવી રહી છે. કૃપા કરીને થોડી વારમાં ફરીથી પ્રયાસ કરો!"
    };
    
    return messages[language] || messages['en'];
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
        handleSendMessage(getVoiceRecordedMessage(settings.language));
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      analytics.trackError(error as Error, 'microphone_access');
      
      NotificationManager.getInstance().show({
        title: getMicrophoneErrorTitle(settings.language),
        message: getMicrophoneErrorMessage(settings.language),
        type: 'error'
      });
    }
  };

  const getVoiceRecordedMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "🎤 Voice message recorded: 'How do I improve my crop yield?' (This is a simulated transcription - in a real app, this would be processed by speech-to-text)",
      hi: "🎤 वॉइस मैसेज रिकॉर्ड किया गया: 'मैं अपनी फसल की पैदावार कैसे बढ़ाऊं?' (यह एक सिमुलेटेड ट्रांसक्रिप्शन है - वास्तविक ऐप में यह स्पीच-टू-टेक्स्ट द्वारा प्रोसेस किया जाएगा)",
      bn: "🎤 ভয়েস মেসেজ রেকর্ড করা হয়েছে: 'আমি কীভাবে আমার ফসলের ফলন বাড়াবো?' (এটি একটি সিমুলেটেড ট্রান্সক্রিপশন - প্রকৃত অ্যাপে এটি স্পিচ-টু-টেক্সট দ্বারা প্রক্রিয়া করা হবে)",
      te: "🎤 వాయిస్ మెసేజ్ రికార్డ్ చేయబడింది: 'నేను నా పంట దిగుబడిని ఎలా మెరుగుపరచాలి?' (ఇది ఒక సిమ్యులేటెడ్ ట్రాన్స్‌క్రిప్షన్ - నిజమైన యాప్‌లో ఇది స్పీచ్-టు-టెక్స్ట్ ద్వారా ప్రాసెస్ చేయబడుతుంది)",
      ta: "🎤 குரல் செய்தி பதிவு செய்யப்பட்டது: 'நான் எனது பயிர் விளைச்சலை எவ்வாறு மேம்படுத்துவது?' (இது ஒரு உருவகப்படுத்தப்பட்ட டிரான்ஸ்கிரிப்ஷன் - உண்மையான பயன்பாட்டில் இது பேச்சு-க்கு-உரை மூலம் செயலாக்கப்படும்)",
      mr: "🎤 व्हॉइस मेसेज रेकॉर्ड केला: 'मी माझ्या पिकाचे उत्पादन कसे वाढवू?' (हे एक सिम्युलेटेड ट्रान्सक्रिप्शन आहे - वास्तविक अॅपमध्ये हे स्पीच-टू-टेक्स्टद्वारे प्रक्रिया केले जाईल)",
      gu: "🎤 વૉઇસ મેસેજ રેકૉર્ડ કરવામાં આવ્યો: 'હું મારા પાકની ઉપજ કેવી રીતે સુધારી શકું?' (આ એક સિમ્યુલેટેડ ટ્રાન્સક્રિપ્શન છે - વાસ્તવિક એપ્લિકેશનમાં આ સ્પીચ-ટુ-ટેક્સ્ટ દ્વારા પ્રોસેસ કરવામાં આવશે)"
    };
    
    return messages[language] || messages['en'];
  };

  const getMicrophoneErrorTitle = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Microphone Error',
      hi: 'माइक्रोफोन त्रुटि',
      bn: 'মাইক্রোফোন ত্রুটি',
      te: 'మైక్రోఫోన్ లోపం',
      ta: 'மைக்ரோஃபோன் பிழை',
      mr: 'मायक्रोफोन त्रुटी',
      gu: 'માઇક્રોફોન ભૂલ'
    };
    
    return messages[language] || messages['en'];
  };

  const getMicrophoneErrorMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Unable to access microphone. Please check your permissions.',
      hi: 'माइक्रोफोन तक पहुंच नहीं मिल सकी। कृपया अपनी अनुमतियां जांचें।',
      bn: 'মাইক্রোফোন অ্যাক্সেস করতে অক্ষম। অনুগ্রহ করে আপনার অনুমতি পরীক্ষা করুন।',
      te: 'మైక్రోఫోన్‌ను యాక్సెస్ చేయలేకపోయింది. దయచేసి మీ అనుమతులను తనిఖీ చేయండి.',
      ta: 'மைக்ரோஃபோனை அணுக முடியவில்லை. தயவுசெய்து உங்கள் அனுமதிகளைச் சரிபார்க்கவும்.',
      mr: 'मायक्रोफोनमध्ये प्रवेश करू शकत नाही. कृपया तुमच्या परवानग्या तपासा.',
      gu: 'માઇક્રોફોનને એક્સેસ કરવામાં અસમર્થ. કૃપા કરીને તમારી પરવાનગીઓ તપાસો.'
    };
    
    return messages[language] || messages['en'];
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
        title: getFileTooLargeTitle(settings.language),
        message: getFileTooLargeMessage(settings.language),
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
        title: getInvalidFileTypeTitle(settings.language),
        message: getInvalidFileTypeMessage(settings.language, type),
        type: 'error'
      });
      return;
    }
    
    analytics.trackFeatureUsed(`file_upload_${type}`);
    
    const sanitizedFileName = file.name.replace(/[<>:"/\\|?*]/g, '_');
    
    const fileMessage = getFileUploadMessage(settings.language, type, sanitizedFileName);
    
    handleSendMessage(fileMessage);
    setShowMediaUpload(false);
  };

  const getFileTooLargeTitle = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'File Too Large',
      hi: 'फ़ाइल बहुत बड़ी है',
      bn: 'ফাইল খুব বড়',
      te: 'ఫైల్ చాలా పెద్దది',
      ta: 'கோப்பு மிகப் பெரியது',
      mr: 'फाइल खूप मोठी आहे',
      gu: 'ફાઇલ ખૂબ મોટી છે'
    };
    
    return messages[language] || messages['en'];
  };

  const getFileTooLargeMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Please select a file smaller than 10MB',
      hi: 'कृपया 10MB से छोटी फ़ाइल चुनें',
      bn: 'অনুগ্রহ করে 10MB এর চেয়ে ছোট ফাইল নির্বাচন করুন',
      te: 'దయచేసి 10MB కంటే చిన్న ఫైల్‌ను ఎంచుకోండి',
      ta: 'தயவுசெய்து 10MB க்கும் குறைவான கோப்பைத் தேர்ந்தெடுக்கவும்',
      mr: 'कृपया 10MB पेक्षा लहान फाइल निवडा',
      gu: 'કૃપા કરીને 10MB કરતાં નાની ફાઇલ પસંદ કરો'
    };
    
    return messages[language] || messages['en'];
  };

  const getInvalidFileTypeTitle = (language: string): string => {
    const messages: Record<string, string> = {
      en: 'Invalid File Type',
      hi: 'अमान्य फ़ाइल प्रकार',
      bn: 'অবৈধ ফাইল প্রকার',
      te: 'చెల్లని ఫైల్ రకం',
      ta: 'தவறான கோப்பு வகை',
      mr: 'अवैध फाइल प्रकार',
      gu: 'અમાન્ય ફાઇલ પ્રકાર'
    };
    
    return messages[language] || messages['en'];
  };

  const getInvalidFileTypeMessage = (language: string, type: string): string => {
    const messages: Record<string, Record<string, string>> = {
      en: {
        image: 'Please select a valid image file',
        document: 'Please select a valid document file'
      },
      hi: {
        image: 'कृपया एक वैध छवि फ़ाइल चुनें',
        document: 'कृपया एक वैध दस्तावेज़ फ़ाइल चुनें'
      },
      bn: {
        image: 'অনুগ্রহ করে একটি বৈধ ছবি ফাইল নির্বাচন করুন',
        document: 'অনুগ্রহ করে একটি বৈধ নথি ফাইল নির্বাচন করুন'
      }
    };
    
    return messages[language]?.[type] || messages['en'][type];
  };

  const getFileUploadMessage = (language: string, type: 'image' | 'document', fileName: string): string => {
    const messages: Record<string, Record<string, string>> = {
      en: {
        image: `📷 Image uploaded: ${fileName} - I can see this appears to be a crop photo. Based on typical issues, I recommend checking for signs of disease, pest damage, or nutrient deficiencies. Can you describe what specific concerns you have about this plant?`,
        document: `📄 Document uploaded: ${fileName} - I've received your document. If this is a soil test report, I can help interpret the results and recommend fertilization strategies. If it's another type of document, please let me know what specific questions you have about it.`
      },
      hi: {
        image: `📷 छवि अपलोड की गई: ${fileName} - मैं देख सकता हूं कि यह एक फसल की तस्वीर लगती है। सामान्य समस्याओं के आधार पर, मैं बीमारी के संकेत, कीट क्षति, या पोषक तत्वों की कमी की जांच करने की सलाह देता हूं। क्या आप बता सकते हैं कि इस पौधे के बारे में आपकी विशिष्ट चिंताएं क्या हैं?`,
        document: `📄 दस्तावेज़ अपलोड किया गया: ${fileName} - मुझे आपका दस्तावेज़ मिल गया है। यदि यह मिट्टी परीक्षण रिपोर्ट है, तो मैं परिणामों की व्याख्या करने और उर्वरक रणनीतियों की सिफारिश करने में मदद कर सकता हूं। यदि यह किसी अन्य प्रकार का दस्तावेज़ है, तो कृपया मुझे बताएं कि इसके बारे में आपके कौन से विशिष्ट प्रश्न हैं।`
      },
      bn: {
        image: `📷 ছবি আপলোড করা হয়েছে: ${fileName} - আমি দেখতে পাচ্ছি এটি একটি ফসলের ছবি বলে মনে হচ্ছে। সাধারণ সমস্যার ভিত্তিতে, আমি রোগের লক্ষণ, কীটপতঙ্গের ক্ষতি, বা পুষ্টির ঘাটতি পরীক্ষা করার পরামর্শ দিই। আপনি কি বলতে পারেন এই গাছ সম্পর্কে আপনার নির্দিষ্ট উদ্বেগ কী?`,
        document: `📄 ডকুমেন্ট আপলোড করা হয়েছে: ${fileName} - আমি আপনার ডকুমেন্ট পেয়েছি। যদি এটি মাটি পরীক্ষার রিপোর্ট হয়, আমি ফলাফল ব্যাখ্যা করতে এবং সার প্রয়োগের কৌশল সুপারিশ করতে সাহায্য করতে পারি। যদি এটি অন্য ধরনের ডকুমেন্ট হয়, তাহলে দয়া করে আমাকে জানান এটি সম্পর্কে আপনার নির্দিষ্ট প্রশ্ন কী।`
      }
    };
    
    return messages[language]?.[type] || messages['en'][type];
  };

  const handleCameraCapture = (imageData: string) => {
    analytics.trackFeatureUsed('camera_capture');
    
    handleSendMessage(getCameraCaptureMessage(settings.language));
    setShowMediaUpload(false);
  };

  const getCameraCaptureMessage = (language: string): string => {
    const messages: Record<string, string> = {
      en: "📸 Photo captured - I can see you've taken a photo of your crops. Based on common issues farmers face, I'd recommend looking for: leaf discoloration (nutrient deficiency), spots or lesions (disease), holes or damage (pests), or wilting (water stress). What specific symptoms are you noticing?",
      hi: "📸 फोटो कैप्चर की गई - मैं देख सकता हूं कि आपने अपनी फसलों की तस्वीर ली है। किसानों के सामने आने वाली सामान्य समस्याओं के आधार पर, मैं इन चीजों को देखने की सलाह दूंगा: पत्तियों का रंग बदलना (पोषक तत्वों की कमी), धब्बे या घाव (बीमारी), छेद या क्षति (कीट), या मुरझाना (पानी का तनाव)। आप कौन से विशिष्ट लक्षण देख रहे हैं?",
      bn: "📸 ছবি ক্যাপচার করা হয়েছে - আমি দেখতে পাচ্ছি আপনি আপনার ফসলের ছবি তুলেছেন। কৃষকদের সাধারণ সমস্যার ভিত্তিতে, আমি এগুলো দেখার পরামর্শ দেব: পাতার রঙ পরিবর্তন (পুষ্টির ঘাটতি), দাগ বা ক্ষত (রোগ), ছিদ্র বা ক্ষতি (কীটপতঙ্গ), বা শুকিয়ে যাওয়া (পানির চাপ)। আপনি কোন নির্দিষ্ট লক্ষণ লক্ষ্য করছেন?",
      te: "📸 ఫోటో క్యాప్చర్ చేయబడింది - మీరు మీ పంటల ఫోటో తీశారని నేను చూడగలను. రైతులు ఎదుర్కొనే సాధారణ సమస్యల ఆధారంగా, నేను వీటిని చూడమని సిఫార్సు చేస్తాను: ఆకుల రంగు మార్పు (పోషకాహార లోపం), మచ్చలు లేదా గాయాలు (వ్యాధి), రంధ్రాలు లేదా నష్టం (కీటకాలు), లేదా వాడిపోవడం (నీటి ఒత్తిడి). మీరు ఏ నిర్దిష్ట లక్షణాలను గమనిస్తున్నారు?",
      ta: "📸 புகைப்படம் எடுக்கப்பட்டது - நீங்கள் உங்கள் பயிர்களின் புகைப்படம் எடுத்துள்ளீர்கள் என்பதை என்னால் பார்க்க முடிகிறது. விவசாயிகள் எதிர்கொள்ளும் பொதுவான பிரச்சினைகளின் அடிப்படையில், இவற்றைப் பார்க்க நான் பரிந்துரைக்கிறேன்: இலை நிறமாற்றம் (ஊட்டச்சத்து குறைபாடு), புள்ளிகள் அல்லது காயங்கள் (நோய்), துளைகள் அல்லது சேதம் (பூச்சிகள், அல்லது வாடுதல் (நீர் அழுத்தம்). நீங்கள் என்ன குறிப்பிட்ட அறிகுறிகளைக் கவனிக்கிறீர்கள்?"
    };
    
    return messages[language] || messages['en'];
  };

  const currentConversation = conversations.find(conv => conv.id === currentConversationId);
  const t = translationService.t;

  function getRecordingText(language: string): string {
    const messages: Record<string, string> = {
      en: 'Recording...',
      hi: 'रिकॉर्डिंग...',
      bn: 'রেকর্ডিং...',
      te: 'రికార్డింగ్...',
      ta: 'பதிவு செய்கிறது...',
      mr: 'रेकॉर्डिंग...',
      gu: 'રેકૉર્ડિંગ...'
    };
    
    return messages[language] || messages['en'];
  }

  function getPlaceholderText(language: string): string {
    const messages: Record<string, string> = {
      en: 'Ask me anything about farming...',
      hi: 'कृषि के बारे में मुझसे कुछ भी पूछें...',
      bn: 'কৃষি সম্পর্কে আমাকে যেকোনো কিছু জিজ্ঞাসা করুন...',
      te: 'వ్యవసాయం గురించి నన్ను ఏదైనా అడగండి...',
      ta: 'விவசாயம் பற்றி என்னிடம் எதையும் கேளுங்கள்...',
      mr: 'शेतीबद्दल मला काहीही विचारा...',
      gu: 'ખેતી વિશે મને કંઈપણ પૂછો...'
    };
    
    return messages[language] || messages['en'];
  }

  function getRecordingStatusText(language: string): string {
    const messages: Record<string, string> = {
      en: 'Recording... Click the mic button to stop',
      hi: 'रिकॉर्डिंग... रोकने के लिए माइक बटन पर क्लिक करें',
      bn: 'রেকর্ডিং... বন্ধ করতে মাইক বোতামে ক্লিক করুন',
      te: 'రికార్డింగ్... ఆపడానికి మైక్ బటన్‌పై క్లిక్ చేయండి',
      ta: 'பதிவு செய்கிறது... நிறுத்த மைக் பொத்தானைக் கிளிக் செய்யவும்',
      mr: 'रेकॉर्डिंग... थांबवण्यासाठी माइक बटणावर क्लिक करा',
      gu: 'રેકૉર્ડિંગ... બંધ કરવા માટે માઇક બટન પર ક્લિક કરો'
    };
    
    return messages[language] || messages['en'];
  }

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
                  {t('appTitle')}
                </h1>
                <h1 className={`text-lg sm:text-xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
                  isDarkMode 
                    ? 'from-blue-400 via-purple-400 to-indigo-400' 
                    : 'from-blue-600 via-purple-600 to-indigo-600'
                } sm:hidden`}>
                  {t('appTitle')}
                </h1>
                <p className={`text-xs sm:text-sm truncate ${
                  isDarkMode ? 'text-slate-400' : 'text-gray-500'
                }`}>
                  {currentConversation?.title || t('appSubtitle')}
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
                placeholder={isRecording ? getRecordingText(settings.language) : getPlaceholderText(settings.language)}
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
          
          {isRecording && (
            <div className={`mt-3 flex items-center justify-center space-x-2 text-sm sm:text-base ${
              isDarkMode ? 'text-red-400' : 'text-red-600'
            }`}>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-medium">{getRecordingStatusText(settings.language)}</span>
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