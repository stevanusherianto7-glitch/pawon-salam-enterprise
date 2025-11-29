import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface ShiftPulseProps {
    startTime: string; // HH:mm
    endTime: string;   // HH:mm
    onClick?: () => void;
}

export const ShiftPulseWidget: React.FC<ShiftPulseProps> = ({ startTime, endTime, onClick }) => {
    const [progress, setProgress] = useState(0);
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const calculateProgress = () => {
            const now = new Date();
            const [startHour, startMinute] = startTime.split(':').map(Number);
            const [endHour, endMinute] = endTime.split(':').map(Number);

            const start = new Date(now);
            start.setHours(startHour, startMinute, 0);

            const end = new Date(now);
            end.setHours(endHour, endMinute, 0);

            // Handle overnight shifts
            if (end < start) {
                end.setDate(end.getDate() + 1);
            }

            const totalDuration = end.getTime() - start.getTime();
            const elapsed = now.getTime() - start.getTime();

            if (elapsed < 0) {
                setProgress(0);
                setTimeLeft('Belum Mulai');
            } else if (elapsed > totalDuration) {
                setProgress(100);
                setTimeLeft('Selesai');
            } else {
                const percent = (elapsed / totalDuration) * 100;
                setProgress(percent);

                const remaining = totalDuration - elapsed;
                const hours = Math.floor(remaining / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(`${hours}j ${minutes}m`);
            }
        };

        calculateProgress();
        const interval = setInterval(calculateProgress, 60000); // Update every minute
        return () => clearInterval(interval);
    }, [startTime, endTime]);

    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div
            onClick={onClick}
            className={`bg-white/80 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/50 flex items-center justify-between relative overflow-hidden ${onClick ? 'cursor-pointer active:scale-98 transition-transform hover:shadow-xl' : ''}`}
        >
            <div className="z-10">
                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Sisa Shift</p>
                <h3 className="text-xl font-bold text-gray-800 font-heading mt-1">{timeLeft}</h3>
                <p className="text-[10px] text-gray-500 font-medium">Progress: {Math.round(progress)}%</p>
            </div>

            <div className="relative flex items-center justify-center">
                {/* Glowing Background Effect */}
                <div className="absolute inset-0 bg-blue-400 blur-xl opacity-20 rounded-full"></div>

                <svg className="transform -rotate-90 w-16 h-16">
                    <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-gray-200"
                    />
                    <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="text-blue-500 transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute text-blue-600">
                    <Clock size={14} />
                </div>
            </div>
        </div>
    );
};
