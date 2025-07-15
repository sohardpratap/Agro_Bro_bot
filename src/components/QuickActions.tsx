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
      question: 'How do I take care of my crops during the growing season?'
    },
    {
      icon: <Sun className="h-4 w-4" />,
      label: 'Weather',
      question: 'What should I consider about weather conditions for farming?'
    },
    {
      icon: <CloudRain className="h-4 w-4" />,
      label: 'Irrigation',
      question: 'What are the best irrigation practices for my crops?'
    },
    {
      icon: <Bug className="h-4 w-4" />,
      label: 'Pest Control',
      question: 'How can I manage pests and diseases in my crops naturally?'
    },
    {
      icon: <Wheat className="h-4 w-4" />,
      label: 'Harvest',
      question: 'When is the best time to harvest my crops?'
    },
    {
      icon: <Tractor className="h-4 w-4" />,
      label: 'Equipment',
      question: 'What farming equipment should I invest in?'
    }
  ];

  return (
    <div className={`border-t p-4 transition-colors ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-green-100'
    }`}>
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => onQuickAction(action.question)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm ${
              isDarkMode
                ? 'bg-green-900 text-green-300 hover:bg-green-800'
                : 'bg-green-50 text-green-700 hover:bg-green-100'
            }`}
          >
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;