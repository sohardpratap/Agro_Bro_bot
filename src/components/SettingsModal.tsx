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
    if (file) {
      onImportData(file);
      event.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transition-colors ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-xl font-semibold ${
            isDarkMode ? 'text-gray-100' : 'text-gray-900'
          }`}>Settings</h2>
          <button
            onClick={onClose}
            className={`transition-colors ${
              isDarkMode
                ? 'text-gray-500 hover:text-gray-300'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Appearance */}
          <div>
            <h3 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>Appearance</h3>
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Theme
                </label>
                <div className="flex space-x-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'auto', label: 'Auto', icon: Globe }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setLocalSettings({ ...localSettings, theme: value as any })}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                        localSettings.theme === value
                          ? isDarkMode
                            ? 'border-green-500 bg-green-900 text-green-300'
                            : 'border-green-500 bg-green-50 text-green-700'
                          : isDarkMode
                            ? 'border-gray-600 hover:bg-gray-700 text-gray-300'
                            : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Language */}
          <div>
            <h3 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>Language & Region</h3>
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Language
              </label>
              <select
                value={localSettings.language}
                onChange={(e) => setLocalSettings({ ...localSettings, language: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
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
            <h3 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>Chat Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Response Length
                </label>
                <select
                  value={localSettings.responseLength}
                  onChange={(e) => setLocalSettings({ ...localSettings, responseLength: e.target.value as any })}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="short">Short - Quick, concise answers</option>
                  <option value="medium">Medium - Balanced detail</option>
                  <option value="detailed">Detailed - Comprehensive explanations</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className={`text-sm font-medium ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Auto-save conversations</label>
                  <p className={`text-xs ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>Automatically save your chat history</p>
                </div>
                <button
                  onClick={() => setLocalSettings({ ...localSettings, autoSave: !localSettings.autoSave })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings.autoSave ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      localSettings.autoSave ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className={`text-sm font-medium ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Notifications</label>
                  <p className={`text-xs ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>Get notified about important updates</p>
                </div>
                <button
                  onClick={() => setLocalSettings({ ...localSettings, notifications: !localSettings.notifications })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings.notifications ? 'bg-green-500' : 'bg-gray-200'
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
            <h3 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>Data Management</h3>
            <div className="space-y-3">
              <button
                onClick={onExportAllData}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Export All Data</span>
              </button>

              <button
                onClick={handleImportClick}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                <Upload className="h-4 w-4" />
                <span>Import Data</span>
              </button>

              <button
                onClick={onClearAllData}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                <span>Clear All Data</span>
              </button>
            </div>
          </div>

          {/* About */}
          <div>
            <h3 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>About Agro Buddy</h3>
            <div className={`p-4 rounded-lg ${
              isDarkMode ? 'bg-green-900' : 'bg-green-50'
            }`}>
              <p className={`text-sm mb-2 ${
                isDarkMode ? 'text-green-300' : 'text-green-800'
              }`}>
                <strong>Version:</strong> 1.0.0
              </p>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                Agro Buddy is your AI-powered farming assistant, designed to help farmers with crop management, 
                livestock care, weather planning, and agricultural best practices.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`flex items-center justify-end space-x-3 p-6 border-t ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 transition-colors ${
              isDarkMode
                ? 'text-gray-300 hover:text-gray-100'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default SettingsModal;