import React from 'react';
import { Calculator, Stethoscope, Sprout } from 'lucide-react';

interface WelcomeScreenProps {
  onQuickAction: (question: string) => void;
  onOpenCostCalculator: () => void;
  onOpenDiseaseIdentifier: () => void;
  onOpenKitchenGardenGuide: () => void;
  isDarkMode: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onQuickAction, 
  onOpenCostCalculator, 
  onOpenDiseaseIdentifier, 
  onOpenKitchenGardenGuide,
  isDarkMode 
}) => {
  const mainOptions = [
    {
      icon: <Calculator className="h-8 w-8" />,
      title: "Calculate Cost",
      description: "Get detailed cost analysis for seeds, fertilizers, labor, and equipment",
      color: 'blue',
      action: onOpenCostCalculator
    },
    {
      icon: <Stethoscope className="h-8 w-8" />,
      title: "Identify Disease",
      description: "Upload photos or describe symptoms for instant diagnosis",
      color: 'red',
      action: onOpenDiseaseIdentifier
    },
    {
      icon: <Sprout className="h-8 w-8" />,
      title: "Kitchen Garden Guide",
      description: "Complete 0-100 guide for starting your home kitchen garden",
      color: 'green',
      action: onOpenKitchenGardenGuide
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: isDarkMode 
        ? 'bg-blue-900/50 text-blue-300 hover:bg-blue-800/50 border-blue-700/50' 
        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200',
      red: isDarkMode 
        ? 'bg-red-900/50 text-red-300 hover:bg-red-800/50 border-red-700/50' 
        : 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200',
      green: isDarkMode 
        ? 'bg-green-900/50 text-green-300 hover:bg-green-800/50 border-green-700/50' 
        : 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <div className={`flex-1 overflow-y-auto transition-all duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'
    }`}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className={`relative overflow-hidden rounded-3xl shadow-2xl border-2 transition-all duration-300 hover:shadow-3xl hover:scale-105 ${
              isDarkMode 
                ? 'bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border-slate-600/50 backdrop-blur-sm' 
                : 'bg-gradient-to-br from-blue-50 via-white to-indigo-100 border-blue-200/50 backdrop-blur-sm'
            }`}>
              <div className="px-4 py-3 sm:px-8 sm:py-6">
                <div className={`text-xs font-semibold mb-1 sm:mb-2 ${
                  isDarkMode ? 'text-slate-400' : 'text-gray-500'
                }`}>
                  SPONSORED
                </div>
                <h3 className={`text-sm sm:text-lg font-bold mb-1 sm:mb-2 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Premium Farm Equipment
                </h3>
                <p className={`text-xs sm:text-sm mb-2 sm:mb-3 ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-600'
                }`}>
                  Get 20% off on tractors, harvesters, and irrigation systems
                </p>
                <button className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg'
                }`}>
                  Shop Now
                </button>
              </div>
              <div className={`absolute top-0 right-0 w-8 h-8 sm:w-16 sm:h-16 transform rotate-12 translate-x-2 sm:translate-x-4 -translate-y-2 sm:-translate-y-4 ${
                isDarkMode ? 'bg-blue-600/20' : 'bg-blue-500/10'
              } rounded-full`}></div>
            </div>
          </div>
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 bg-gradient-to-r bg-clip-text text-transparent ${
            isDarkMode 
              ? 'from-blue-400 via-purple-400 to-indigo-400' 
              : 'from-blue-600 via-purple-600 to-indigo-600'
          }`}>
            Welcome to Agro Bro
          </h1>
          <p className={`text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 px-2 ${
            isDarkMode ? 'text-slate-300' : 'text-gray-600'
          }`}>
            Your AI-powered farming assistant. Choose an option below to get started.
          </p>
        </div>

        {/* Main Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {mainOptions.map((option, index) => (
            <button
              key={index}
              onClick={option.action}
              className={`p-4 sm:p-6 lg:p-8 rounded-3xl border text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl backdrop-blur-sm ${
                getColorClasses(option.color)
              }`}
            >
              <div className="flex justify-center mb-2 sm:mb-4">
                {option.icon}
              </div>
              <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">
                {option.title}
              </h3>
              <p className={`text-xs sm:text-sm ${
                isDarkMode ? 'text-slate-400' : 'text-gray-600'
              }`}>
                {option.description}
              </p>
            </button>
          ))}
        </div>

        {/* Getting Started */}
        <div className={`text-center p-4 sm:p-6 rounded-3xl border backdrop-blur-sm ${
          isDarkMode 
            ? 'bg-blue-900/30 border-blue-700/50 shadow-xl' 
            : 'bg-blue-50/50 border-blue-200/50 shadow-lg'
        }`}>
          <p className={`text-xs sm:text-sm ${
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