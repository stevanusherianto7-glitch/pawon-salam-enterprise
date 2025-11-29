import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';

interface EarningsTickerProps {
    salary: number;
    isCheckedIn: boolean;
    checkInTime?: string;
}

export const EarningsTickerWidget: React.FC<EarningsTickerProps> = ({ salary, isCheckedIn, checkInTime }) => {
    const [earnedToday, setEarnedToday] = useState(0);

    // Assumptions for MVP:
    // 22 working days per month
    // 8 working hours per day
    const dailySalary = salary / 22;
    const salaryPerSecond = dailySalary / (8 * 3600);

    useEffect(() => {
        if (!isCheckedIn || !checkInTime) {
            setEarnedToday(0);
            return;
        }

        const updateEarnings = () => {
            const start = new Date(checkInTime).getTime();
            const now = new Date().getTime();
            const elapsedSeconds = (now - start) / 1000;

            // Cap at 8 hours for calculation to avoid infinite money glitch visual
            const cappedSeconds = Math.min(elapsedSeconds, 8 * 3600);

            setEarnedToday(cappedSeconds * salaryPerSecond);
        };

        updateEarnings();
        const interval = setInterval(updateEarnings, 1000); // Update every second
        return () => clearInterval(interval);
    }, [isCheckedIn, checkInTime, salaryPerSecond]);

    return (
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-4 shadow-lg text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-20">
                <DollarSign size={48} />
            </div>

            <div className="relative z-10">
                <div className="flex items-center gap-1 mb-1 opacity-90">
                    <TrendingUp size={12} />
                    <p className="text-[10px] uppercase font-bold tracking-wider">Estimasi Cuan Hari Ini</p>
                </div>

                <h3 className="text-2xl font-bold font-mono tracking-tight">
                    Rp {earnedToday.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </h3>

                <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 w-full bg-black/20 rounded-full overflow-hidden">
                        <div className="h-full bg-white/80 animate-pulse w-full origin-left"></div>
                    </div>
                    <span className="text-[10px] font-bold opacity-80 whitespace-nowrap">Live</span>
                </div>
            </div>
        </div>
    );
};
