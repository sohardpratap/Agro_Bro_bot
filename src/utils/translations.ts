// Translation system for Indian languages
export interface Translation {
  [key: string]: string;
}

export interface LanguageConfig {
  name: string;
  nativeName: string;
  code: string;
  rtl?: boolean;
}

export const supportedLanguages: LanguageConfig[] = [
  { name: 'English', nativeName: 'English', code: 'en' },
  { name: 'Hindi', nativeName: 'हिन्दी', code: 'hi' },
  { name: 'Bengali', nativeName: 'বাংলা', code: 'bn' },
  { name: 'Telugu', nativeName: 'తెలుగు', code: 'te' },
  { name: 'Marathi', nativeName: 'मराठी', code: 'mr' },
  { name: 'Tamil', nativeName: 'தமிழ்', code: 'ta' },
  { name: 'Gujarati', nativeName: 'ગુજરાતી', code: 'gu' },
  { name: 'Kannada', nativeName: 'ಕನ್ನಡ', code: 'kn' },
  { name: 'Malayalam', nativeName: 'മലയാളം', code: 'ml' },
  { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', code: 'pa' },
  { name: 'Odia', nativeName: 'ଓଡ଼ିଆ', code: 'or' },
  { name: 'Assamese', nativeName: 'অসমীয়া', code: 'as' }
];

export const translations: Record<string, Translation> = {
  en: {
    // App Title
    appTitle: 'Agro Bro',
    appSubtitle: 'Your AI Farming Assistant',
    
    // Welcome Screen
    welcomeTitle: 'Welcome to Agro Bro',
    welcomeSubtitle: 'Your AI-powered farming assistant. Choose an option below to get started.',
    calculateCost: 'Calculate Cost',
    calculateCostDesc: 'Get detailed cost analysis for seeds, fertilizers, labor, and equipment',
    identifyDisease: 'Identify Disease',
    identifyDiseaseDesc: 'Upload photos or describe symptoms for instant diagnosis',
    kitchenGarden: 'Kitchen Garden Guide',
    kitchenGardenDesc: 'Complete 0-100 guide for starting your home kitchen garden',
    getStartedText: 'Or simply type your farming question below to get instant expert advice.',
    
    // Chat Interface
    newConversation: 'New Conversation',
    conversations: 'Conversations',
    settings: 'Settings',
    searchConversations: 'Search conversations...',
    noConversations: 'No conversations yet',
    noConversationsDesc: 'Start asking questions to begin your farming journey',
    askAnything: 'Ask me anything about farming...',
    recording: 'Recording...',
    
    // Quick Actions
    cropCare: 'Crop Care',
    weather: 'Weather',
    irrigation: 'Irrigation',
    pestControl: 'Pest Control',
    harvest: 'Harvest',
    equipment: 'Equipment',
    
    // Settings
    appearance: 'Appearance',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    auto: 'Auto',
    language: 'Language',
    languageRegion: 'Language & Region',
    chatPreferences: 'Chat Preferences',
    responseLength: 'Response Length',
    short: 'Short - Quick, concise answers',
    medium: 'Medium - Balanced detail',
    detailed: 'Detailed - Comprehensive explanations',
    autoSave: 'Auto-save conversations',
    autoSaveDesc: 'Automatically save your chat history',
    notifications: 'Notifications',
    notificationsDesc: 'Get notified about important updates',
    dataManagement: 'Data Management',
    exportAllData: 'Export All Data',
    importData: 'Import Data',
    clearAllData: 'Clear All Data',
    about: 'About Agro Bro',
    version: 'Version',
    aboutDesc: 'Agro Bro is your AI-powered farming assistant, designed to help farmers with crop management, livestock care, weather planning, and agricultural best practices.',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    
    // Common Actions
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    copy: 'Copy',
    share: 'Share',
    export: 'Export',
    import: 'Import',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    
    // Messages
    copied: 'Copied!',
    textCopied: 'Text copied to clipboard',
    exportComplete: 'Export Complete',
    conversationExported: 'Conversation exported successfully',
    importComplete: 'Import Complete',
    dataImported: 'Data imported successfully',
    importFailed: 'Import Failed',
    invalidFileFormat: 'Error importing data. Please check the file format.',
    dataCleared: 'Data Cleared',
    allDataCleared: 'All data cleared successfully',
    
    // Time
    today: 'Today',
    yesterday: 'Yesterday',
    daysAgo: 'days ago',
    messages: 'messages',
    
    // Filters
    allTime: 'All Time',
    thisWeek: 'This Week',
    thisMonth: 'This Month'
  },
  
  hi: {
    // App Title
    appTitle: 'एग्रो ब्रो',
    appSubtitle: 'आपका AI कृषि सहायक',
    
    // Welcome Screen
    welcomeTitle: 'एग्रो ब्रो में आपका स्वागत है',
    welcomeSubtitle: 'आपका AI-संचालित कृषि सहायक। शुरू करने के लिए नीचे एक विकल्प चुनें।',
    calculateCost: 'लागत की गणना करें',
    calculateCostDesc: 'बीज, उर्वरक, श्रम और उपकरण के लिए विस्तृत लागत विश्लेषण प्राप्त करें',
    identifyDisease: 'रोग की पहचान करें',
    identifyDiseaseDesc: 'तत्काल निदान के लिए फोटो अपलोड करें या लक्षणों का वर्णन करें',
    kitchenGarden: 'किचन गार्डन गाइड',
    kitchenGardenDesc: 'अपना घरेलू किचन गार्डन शुरू करने के लिए संपूर्ण 0-100 गाइड',
    getStartedText: 'या तुरंत विशेषज्ञ सलाह पाने के लिए नीचे अपना कृषि प्रश्न टाइप करें।',
    
    // Chat Interface
    newConversation: 'नई बातचीत',
    conversations: 'बातचीत',
    settings: 'सेटिंग्स',
    searchConversations: 'बातचीत खोजें...',
    noConversations: 'अभी तक कोई बातचीत नहीं',
    noConversationsDesc: 'अपनी कृषि यात्रा शुरू करने के लिए प्रश्न पूछना शुरू करें',
    askAnything: 'कृषि के बारे में मुझसे कुछ भी पूछें...',
    recording: 'रिकॉर्डिंग...',
    
    // Quick Actions
    cropCare: 'फसल देखभाल',
    weather: 'मौसम',
    irrigation: 'सिंचाई',
    pestControl: 'कीट नियंत्रण',
    harvest: 'फसल कटाई',
    equipment: 'उपकरण',
    
    // Settings
    appearance: 'दिखावट',
    theme: 'थीम',
    light: 'हल्का',
    dark: 'गहरा',
    auto: 'स्वचालित',
    language: 'भाषा',
    languageRegion: 'भाषा और क्षेत्र',
    chatPreferences: 'चैट प्राथमिकताएं',
    responseLength: 'उत्तर की लंबाई',
    short: 'छोटा - त्वरित, संक्षिप्त उत्तर',
    medium: 'मध्यम - संतुलित विवरण',
    detailed: 'विस्तृत - व्यापक स्पष्टीकरण',
    autoSave: 'बातचीत स्वतः सहेजें',
    autoSaveDesc: 'अपना चैट इतिहास स्वचालित रूप से सहेजें',
    notifications: 'सूचनाएं',
    notificationsDesc: 'महत्वपूर्ण अपडेट के बारे में सूचित हों',
    dataManagement: 'डेटा प्रबंधन',
    exportAllData: 'सभी डेटा निर्यात करें',
    importData: 'डेटा आयात करें',
    clearAllData: 'सभी डेटा साफ़ करें',
    about: 'एग्रो ब्रो के बारे में',
    version: 'संस्करण',
    aboutDesc: 'एग्रो ब्रो आपका AI-संचालित कृषि सहायक है, जो किसानों को फसल प्रबंधन, पशुधन देखभाल, मौसम योजना और कृषि सर्वोत्तम प्रथाओं में मदद करने के लिए डिज़ाइन किया गया है।',
    saveChanges: 'परिवर्तन सहेजें',
    cancel: 'रद्द करें',
    
    // Common Actions
    save: 'सहेजें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    copy: 'कॉपी करें',
    share: 'साझा करें',
    export: 'निर्यात',
    import: 'आयात',
    close: 'बंद करें',
    back: 'वापस',
    next: 'अगला',
    previous: 'पिछला',
    
    // Messages
    copied: 'कॉपी हो गया!',
    textCopied: 'टेक्स्ट क्लिपबोर्ड में कॉपी हो गया',
    exportComplete: 'निर्यात पूर्ण',
    conversationExported: 'बातचीत सफलतापूर्वक निर्यात की गई',
    importComplete: 'आयात पूर्ण',
    dataImported: 'डेटा सफलतापूर्वक आयात किया गया',
    importFailed: 'आयात असफल',
    invalidFileFormat: 'डेटा आयात करने में त्रुटि। कृपया फ़ाइल प्रारूप जांचें।',
    dataCleared: 'डेटा साफ़ किया गया',
    allDataCleared: 'सभी डेटा सफलतापूर्वक साफ़ किया गया',
    
    // Time
    today: 'आज',
    yesterday: 'कल',
    daysAgo: 'दिन पहले',
    messages: 'संदेश',
    
    // Filters
    allTime: 'सभी समय',
    thisWeek: 'इस सप्ताह',
    thisMonth: 'इस महीने'
  },
  
  bn: {
    // App Title
    appTitle: 'এগ্রো ব্রো',
    appSubtitle: 'আপনার AI কৃষি সহায়ক',
    
    // Welcome Screen
    welcomeTitle: 'এগ্রো ব্রো তে স্বাগতম',
    welcomeSubtitle: 'আপনার AI-চালিত কৃষি সহায়ক। শুরু করতে নিচের একটি বিকল্প বেছে নিন।',
    calculateCost: 'খরচ গণনা করুন',
    calculateCostDesc: 'বীজ, সার, শ্রম এবং যন্ত্রপাতির জন্য বিস্তারিত খরচ বিশ্লেষণ পান',
    identifyDisease: 'রোগ চিহ্নিত করুন',
    identifyDiseaseDesc: 'তাৎক্ষণিক নির্ণয়ের জন্য ছবি আপলোড করুন বা লক্ষণ বর্ণনা করুন',
    kitchenGarden: 'রান্নাঘর বাগান গাইড',
    kitchenGardenDesc: 'আপনার বাড়ির রান্নাঘর বাগান শুরু করার জন্য সম্পূর্ণ ০-১০০ গাইড',
    getStartedText: 'অথবা তাৎক্ষণিক বিশেষজ্ঞ পরামর্শ পেতে নিচে আপনার কৃষি প্রশ্ন টাইপ করুন।',
    
    // Chat Interface
    newConversation: 'নতুন কথোপকথন',
    conversations: 'কথোপকথন',
    settings: 'সেটিংস',
    searchConversations: 'কথোপকথন খুঁজুন...',
    noConversations: 'এখনও কোন কথোপকথন নেই',
    noConversationsDesc: 'আপনার কৃষি যাত্রা শুরু করতে প্রশ্ন জিজ্ঞাসা করা শুরু করুন',
    askAnything: 'কৃষি সম্পর্কে আমাকে যেকোনো কিছু জিজ্ঞাসা করুন...',
    recording: 'রেকর্ডিং...',
    
    // Quick Actions
    cropCare: 'ফসলের যত্ন',
    weather: 'আবহাওয়া',
    irrigation: 'সেচ',
    pestControl: 'কীটপতঙ্গ নিয়ন্ত্রণ',
    harvest: 'ফসল কাটা',
    equipment: 'যন্ত্রপাতি'
  },
  
  te: {
    // App Title
    appTitle: 'అగ్రో బ్రో',
    appSubtitle: 'మీ AI వ్యవసాయ సహాయకుడు',
    
    // Welcome Screen
    welcomeTitle: 'అగ్రో బ్రో కు స్వాగతం',
    welcomeSubtitle: 'మీ AI-శక్తితో కూడిన వ్యవసాయ సహాయకుడు. ప్రారంభించడానికి క్రింద ఒక ఎంపికను ఎంచుకోండి.',
    calculateCost: 'ఖర్చు లెక్కించండి',
    calculateCostDesc: 'విత్తనాలు, ఎరువులు, కార్మికులు మరియు పరికరాలకు వివరణాత్మక ఖర్చు విశ్లేషణ పొందండి',
    identifyDisease: 'వ్యాధిని గుర్తించండి',
    identifyDiseaseDesc: 'తక్షణ నిర్ధారణ కోసం ఫోటోలను అప్‌లోడ్ చేయండి లేదా లక్షణాలను వివరించండి',
    kitchenGarden: 'వంటగది తోట గైడ్',
    kitchenGardenDesc: 'మీ ఇంటి వంటగది తోటను ప్రారంభించడానికి పూర్తి 0-100 గైడ్',
    getStartedText: 'లేదా తక్షణ నిపుణుల సలహా పొందడానికి క్రింద మీ వ్యవసాయ ప్రశ్నను టైప్ చేయండి।',
    
    // Chat Interface
    newConversation: 'కొత్త సంభాషణ',
    conversations: 'సంభాషణలు',
    settings: 'సెట్టింగ్‌లు',
    searchConversations: 'సంభాషణలను వెతకండి...',
    noConversations: 'ఇంకా సంభాషణలు లేవు',
    noConversationsDesc: 'మీ వ్యవసాయ ప్రయాణాన్ని ప్రారంభించడానికి ప్రశ్నలు అడగడం ప్రారంభించండి',
    askAnything: 'వ్యవసాయం గురించి నన్ను ఏదైనా అడగండి...',
    recording: 'రికార్డింగ్...'
  },
  
  ta: {
    // App Title
    appTitle: 'அக்ரோ ப்ரோ',
    appSubtitle: 'உங்கள் AI விவசாய உதவியாளர்',
    
    // Welcome Screen
    welcomeTitle: 'அக்ரோ ப்ரோ வில் வரவேற்கிறோம்',
    welcomeSubtitle: 'உங்கள் AI-இயங்கும் விவசாய உதவியாளர். தொடங்க கீழே ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.',
    calculateCost: 'செலவைக் கணக்கிடுங்கள்',
    calculateCostDesc: 'விதைகள், உரங்கள், தொழிலாளர்கள் மற்றும் உபகரணங்களுக்கான விரிவான செலவு பகுப்பாய்வைப் பெறுங்கள்',
    identifyDisease: 'நோயைக் கண்டறியுங்கள்',
    identifyDiseaseDesc: 'உடனடி நோயறிதலுக்காக புகைப்படங்களைப் பதிவேற்றவும் அல்லது அறிகுறிகளை விவரிக்கவும்',
    kitchenGarden: 'சமையலறை தோட்ட வழிகாட்டி',
    kitchenGardenDesc: 'உங்கள் வீட்டு சமையலறை தோட்டத்தைத் தொடங்குவதற்கான முழுமையான 0-100 வழிகாட்டி',
    getStartedText: 'அல்லது உடனடி நிபுணர் ஆலோசனையைப் பெற கீழே உங்கள் விவசாய கேள்வியைத் தட்டச்சு செய்யுங்கள்।'
  },
  
  mr: {
    // App Title
    appTitle: 'एग्रो ब्रो',
    appSubtitle: 'तुमचा AI शेती सहाय्यक',
    
    // Welcome Screen
    welcomeTitle: 'एग्रो ब्रो मध्ये आपले स्वागत आहे',
    welcomeSubtitle: 'तुमचा AI-चालित शेती सहाय्यक. सुरुवात करण्यासाठी खाली एक पर्याय निवडा.',
    calculateCost: 'खर्चाची गणना करा',
    calculateCostDesc: 'बियाणे, खत, मजूर आणि उपकरणांसाठी तपशीलवार खर्च विश्लेषण मिळवा',
    identifyDisease: 'रोगाची ओळख करा',
    identifyDiseaseDesc: 'तत्काळ निदानासाठी फोटो अपलोड करा किंवा लक्षणांचे वर्णन करा',
    kitchenGarden: 'स्वयंपाकघर बाग मार्गदर्शक',
    kitchenGardenDesc: 'तुमची घरगुती स्वयंपाकघर बाग सुरू करण्यासाठी संपूर्ण 0-100 मार्गदर्शक',
    getStartedText: 'किंवा तत्काळ तज्ञ सल्ला मिळविण्यासाठी खाली तुमचा शेती प्रश्न टाइप करा.'
  },
  
  gu: {
    // App Title
    appTitle: 'એગ્રો બ્રો',
    appSubtitle: 'તમારો AI ખેતી સહાયક',
    
    // Welcome Screen
    welcomeTitle: 'એગ્રો બ્રો માં આપનું સ્વાગત છે',
    welcomeSubtitle: 'તમારો AI-સંચાલિત ખેતી સહાયક. શરૂ કરવા માટે નીચે એક વિકલ્પ પસંદ કરો.',
    calculateCost: 'ખર્ચની ગણતરી કરો',
    calculateCostDesc: 'બીજ, ખાતર, મજૂર અને સાધનો માટે વિગતવાર ખર્ચ વિશ્લેષણ મેળવો',
    identifyDisease: 'રોગની ઓળખ કરો',
    identifyDiseaseDesc: 'તાત્કાલિક નિદાન માટે ફોટા અપલોડ કરો અથવા લક્ષણોનું વર્ણન કરો',
    kitchenGarden: 'રસોડા બગીચો માર્ગદર્શિકા',
    kitchenGardenDesc: 'તમારો ઘરેલું રસોડા બગીચો શરૂ કરવા માટે સંપૂર્ણ 0-100 માર્ગદર્શિકા',
    getStartedText: 'અથવા તાત્કાલિક નિષ્ણાત સલાહ મેળવવા માટે નીચે તમારો ખેતી પ્રશ્ન ટાઇપ કરો.'
  }
};

export class TranslationService {
  private static instance: TranslationService;
  private currentLanguage: string = 'en';

  static getInstance(): TranslationService {
    if (!TranslationService.instance) {
      TranslationService.instance = new TranslationService();
    }
    return TranslationService.instance;
  }

  setLanguage(languageCode: string): void {
    if (translations[languageCode]) {
      this.currentLanguage = languageCode;
    }
  }

  getCurrentLanguage(): string {
    return this.currentLanguage;
  }

  translate(key: string): string {
    const translation = translations[this.currentLanguage]?.[key];
    return translation || translations['en'][key] || key;
  }

  // Helper method for React components
  t = (key: string): string => {
    return this.translate(key);
  };

  // Get language configuration
  getLanguageConfig(code: string): LanguageConfig | undefined {
    return supportedLanguages.find(lang => lang.code === code);
  }

  // Get all supported languages
  getSupportedLanguages(): LanguageConfig[] {
    return supportedLanguages;
  }
}

export const translationService = TranslationService.getInstance();
export const t = translationService.t;