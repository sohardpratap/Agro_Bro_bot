import React, { useState } from 'react';
import { Calculator, DollarSign, TrendingUp, AlertCircle, Loader } from 'lucide-react';
import { geminiService, CostCalculationRequest, CostCalculationResponse } from '../services/geminiService';

interface CostCalculatorProps {
  onClose: () => void;
  isDarkMode: boolean;
}

const CostCalculator: React.FC<CostCalculatorProps> = ({ onClose, isDarkMode }) => {
  const [formData, setFormData] = useState<CostCalculationRequest>({
    cropType: '',
    farmSize: 1,
    location: '',
    season: 'spring',
    farmingMethod: 'conventional'
  });
  
  const [result, setResult] = useState<CostCalculationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await geminiService.calculateCost(formData);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate costs');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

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
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <h2 className={`text-2xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Farming Cost Calculator
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDarkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    Crop Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.cropType}
                    onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
                    placeholder="e.g., Corn, Wheat, Tomatoes"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    Farm Size (acres) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.1"
                    step="0.1"
                    value={formData.farmSize}
                    onChange={(e) => setFormData({ ...formData, farmSize: parseFloat(e.target.value) })}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., California, Texas, Iowa"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    Season
                  </label>
                  <select
                    value={formData.season}
                    onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode
                        ? 'bg-slate-700 border-slate-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="spring">Spring</option>
                    <option value="summer">Summer</option>
                    <option value="fall">Fall</option>
                    <option value="winter">Winter</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    Farming Method
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['conventional', 'organic', 'mixed'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setFormData({ ...formData, farmingMethod: method })}
                        className={`p-3 rounded-xl border transition-all ${
                          formData.farmingMethod === method
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : isDarkMode
                              ? 'border-slate-600 hover:bg-slate-700 text-slate-300'
                              : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        {method.charAt(0).toUpperCase() + method.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>Calculating...</span>
                  </>
                ) : (
                  <>
                    <Calculator className="h-5 w-5" />
                    <span>Calculate Costs</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Cost Summary */}
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-xl font-bold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Total Estimated Cost
                  </h3>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-6 w-6 text-blue-500" />
                    <span className="text-3xl font-bold text-blue-600">
                      {formatCurrency(result.totalCost)}
                    </span>
                  </div>
                </div>
                <p className={`text-sm ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-600'
                }`}>
                  For {formData.farmSize} acres of {formData.cropType} using {formData.farmingMethod} methods
                </p>
              </div>

              {/* Cost Breakdown */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Cost Breakdown
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(result.breakdown).map(([category, amount]) => (
                    <div key={category} className={`p-4 rounded-xl border ${
                      isDarkMode ? 'bg-slate-700/30 border-slate-600' : 'bg-gray-50 border-gray-200'
                    }`}>
                      <div className={`text-sm font-medium mb-1 ${
                        isDarkMode ? 'text-slate-300' : 'text-gray-600'
                      }`}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </div>
                      <div className="text-lg font-bold text-blue-600">
                        {formatCurrency(amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Profitability Analysis */}
              <div className={`p-6 rounded-2xl border ${
                result.profitability.estimatedProfit > 0
                  ? isDarkMode ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'
                  : isDarkMode ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center space-x-2 mb-4">
                  <TrendingUp className={`h-6 w-6 ${
                    result.profitability.estimatedProfit > 0 ? 'text-green-500' : 'text-red-500'
                  }`} />
                  <h3 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Profitability Analysis
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                      Expected Yield
                    </div>
                    <div className="font-bold">{result.profitability.expectedYield} units</div>
                  </div>
                  <div>
                    <div className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                      Market Price
                    </div>
                    <div className="font-bold">{formatCurrency(result.profitability.marketPrice)}/unit</div>
                  </div>
                  <div>
                    <div className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                      Est. Revenue
                    </div>
                    <div className="font-bold text-green-600">
                      {formatCurrency(result.profitability.estimatedRevenue)}
                    </div>
                  </div>
                  <div>
                    <div className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                      Est. Profit
                    </div>
                    <div className={`font-bold ${
                      result.profitability.estimatedProfit > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(result.profitability.estimatedProfit)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Recommendations
                </h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, index) => (
                    <li key={index} className={`flex items-start space-x-2 p-3 rounded-lg ${
                      isDarkMode ? 'bg-slate-700/30' : 'bg-gray-50'
                    }`}>
                      <span className="text-blue-500 mt-1">•</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-gray-700'}>
                        {rec}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setResult(null)}
                  className={`flex-1 px-6 py-3 border rounded-xl transition-colors ${
                    isDarkMode
                      ? 'border-slate-600 text-slate-300 hover:bg-slate-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Calculate Again
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CostCalculator;