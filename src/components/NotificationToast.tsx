import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { NotificationManager, NotificationOptions } from '../utils/notifications';

interface NotificationToastProps {
  isDarkMode: boolean;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ isDarkMode }) => {
  const [notifications, setNotifications] = useState<NotificationOptions[]>([]);

  useEffect(() => {
    const unsubscribe = NotificationManager.getInstance().subscribe(setNotifications);
    return unsubscribe;
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getColorClasses = (type: string) => {
    const baseClasses = isDarkMode 
      ? 'bg-slate-800 border-slate-700 text-slate-100' 
      : 'bg-white border-gray-200 text-gray-900';
    
    switch (type) {
      case 'success':
        return `${baseClasses} border-l-4 border-l-green-500`;
      case 'error':
        return `${baseClasses} border-l-4 border-l-red-500`;
      case 'warning':
        return `${baseClasses} border-l-4 border-l-yellow-500`;
      default:
        return `${baseClasses} border-l-4 border-l-blue-500`;
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-2 right-2 sm:top-4 sm:right-4 z-50 space-y-2 max-w-xs sm:max-w-sm">
      {notifications.map((notification, index) => (
        <div
          key={index}
          className={`p-3 sm:p-4 rounded-lg border shadow-lg backdrop-blur-sm transition-all duration-300 transform ${
            getColorClasses(notification.type)
          }`}
        >
          <div className="flex items-start space-x-2 sm:space-x-3">
            {getIcon(notification.type)}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-xs sm:text-sm">{notification.title}</h4>
              <p className="text-xs sm:text-sm opacity-90 mt-0.5 sm:mt-1">{notification.message}</p>
            </div>
            {!notification.persistent && (
              <button
                onClick={() => NotificationManager.getInstance().remove(index.toString())}
                className={`p-0.5 sm:p-1 rounded-lg transition-colors flex-shrink-0 ${
                  isDarkMode
                    ? 'hover:bg-slate-700 text-slate-400 hover:text-slate-200'
                    : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                }`}
              >
                <X className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;