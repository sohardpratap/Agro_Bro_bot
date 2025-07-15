import React from 'react';
import { Leaf, Calculator, Stethoscope } from 'lucide-react';

interface WelcomeScreenProps {
  onQuickAction: (question: string) => void;
  isDarkMode: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onQuickAction, isDarkMode }) => {
  const mainOptions = [
    {
      icon: <Calculator className="h-8 w-8" />,
      title: "Calculate Cost",
      question: "Help me calculate farming costs for my crops",
      description: "Get detailed cost analysis for seeds, fertilizers, labor, and equipment",
      color: 'blue'
    },
    {
      icon: <Stethoscope className="h-8 w-8" />,
      title: "Identify Disease",
      question: "Help me identify crop diseases and pests",
      description: "Upload photos or describe symptoms for instant diagnosis",
      color: 'red'
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: isDarkMode 
        ? 'bg-blue-900/50 text-blue-300 hover:bg-blue-800/50 border-blue-700/50' 
        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200',
      red: isDarkMode 
        ? 'bg-red-900/50 text-red-300 hover:bg-red-800/50 border-red-700/50' 
        : 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <div className={`flex-1 overflow-y-auto transition-all duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'
    }`}>
      <div className="max-w-2xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-4 rounded-2xl shadow-2xl">
              <Leaf className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className={`text-4xl font-bold mb-4 bg-gradient-to-r bg-clip-text text-transparent ${
            isDarkMode 
              ? 'from-emerald-400 to-green-400' 
              : 'from-emerald-600 to-green-600'
          }`}>
            Welcome to Agro Buddy
          </h1>
          <p className={`text-lg mb-8 ${
            isDarkMode ? 'text-slate-300' : 'text-gray-600'
          }`}>
            Your AI-powered farming assistant. Choose an option below to get started.
          </p>
        </div>

        {/* Main Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {mainOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => onQuickAction(option.question)}
              className={`p-8 rounded-2xl border text-center transition-all duration-200 hover:scale-105 hover:shadow-xl ${
                getColorClasses(option.color)
              }`}
            >
              <div className="flex justify-center mb-4">
                {option.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">
                {option.title}
              </h3>
              <p className={`text-sm ${
                isDarkMode ? 'text-slate-400' : 'text-gray-600'
              }`}>
                {option.description}
              </p>
            </button>
          ))}
        </div>

        {/* Getting Started */}
        <div className={`text-center p-6 rounded-2xl border ${
          isDarkMode 
            ? 'bg-emerald-900/30 border-emerald-700/50' 
            : 'bg-emerald-50 border-emerald-200'
        }`}>
          <p className={`text-sm ${
            isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
          }`}>
            Or simply type your farming question below to get instant expert advice.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;