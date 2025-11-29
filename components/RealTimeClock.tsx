import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const RealTimeClock: React.FC = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/40 shadow-sm mb-4">
            <div className="flex items-center gap-2 text-orange-600 mb-1">
                <Clock size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Waktu Sekarang</span>
            </div>
            <div className="text-3xl font-bold text-gray-800 font-heading tracking-tight">
                {formatTime(time)}
            </div>
            <div className="text-xs font-medium text-gray-500 mt-1">
                {formatDate(time)}
            </div>
        </div>
    );
};
