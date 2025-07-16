import React, { useState, useRef } from 'react';
import { Stethoscope, Camera, Upload, AlertTriangle, CheckCircle, Loader, X } from 'lucide-react';
import { geminiService, DiseaseIdentificationRequest, DiseaseIdentificationResponse } from '../services/geminiService';

interface DiseaseIdentifierProps {
  onClose: () => void;
  isDarkMode: boolean;
}

const DiseaseIdentifier: React.FC<DiseaseIdentifierProps> = ({ onClose, isDarkMode }) => {
  const [formData, setFormData] = useState<DiseaseIdentificationRequest>({
    symptoms: '',
    cropType: '',
    location: '',
    season: 'spring'
  });
  
  const [result, setResult] = useState<DiseaseIdentificationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target?.result as string;
        setImagePreview(imageData);
        setFormData({ ...formData, imageData });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await geminiService.identifyDisease(formData);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to identify disease');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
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
            <div className="p-2 bg-gradient-to-r from-red-500 to-pink-600 rounded-xl">
              <Stethoscope className="h-6 w-6 text-white" />
            </div>
            <h2 className={`text-2xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Disease Identifier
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
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload Section */}
              <div className={`p-6 border-2 border-dashed rounded-2xl ${
                isDarkMode ? 'border-slate-600 bg-slate-700/30' : 'border-gray-300 bg-gray-50'
              }`}>
                <div className="text-center">
                  <Camera className={`h-12 w-12 mx-auto mb-4 ${
                    isDarkMode ? 'text-slate-400' : 'text-gray-400'
                  }`} />
                  <h3 className={`text-lg font-semibold mb-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Upload Plant Image (Optional)
                  </h3>
                  <p className={`text-sm mb-4 ${
                    isDarkMode ? 'text-slate-400' : 'text-gray-600'
                  }`}>
                    Upload a clear photo of the affected plant for better diagnosis
                  </p>
                  
                  {imagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Plant preview"
                        className="max-w-xs max-h-48 rounded-lg shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setFormData({ ...formData, imageData: undefined });
                        }}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
                    >
                      <Upload className="h-5 w-5" />
                      <span>Choose Image</span>
                    </button>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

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
                    placeholder="e.g., Tomato, Corn, Wheat"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 ${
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
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., California, Texas, Iowa"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 ${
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
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 ${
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
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-700'
                }`}>
                  Symptoms Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.symptoms}
                  onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                  placeholder="Describe what you observe: leaf color changes, spots, wilting, growth issues, etc."
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 resize-none ${
                    isDarkMode
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>

              {error && (
                <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="h-5 w-5" />
                    <span>Identify Disease</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Disease Identification */}
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-xl font-bold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Disease Identification
                  </h3>
                  <div className="flex items-center space-x-4">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      getSeverityColor(result.severity)
                    }`}>
                      {result.severity.toUpperCase()} Severity
                    </div>
                    <div className={`text-lg font-bold ${getConfidenceColor(result.confidence)}`}>
                      {result.confidence}% Confidence
                    </div>
                  </div>
                </div>
                <h4 className="text-2xl font-bold text-red-600 mb-2">{result.disease}</h4>
                <p className={`text-sm ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-600'
                }`}>
                  Spread Risk: <span className="font-medium">{result.spreadRisk}</span>
                </p>
              </div>

              {/* Symptoms */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Identified Symptoms
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.symptoms.map((symptom, index) => (
                    <div key={index} className={`flex items-center space-x-2 p-3 rounded-lg ${
                      isDarkMode ? 'bg-slate-700/30' : 'bg-gray-50'
                    }`}>
                      <CheckCircle className="h-4 w-4 text-red-500" />
                      <span className={isDarkMode ? 'text-slate-300' : 'text-gray-700'}>
                        {symptom}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Causes */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Possible Causes
                </h3>
                <ul className="space-y-2">
                  {result.causes.map((cause, index) => (
                    <li key={index} className={`flex items-start space-x-2 p-3 rounded-lg ${
                      isDarkMode ? 'bg-slate-700/30' : 'bg-gray-50'
                    }`}>
                      <span className="text-red-500 mt-1">•</span>
                      <span className={isDarkMode ? 'text-slate-300' : 'text-gray-700'}>
                        {cause}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Treatment Options */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'
                }`}>
                  <h4 className="font-semibold text-green-600 mb-3">Organic Treatment</h4>
                  <ul className="space-y-2">
                    {result.treatment.organic.map((treatment, index) => (
                      <li key={index} className={`text-sm ${
                        isDarkMode ? 'text-slate-300' : 'text-gray-700'
                      }`}>
                        • {treatment}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-blue-900/20 border-blue-700' : 'bg-blue-50 border-blue-200'
                }`}>
                  <h4 className="font-semibold text-blue-600 mb-3">Chemical Treatment</h4>
                  <ul className="space-y-2">
                    {result.treatment.chemical.map((treatment, index) => (
                      <li key={index} className={`text-sm ${
                        isDarkMode ? 'text-slate-300' : 'text-gray-700'
                      }`}>
                        • {treatment}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`p-4 rounded-xl border ${
                  isDarkMode ? 'bg-purple-900/20 border-purple-700' : 'bg-purple-50 border-purple-200'
                }`}>
                  <h4 className="font-semibold text-purple-600 mb-3">Prevention</h4>
                  <ul className="space-y-2">
                    {result.treatment.preventive.map((prevention, index) => (
                      <li key={index} className={`text-sm ${
                        isDarkMode ? 'text-slate-300' : 'text-gray-700'
                      }`}>
                        • {prevention}
                      </li>
                    ))}
                  </ul>
                </div>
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
                  Analyze Again
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all"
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

export default DiseaseIdentifier;