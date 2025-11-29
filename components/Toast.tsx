

import React from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';
import { colors } from '../theme/colors';

export const ToastContainer: React.FC = () => {
  const { notifications, removeNotification } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 left-4 md:left-auto md:w-96 z-[200] space-y-2 pointer-events-none">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md animate-fade-in-down transition-all transform hover:scale-[1.02]"
          style={{
            backgroundColor: 
              notification.type === 'success' ? '#F0FDF4' : // green-50
              notification.type === 'error' ? '#FEF2F2' :   // red-50
              notification.type === 'warning' ? '#FFFBEB' : // yellow-50
              '#EFF6FF', // blue-50
            borderColor: 
              notification.type === 'success' ? '#BBF7D0' :
              notification.type === 'error' ? '#FECACA' :
              notification.type === 'warning' ? '#FDE68A' :
              '#BFDBFE'
          }}
        >
          {/* Icon */}
          <div className="shrink-0 mt-0.5">
            {notification.type === 'success' && <CheckCircle2 size={20} className="text-green-600" />}
            {notification.type === 'error' && <AlertCircle size={20} className="text-red-600" />}
            {notification.type === 'warning' && <AlertTriangle size={20} className="text-yellow-600" />}
            {notification.type === 'info' && <Info size={20} className="text-blue-600" />}
          </div>

          {/* Content */}
          <div className="flex-1">
             <h4 className={`text-sm font-bold ${
                notification.type === 'success' ? 'text-green-800' :
                notification.type === 'error' ? 'text-red-800' :
                notification.type === 'warning' ? 'text-yellow-800' :
                'text-blue-800'
             }`}>
               {notification.type === 'success' ? 'Berhasil' : 
                notification.type === 'error' ? 'Gagal' : 
                notification.type === 'warning' ? 'Peringatan' : 'Info'}
             </h4>
             <p className={`text-xs font-medium mt-0.5 ${
                notification.type === 'success' ? 'text-green-600' :
                notification.type === 'error' ? 'text-red-600' :
                notification.type === 'warning' ? 'text-yellow-600' :
                'text-blue-600'
             }`}>
               {notification.message}
             </p>
          </div>

          {/* Close Button */}
          <button 
            onClick={() => removeNotification(notification.id)}
            className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};