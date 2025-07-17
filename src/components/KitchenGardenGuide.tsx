import React, { useState } from 'react';
import { X, Sprout, Calendar, Droplets, Sun, Scissors, Bug, Leaf, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

interface KitchenGardenGuideProps {
  onClose: () => void;
  isDarkMode: boolean;
}

const KitchenGardenGuide: React.FC<KitchenGardenGuideProps> = ({ onClose, isDarkMode }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const steps = [
    {
      id: 0,
      title: "Getting Started",
      icon: <Sprout className="h-8 w-8" />,
      content: {
        overview: "Welcome to your kitchen gardening journey! This comprehensive guide will take you from complete beginner to successful home gardener.",
        keyPoints: [
          "Choose the right location with 6-8 hours of sunlight",
          "Start small - a 4x4 feet area is perfect for beginners",
          "Decide between containers, raised beds, or ground planting",
          "Gather basic tools: spade, watering can, gloves, pruning shears"
        ],
        tips: [
          "South-facing locations get the most sunlight",
          "Avoid areas with strong winds or water logging",
          "Start with easy-to-grow vegetables like lettuce, radishes, and herbs"
        ],
        timeline: "Week 1: Planning and site preparation"
      }
    },
    {
      id: 1,
      title: "Soil Preparation",
      icon: <Leaf className="h-8 w-8" />,
      content: {
        overview: "Good soil is the foundation of a successful kitchen garden. Learn how to prepare nutrient-rich soil for your plants.",
        keyPoints: [
          "Test soil pH (ideal range: 6.0-7.0 for most vegetables)",
          "Add 2-4 inches of compost or well-rotted manure",
          "Ensure proper drainage - water should not pool",
          "Remove weeds, rocks, and debris from the area"
        ],
        tips: [
          "Mix 1/3 compost with 2/3 existing soil for containers",
          "Add perlite or sand to heavy clay soil for better drainage",
          "Create raised beds if your soil is poor quality"
        ],
        timeline: "Week 2: Soil testing and amendment"
      }
    },
    {
      id: 2,
      title: "Choosing Your Plants",
      icon: <Calendar className="h-8 w-8" />,
      content: {
        overview: "Select the right vegetables and herbs based on your climate, space, and family preferences.",
        keyPoints: [
          "Cool season crops: lettuce, spinach, peas, carrots (spring/fall)",
          "Warm season crops: tomatoes, peppers, cucumbers, beans (summer)",
          "Year-round herbs: basil, parsley, cilantro, mint",
          "Consider succession planting for continuous harvest"
        ],
        tips: [
          "Start with 3-5 different vegetables to avoid overwhelm",
          "Choose varieties suited to your local climate zone",
          "Read seed packets for spacing and timing information"
        ],
        timeline: "Week 3: Seed/seedling selection and purchase"
      }
    },
    {
      id: 3,
      title: "Planting Techniques",
      icon: <Sprout className="h-8 w-8" />,
      content: {
        overview: "Master the art of planting seeds and transplanting seedlings for optimal growth.",
        keyPoints: [
          "Plant seeds at depth 2-3 times their diameter",
          "Follow spacing guidelines to prevent overcrowding",
          "Water gently after planting to avoid disturbing seeds",
          "Label your plantings with variety and date"
        ],
        tips: [
          "Start seeds indoors 4-6 weeks before last frost for warm crops",
          "Harden off seedlings gradually before transplanting",
          "Plant in rows or blocks for efficient space usage"
        ],
        timeline: "Week 4-5: Planting season begins"
      }
    },
    {
      id: 4,
      title: "Watering & Irrigation",
      icon: <Droplets className="h-8 w-8" />,
      content: {
        overview: "Develop an effective watering strategy to keep your plants healthy and productive.",
        keyPoints: [
          "Water deeply but less frequently to encourage deep roots",
          "Morning watering is best - reduces disease risk",
          "Check soil moisture 1-2 inches deep before watering",
          "Use mulch to retain moisture and reduce watering needs"
        ],
        tips: [
          "Install drip irrigation or soaker hoses for efficiency",
          "Collect rainwater in barrels for sustainable watering",
          "Different plants have different water needs - group accordingly"
        ],
        timeline: "Ongoing: Establish watering routine"
      }
    },
    {
      id: 5,
      title: "Sunlight & Positioning",
      icon: <Sun className="h-8 w-8" />,
      content: {
        overview: "Optimize plant placement to maximize sunlight exposure and growth potential.",
        keyPoints: [
          "Full sun plants need 6-8 hours direct sunlight",
          "Partial shade plants need 3-6 hours sunlight",
          "Tall plants should be on north side to avoid shading others",
          "Rotate crops seasonally to prevent soil depletion"
        ],
        tips: [
          "Use reflective mulch to increase light for lower plants",
          "Consider vertical growing for space-limited areas",
          "Track sun patterns in your garden throughout the day"
        ],
        timeline: "Week 6-8: Monitor and adjust plant positioning"
      }
    },
    {
      id: 6,
      title: "Pest & Disease Management",
      icon: <Bug className="h-8 w-8" />,
      content: {
        overview: "Protect your plants from common pests and diseases using integrated management approaches.",
        keyPoints: [
          "Inspect plants weekly for early problem detection",
          "Use companion planting to naturally repel pests",
          "Apply organic treatments like neem oil when needed",
          "Remove diseased plants immediately to prevent spread"
        ],
        tips: [
          "Encourage beneficial insects with diverse plantings",
          "Use row covers to protect young plants",
          "Practice crop rotation to break pest cycles"
        ],
        timeline: "Week 8-12: Implement pest monitoring routine"
      }
    },
    {
      id: 7,
      title: "Harvesting & Maintenance",
      icon: <Scissors className="h-8 w-8" />,
      content: {
        overview: "Learn when and how to harvest your crops for maximum flavor and continued production.",
        keyPoints: [
          "Harvest in early morning when plants are fully hydrated",
          "Pick vegetables at peak ripeness for best flavor",
          "Regular harvesting encourages continued production",
          "Store harvested produce properly to maintain freshness"
        ],
        tips: [
          "Use clean, sharp tools to avoid plant damage",
          "Harvest leafy greens from outside leaves first",
          "Keep a garden journal to track what works best"
        ],
        timeline: "Week 12+: Begin harvesting mature crops"
      }
    }
  ];

  const toggleStepCompletion = (stepId: number) => {
    if (completedSteps.includes(stepId)) {
      setCompletedSteps(completedSteps.filter(id => id !== stepId));
    } else {
      setCompletedSteps([...completedSteps, stepId]);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep];
  const progressPercentage = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${
        isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl">
              <Sprout className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Kitchen Gardening Guide
              </h2>
              <p className={`text-sm ${
                isDarkMode ? 'text-slate-400' : 'text-gray-600'
              }`}>
                Complete beginner to expert guide
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDarkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className={`p-6 border-b ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium ${
              isDarkMode ? 'text-slate-300' : 'text-gray-700'
            }`}>
              Progress: Step {currentStep + 1} of {steps.length}
            </span>
            <span className={`text-sm font-medium ${
              isDarkMode ? 'text-slate-300' : 'text-gray-700'
            }`}>
              {Math.round(progressPercentage)}% Complete
            </span>
          </div>
          <div className={`w-full bg-gray-200 rounded-full h-2 ${
            isDarkMode ? 'bg-slate-700' : 'bg-gray-200'
          }`}>
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Step Navigation */}
        <div className={`p-4 border-b ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  currentStep === index
                    ? 'bg-green-500 text-white'
                    : completedSteps.includes(step.id)
                      ? isDarkMode
                        ? 'bg-green-900/50 text-green-300 border border-green-700'
                        : 'bg-green-100 text-green-700 border border-green-200'
                      : isDarkMode
                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {completedSteps.includes(step.id) ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <div className="w-4 h-4 flex items-center justify-center">
                    {step.icon}
                  </div>
                )}
                <span>{step.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className={`p-3 rounded-xl ${
              isDarkMode ? 'bg-green-900/50' : 'bg-green-100'
            }`}>
              {currentStepData.icon}
            </div>
            <div>
              <h3 className={`text-2xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {currentStepData.title}
              </h3>
              <p className={`text-sm ${
                isDarkMode ? 'text-slate-400' : 'text-gray-600'
              }`}>
                {currentStepData.content.timeline}
              </p>
            </div>
            <button
              onClick={() => toggleStepCompletion(currentStepData.id)}
              className={`ml-auto p-2 rounded-lg transition-colors ${
                completedSteps.includes(currentStepData.id)
                  ? 'bg-green-500 text-white'
                  : isDarkMode
                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              <CheckCircle className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Overview */}
            <div>
              <p className={`text-base leading-relaxed ${
                isDarkMode ? 'text-slate-300' : 'text-gray-700'
              }`}>
                {currentStepData.content.overview}
              </p>
            </div>

            {/* Key Points */}
            <div>
              <h4 className={`text-lg font-semibold mb-3 ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Key Points
              </h4>
              <ul className="space-y-2">
                {currentStepData.content.keyPoints.map((point, index) => (
                  <li key={index} className={`flex items-start space-x-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tips */}
            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-blue-900/20 border border-blue-700/50' : 'bg-blue-50 border border-blue-200'
            }`}>
              <h4 className={`text-lg font-semibold mb-3 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-800'
              }`}>
                💡 Pro Tips
              </h4>
              <ul className="space-y-2">
                {currentStepData.content.tips.map((tip, index) => (
                  <li key={index} className={`flex items-start space-x-2 text-sm ${
                    isDarkMode ? 'text-blue-200' : 'text-blue-700'
                  }`}>
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Navigation Footer */}
        <div className={`flex items-center justify-between p-6 border-t ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors ${
              currentStep === 0
                ? 'opacity-50 cursor-not-allowed'
                : isDarkMode
                  ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className={`text-sm ${
            isDarkMode ? 'text-slate-400' : 'text-gray-600'
          }`}>
            {completedSteps.length} of {steps.length} steps completed
          </div>

          <button
            onClick={nextStep}
            disabled={currentStep === steps.length - 1}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors ${
              currentStep === steps.length - 1
                ? 'opacity-50 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
            }`}
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default KitchenGardenGuide;