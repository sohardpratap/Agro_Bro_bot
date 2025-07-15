import React from 'react';
import { Sprout, Sun, CloudRain, Tractor, Bug, Wheat } from 'lucide-react';

interface QuickActionsProps {
  onQuickAction: (question: string) => void;
  isDarkMode: boolean;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onQuickAction, isDarkMode }) => {
  const quickActions = [
    {
      icon: <Sprout className="h-4 w-4" />,
      label: 'Crop Care',
      question: 'How do I take care of my crops during the growing season?',
      color: 'emerald'
    },
    {
      icon: <Sun className="h-4 w-4" />,
      label: 'Weather',
      question: 'What should I consider about weather conditions for farming?',
      color: 'yellow'
    },
    {
      icon: <CloudRain className="h-4 w-4" />,
      label: 'Irrigation',
      question: 'What are the best irrigation practices for my crops?',
      color: 'blue'
    },
    {
      icon: <Bug className="h-4 w-4" />,
      label: 'Pest Control',
      question: 'How can I manage pests and diseases in my crops naturally?',
      color: 'red'
    },
    {
      icon: <Wheat className="h-4 w-4" />,
      label: 'Harvest',
      question: 'When is the best time to harvest my crops?',
      color: 'amber'
    },
    {
      icon: <Tractor className="h-4 w-4" />,
      label: 'Equipment',
      question: 'What farming equipment should I invest in?',
      color: 'purple'
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      emerald: isDarkMode 
        ? 'bg-emerald-900/50 text-emerald-300 hover:bg-emerald-800/50 border-emerald-700/50' 
        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200',
      yellow: isDarkMode 
        ? 'bg-yellow-900/50 text-yellow-300 hover:bg-yellow-800/50 border-yellow-700/50' 
        : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-yellow-200',
      blue: isDarkMode 
        ? 'bg-blue-900/50 text-blue-300 hover:bg-blue-800/50 border-blue-700/50' 
        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200',
      red: isDarkMode 
        ? 'bg-red-900/50 text-red-300 hover:bg-red-800/50 border-red-700/50' 
        : 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200',
      amber: isDarkMode 
        ? 'bg-amber-900/50 text-amber-300 hover:bg-amber-800/50 border-amber-700/50' 
        : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200',
      purple: isDarkMode 
        ? 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50 border-purple-700/50' 
        : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.emerald;
  };

  return (
    <div className={`backdrop-blur-sm border-t p-3 sm:p-4 transition-all duration-300 ${
      isDarkMode 
        ? 'bg-slate-800/80 border-slate-700' 
        : 'bg-white/80 border-gray-200'
    }`}>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => onQuickAction(action.question)}
            className={`flex items-center justify-center sm:justify-start space-x-1.5 sm:space-x-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all duration-200 text-xs sm:text-sm font-medium border shadow-sm hover:shadow-md transform hover:scale-105 ${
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