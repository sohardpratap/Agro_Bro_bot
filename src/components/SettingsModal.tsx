import React, { useState } from 'react';
import { X, Moon, Sun, Globe, Bell, Save, Download, Upload, Trash2 } from 'lucide-react';
import { UserSettings } from '../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
  onExportAllData: () => void;
  onImportData: (file: File) => void;
  onClearAllData: () => void;
  isDarkMode: boolean;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onExportAllData,
  onImportData,
  onClearAllData,
  isDarkMode
}) => {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateSettings(localSettings);
    onClose();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (file.type !== 'application/json') {
      NotificationManager.getInstance().show({
        title: 'Invalid File Type',
        message: 'Please select a JSON file',
        type: 'error'
      });
      return;
    }
    
    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      NotificationManager.getInstance().show({
        title: 'File Too Large',
        message: 'Please select a file smaller than 5MB',
        type: 'error'
      });
      return;
    }
    
    try {
      onImportData(file);
      event.target.value = '';
      if (localSettings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Import Started',
          message: 'Data import initiated...',
          type: 'info'
        });
      }
    } catch (error) {
      console.error('Error importing file:', error);
      NotificationManager.getInstance().show({
        title: 'Import Failed',
        message: 'Error importing file. Please try again.',
        type: 'error'
      });
    }
  };

  const handleExportClick = () => {
    try {
      onExportAllData();
      if (localSettings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Export Complete',
          message: 'Data export completed successfully!',
          type: 'success'
        });
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      NotificationManager.getInstance().show({
        title: 'Export Failed',
        message: 'Error exporting data. Please try again.',
        type: 'error'
      });
    }
  };

  const handleClearDataClick = () => {
    if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      return;
    }
    
    try {
      onClearAllData();
      if (localSettings.notifications) {
        NotificationManager.getInstance().show({
          title: 'Data Cleared',
          message: 'All data cleared successfully!',
          type: 'success'
        });
      }
    } catch (error) {
      console.error('Error clearing data:', error);
      NotificationManager.getInstance().show({
        title: 'Clear Failed',
        message: 'Error clearing data. Please try again.',
        type: 'error'
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className={`rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto transition-all duration-300 ${
        isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 sm:p-6 border-b ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-xl sm:text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
            isDarkMode 
              ? 'from-emerald-400 to-green-400' 
              : 'from-emerald-600 to-green-600'
          }`}>
            Settings
          </h2>
          <button
            onClick={onClose}
            className={`p-1.5 sm:p-2 rounded-xl transition-all duration-200 ${
              isDarkMode
                ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-6 sm:space-y-8">
          {/* Appearance */}
          <div>
            <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
              isDarkMode ? 'text-slate-100' : 'text-gray-900'
            }`}>Appearance</h3>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 sm:mb-3 ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-700'
                }`}>
                  Theme
                </label>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'auto', label: 'Auto', icon: Globe }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setLocalSettings({ ...localSettings, theme: value as any })}
                      className={`flex flex-col items-center space-y-1.5 sm:space-y-2 p-3 sm:p-4 rounded-xl border transition-all duration-200 ${
                        localSettings.theme === value
                          ? isDarkMode
                            ? 'border-emerald-500 bg-emerald-900/50 text-emerald-300 shadow-lg'
                            : 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md'
                          : isDarkMode
                            ? 'border-slate-600 hover:bg-slate-700 text-slate-300'
                            : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                      <span className="font-medium text-xs sm:text-sm">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Language */}
          <div>
            <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
              isDarkMode ? 'text-slate-100' : 'text-gray-900'
            }`}>Language & Region</h3>
            <div>
              <label className={`block text-sm font-medium mb-1.5 sm:mb-2 ${
                isDarkMode ? 'text-slate-300' : 'text-gray-700'
              }`}>
                Language
              </label>
              <select
                value={localSettings.language}
                onChange={(e) => setLocalSettings({ ...localSettings, language: e.target.value })}
                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                  isDarkMode
                    ? 'bg-slate-700 border-slate-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="hi">हिन्दी</option>
                <option value="zh">中文</option>
              </select>
            </div>
          </div>

          {/* Chat Preferences */}
          <div>
            <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
              isDarkMode ? 'text-slate-100' : 'text-gray-900'
            }`}>Chat Preferences</h3>
            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className={`block text-sm font-medium mb-1.5 sm:mb-2 ${
                  isDarkMode ? 'text-slate-300' : 'text-gray-700'
                }`}>
                  Response Length
                </label>
                <select
                  value={localSettings.responseLength}
                  onChange={(e) => setLocalSettings({ ...localSettings, responseLength: e.target.value as any })}
                  className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                    isDarkMode
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="short">Short - Quick, concise answers</option>
                  <option value="medium">Medium - Balanced detail</option>
                  <option value="detailed">Detailed - Comprehensive explanations</option>
                </select>
              </div>

              <div className={`flex items-center justify-between p-3 sm:p-4 rounded-xl ${
                isDarkMode ? 'bg-slate-700/50' : 'bg-gray-50'
              }`}>
                <div>
                  <label className={`text-sm font-medium block ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>Auto-save conversations</label>
                  <p className={`text-xs mt-0.5 sm:mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-gray-500'
                  }`}>Automatically save your chat history</p>
                </div>
                <button
                  onClick={() => setLocalSettings({ ...localSettings, autoSave: !localSettings.autoSave })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings.autoSave ? 'bg-emerald-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      localSettings.autoSave ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className={`flex items-center justify-between p-3 sm:p-4 rounded-xl ${
                isDarkMode ? 'bg-slate-700/50' : 'bg-gray-50'
              }`}>
                <div>
                  <label className={`text-sm font-medium block ${
                    isDarkMode ? 'text-slate-300' : 'text-gray-700'
                  }`}>Notifications</label>
                  <p className={`text-xs mt-0.5 sm:mt-1 ${
                    isDarkMode ? 'text-slate-400' : 'text-gray-500'
                  }`}>Get notified about important updates</p>
                </div>
                <button
                  onClick={() => setLocalSettings({ ...localSettings, notifications: !localSettings.notifications })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings.notifications ? 'bg-emerald-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      localSettings.notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div>
            <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
              isDarkMode ? 'text-slate-100' : 'text-gray-900'
            }`}>Data Management</h3>
            <div className="grid grid-cols-1 gap-2 sm:gap-3">
              <button
                onClick={handleExportClick}
                className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm sm:text-base">Export All Data</span>
              </button>

              <button
                onClick={handleImportClick}
                className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Upload className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm sm:text-base">Import Data</span>
              </button>

              <button
                onClick={handleClearDataClick}
                className="w-full flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm sm:text-base">Clear All Data</span>
              </button>
            </div>
          </div>

          {/* About */}
          <div>
            <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
              isDarkMode ? 'text-slate-100' : 'text-gray-900'
            }`}>About Agro Buddy</h3>
            <div className={`p-4 sm:p-6 rounded-xl ${
              isDarkMode ? 'bg-emerald-900/30 border border-emerald-700/50' : 'bg-emerald-50 border border-emerald-200'
            }`}>
              <p className={`text-sm mb-2 sm:mb-3 ${
                isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
              }`}>
                <strong>Version:</strong> 1.0.0
              </p>
              <p className={`text-sm ${
                isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
              }`}>
                Agro Buddy is your AI-powered farming assistant, designed to help farmers with crop management, 
                livestock care, weather planning, and agricultural best practices.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3 p-4 sm:p-6 border-t ${
          isDarkMode ? 'border-slate-700' : 'border-gray-200'
        }`}>
          <button
            onClick={onClose}
            className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all duration-200 text-sm sm:text-base ${
              isDarkMode
                ? 'text-slate-300 hover:text-slate-100 hover:bg-slate-700'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            }`}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 text-sm sm:text-base"
          >
            <Save className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="font-medium">Save Changes</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default SettingsModal;