import React from 'react';
import { Leaf, MessageSquare, Camera, Mic, FileText, Zap, Shield, Globe } from 'lucide-react';

interface WelcomeScreenProps {
  onQuickAction: (question: string) => void;
  isDarkMode: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onQuickAction, isDarkMode }) => {
  const quickStartQuestions = [
    {
      icon: <Leaf className="h-5 w-5" />,
      title: "Crop Management",
      question: "How do I improve my crop yield this season?",
      description: "Get advice on planting, fertilizing, and harvesting"
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      title: "Disease Diagnosis",
      question: "My plants have yellow spots on leaves. What could this be?",
      description: "Identify and treat plant diseases quickly"
    },
    {
      icon: <Camera className="h-5 w-5" />,
      title: "Pest Identification",
      question: "I found insects on my crops. How do I identify and control them?",
      description: "Upload photos for instant pest identification"
    },
    {
      icon: <FileText className="h-5 w-5" />,
      title: "Soil Analysis",
      question: "How do I interpret my soil test results?",
      description: "Get fertilizer recommendations based on soil data"
    }
  ];

  const features = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Instant Answers",
      description: "Get immediate responses to your farming questions"
    },
    {
      icon: <Camera className="h-6 w-6" />,
      title: "Image Analysis",
      description: "Upload photos for crop disease and pest identification"
    },
    {
      icon: <Mic className="h-6 w-6" />,
      title: "Voice Input",
      description: "Ask questions hands-free while working in the field"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Expert Knowledge",
      description: "Access comprehensive agricultural expertise 24/7"
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: "Multi-Language",
      description: "Available in multiple languages for global farmers"
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Document Analysis",
      description: "Upload soil reports and get personalized recommendations"
    }
  ];

  return (
    <div className={`flex-1 overflow-y-auto transition-all duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'
    }`}>
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-4 rounded-2xl shadow-2xl">
              <Leaf className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className={`text-5xl font-bold mb-4 bg-gradient-to-r bg-clip-text text-transparent ${
            isDarkMode 
              ? 'from-emerald-400 to-green-400' 
              : 'from-emerald-600 to-green-600'
          }`}>
            Welcome to Agro Buddy
          </h1>
          <p className={`text-xl mb-8 max-w-2xl mx-auto ${
            isDarkMode ? 'text-slate-300' : 'text-gray-600'
          }`}>
            Your AI-powered farming assistant. Get expert advice on crops, livestock, 
            weather, pest management, and everything agriculture-related.
          </p>
          <div className={`inline-flex items-center space-x-2 px-6 py-3 rounded-full ${
            isDarkMode 
              ? 'bg-emerald-900/30 text-emerald-300 border border-emerald-700/50' 
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          }`}>
            <Zap className="h-4 w-4" />
            <span className="font-medium">Available 24/7 • Multilingual • Expert Knowledge</span>
          </div>
        </div>

        {/* Quick Start Questions */}
        <div className="mb-16">
          <h2 className={`text-2xl font-bold text-center mb-8 ${
            isDarkMode ? 'text-slate-100' : 'text-gray-900'
          }`}>
            Quick Start Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quickStartQuestions.map((item, index) => (
              <button
                key={index}
                onClick={() => onQuickAction(item.question)}
                className={`p-6 rounded-2xl border text-left transition-all duration-200 hover:scale-105 hover:shadow-xl ${
                  isDarkMode
                    ? 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-700/50 hover:border-emerald-500/50'
                    : 'bg-white border-gray-200 hover:bg-emerald-50 hover:border-emerald-300 shadow-sm hover:shadow-lg'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-xl ${
                    isDarkMode 
                      ? 'bg-emerald-900/50 text-emerald-300' 
                      : 'bg-emerald-100 text-emerald-600'
                  }`}>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold mb-2 ${
                      isDarkMode ? 'text-slate-100' : 'text-gray-900'
                    }`}>
                      {item.title}
                    </h3>
                    <p className={`text-sm mb-3 ${
                      isDarkMode ? 'text-slate-300' : 'text-gray-600'
                    }`}>
                      {item.description}
                    </p>
                    <p className={`text-sm font-medium ${
                      isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
                    }`}>
                      "{item.question}"
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className={`text-2xl font-bold text-center mb-8 ${
            isDarkMode ? 'text-slate-100' : 'text-gray-900'
          }`}>
            Powerful Features for Modern Farmers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl border transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-slate-800/30 border-slate-700/50'
                    : 'bg-white border-gray-200 shadow-sm'
                }`}
              >
                <div className={`p-3 rounded-xl w-fit mb-4 ${
                  isDarkMode 
                    ? 'bg-emerald-900/50 text-emerald-300' 
                    : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {feature.icon}
                </div>
                <h3 className={`font-semibold mb-2 ${
                  isDarkMode ? 'text-slate-100' : 'text-gray-900'
                }`}>
                  {feature.title}
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-slate-400' : 'text-gray-600'
                }`}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Getting Started */}
        <div className={`p-8 rounded-2xl border ${
          isDarkMode 
            ? 'bg-gradient-to-r from-emerald-900/30 to-green-900/30 border-emerald-700/50' 
            : 'bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200'
        }`}>
          <h2 className={`text-2xl font-bold text-center mb-6 ${
            isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
          }`}>
            Ready to Get Started?
          </h2>
          <div className={`text-center ${
            isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
          }`}>
            <p className="mb-4">
              Simply type your farming question below, upload an image of your crops, 
              or use voice input to get instant expert advice.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <span className="flex items-center space-x-1">
                <MessageSquare className="h-4 w-4" />
                <span>Ask questions</span>
              </span>
              <span className="flex items-center space-x-1">
                <Camera className="h-4 w-4" />
                <span>Upload photos</span>
              </span>
              <span className="flex items-center space-x-1">
                <Mic className="h-4 w-4" />
                <span>Voice input</span>
              </span>
              <span className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>Share documents</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;