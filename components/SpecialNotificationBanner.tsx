import React from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { Gift, X } from 'lucide-react';

export const SpecialNotificationBanner: React.FC = () => {
  const { isSpecialNotificationVisible, specialNotification, hideSpecialNotification } = useNotificationStore();

  if (!isSpecialNotificationVisible || !specialNotification) {
    return null;
  }

  // Adjust top padding if impersonation banner is active
  const topPosition = document.querySelector('.fixed.top-0.z-\\[100\\]') ? 'top-16' : 'top-4';

  return (
    <div className={`fixed ${topPosition} left-0 right-0 z-[150] px-4 flex justify-center animate-slide-in-down`}>
      <div className="w-full max-w-md bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-2xl p-1 shadow-2xl">
        <div className="bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/30 flex items-center gap-4 relative">
          <div className="p-2 bg-white/20 rounded-full border border-white/30 shadow-inner animate-pulse-slow">
            <Gift size={24} className="text-white" />
          </div>
          <p className="flex-1 text-sm font-bold text-white drop-shadow-sm">
            {specialNotification.message}
          </p>
          <button
            onClick={hideSpecialNotification}
            className="p-1 rounded-full bg-black/10 hover:bg-black/20 text-white/80 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
