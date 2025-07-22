import React from 'react';
import { Sprout, Sun, CloudRain, Tractor, Bug, Wheat } from 'lucide-react';
import { translationService } from '../utils/translations';

interface QuickActionsProps {
  onQuickAction: (question: string) => void;
  isDarkMode: boolean;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onQuickAction, isDarkMode }) => {
  const t = translationService.t;
  
  const getLocalizedQuestions = (language: string) => {
    const questions: Record<string, Record<string, string>> = {
      en: {
        cropCare: 'Hey Agro Bro! I need some advice on taking care of my crops during the growing season. What should I focus on?',
        weather: 'I\'m trying to plan around the weather for my farming operations. What should I be thinking about?',
        irrigation: 'I want to make sure I\'m watering my crops right. What are the best irrigation practices you\'d recommend?',
        pestControl: 'I\'m dealing with some pest issues and would love to handle them naturally if possible. Any suggestions?',
        harvest: 'I\'m getting close to harvest time and want to make sure I get the timing right. When should I harvest?',
        equipment: 'I\'m thinking about upgrading my farming equipment. What would you recommend I invest in?'
      },
      hi: {
        cropCare: 'अरे एग्रो ब्रो! मुझे बढ़ते मौसम में अपनी फसलों की देखभाल के बारे में सलाह चाहिए। मुझे किस पर ध्यान देना चाहिए?',
        weather: 'मैं अपने कृषि कार्यों के लिए मौसम के अनुसार योजना बनाने की कोशिश कर रहा हूं। मुझे क्या सोचना चाहिए?',
        irrigation: 'मैं यह सुनिश्चित करना चाहता हूं कि मैं अपनी फसलों को सही तरीके से पानी दे रहा हूं। आप कौन सी सिंचाई प्रथाओं की सिफारिश करेंगे?',
        pestControl: 'मैं कुछ कीट समस्याओं से निपट रहा हूं और यदि संभव हो तो उन्हें प्राकृतिक रूप से संभालना चाहूंगा। कोई सुझाव?',
        harvest: 'मैं फसल कटाई के समय के करीब पहुंच रहा हूं और यह सुनिश्चित करना चाहता हूं कि मैं सही समय पकड़ूं। मुझे कब फसल काटनी चाहिए?',
        equipment: 'मैं अपने कृषि उपकरणों को अपग्रेड करने के बारे में सोच रहा हूं। आप क्या सुझाएंगे कि मैं किसमें निवेश करूं?'
      },
      bn: {
        cropCare: 'আরে এগ্রো ব্রো! বর্ধনশীল মৌসুমে আমার ফসলের যত্ন নেওয়ার বিষয়ে আমার পরামর্শ দরকার। আমার কী বিষয়ে মনোযোগ দেওয়া উচিত?',
        weather: 'আমি আমার কৃষি কাজের জন্য আবহাওয়ার চারপাশে পরিকল্পনা করার চেষ্টা করছি। আমার কী ভাবা উচিত?',
        irrigation: 'আমি নিশ্চিত করতে চাই যে আমি আমার ফসলে সঠিকভাবে পানি দিচ্ছি। আপনি কোন সেচ অনুশীলনের সুপারিশ করবেন?',
        pestControl: 'আমি কিছু কীটপতঙ্গের সমস্যা মোকাবেলা করছি এবং সম্ভব হলে প্রাকৃতিকভাবে সেগুলি পরিচালনা করতে চাই। কোনো পরামর্শ?',
        harvest: 'আমি ফসল কাটার সময়ের কাছাকাছি পৌঁছেছি এবং নিশ্চিত করতে চাই যে আমি সঠিক সময় পাই। আমার কখন ফসল কাটা উচিত?',
        equipment: 'আমি আমার কৃষি সরঞ্জাম আপগ্রেড করার কথা ভাবছি। আপনি কী বিনিয়োগের সুপারিশ করবেন?'
      }
    };
    
    return questions[language] || questions['en'];
  };
  
  const currentLanguage = translationService.getCurrentLanguage();
  const localizedQuestions = getLocalizedQuestions(currentLanguage);
  
  const quickActions = [
    {
      icon: <Sprout className="h-4 w-4" />,
      label: t('cropCare'),
      question: localizedQuestions.cropCare,
      color: 'green'
    },
    {
      icon: <Sun className="h-4 w-4" />,
      label: t('weather'),
      question: localizedQuestions.weather,
      color: 'yellow'
    },
    {
      icon: <CloudRain className="h-4 w-4" />,
      label: t('irrigation'),
      question: localizedQuestions.irrigation,
      color: 'blue'
    },
    {
      icon: <Bug className="h-4 w-4" />,
      label: t('pestControl'),
      question: localizedQuestions.pestControl,
      color: 'red'
    },
    {
      icon: <Wheat className="h-4 w-4" />,
      label: t('harvest'),
      question: localizedQuestions.harvest,
      color: 'amber'
    },
    {
      icon: <Tractor className="h-4 w-4" />,
      label: t('equipment'),
      question: localizedQuestions.equipment,
      color: 'purple'
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      green: isDarkMode 
        ? 'bg-green-900/50 text-green-300 hover:bg-green-800/50 border-green-700/50 backdrop-blur-sm' 
        : 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200 backdrop-blur-sm',
      yellow: isDarkMode 
        ? 'bg-yellow-900/50 text-yellow-300 hover:bg-yellow-800/50 border-yellow-700/50 backdrop-blur-sm' 
        : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-yellow-200 backdrop-blur-sm',
      blue: isDarkMode 
        ? 'bg-blue-900/50 text-blue-300 hover:bg-blue-800/50 border-blue-700/50 backdrop-blur-sm' 
        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 backdrop-blur-sm',
      red: isDarkMode 
        ? 'bg-red-900/50 text-red-300 hover:bg-red-800/50 border-red-700/50 backdrop-blur-sm' 
        : 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200 backdrop-blur-sm',
      amber: isDarkMode 
        ? 'bg-amber-900/50 text-amber-300 hover:bg-amber-800/50 border-amber-700/50 backdrop-blur-sm' 
        : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200 backdrop-blur-sm',
      purple: isDarkMode 
        ? 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50 border-purple-700/50 backdrop-blur-sm' 
        : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200 backdrop-blur-sm'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.green;
  };

  return (
    <div className={`backdrop-blur-xl border-t p-3 sm:p-4 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-900/90 border-slate-700/50' 
        : 'bg-white/90 border-slate-200/50'
    }`}>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => onQuickAction(action.question)}
            className={`flex items-center justify-center sm:justify-start space-x-1.5 sm:space-x-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl transition-all duration-300 text-xs sm:text-sm font-medium border shadow-lg hover:shadow-xl transform hover:scale-105 ${
              getColorClasses(action.color)
            }`}
          >
            {action.icon}
            <span className="truncate">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;