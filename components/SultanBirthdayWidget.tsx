import React from 'react';
import { Employee } from '../types';
import { Gift, Cake, Sparkles } from 'lucide-react';

interface SultanBirthdayWidgetProps {
    employees: Employee[];
    isSelf: boolean;
}

export const SultanBirthdayWidget: React.FC<SultanBirthdayWidgetProps> = ({ employees, isSelf }) => {
    if (employees.length === 0) return null;

    return (
        <div className="relative w-full overflow-hidden rounded-3xl shadow-xl group">
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 animate-gradient-x"></div>
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>

            {/* Confetti / Decor */}
            <div className="absolute top-0 left-0 w-full h-full opacity-30" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/confetti.png")' }}></div>

            <div className="relative z-10 p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="bg-white p-3 rounded-2xl shadow-lg transform group-hover:rotate-12 transition-transform duration-300">
                        <Cake size={24} className="text-pink-500" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg flex items-center gap-2">
                            {isSelf ? "Happy Birthday! 🎉" : "Birthday Alert! 🎂"}
                        </h3>
                        <p className="text-white/90 text-xs font-medium mt-0.5">
                            {isSelf
                                ? "Semoga panjang umur & sukses selalu!"
                                : `Hari ini ${employees.map(e => e.name.split(' ')[0]).join(' & ')} ulang tahun!`}
                        </p>
                    </div>
                </div>

                <div className="bg-white/20 p-2 rounded-full border border-white/30 backdrop-blur-md shadow-sm animate-bounce">
                    <Gift size={20} className="text-white" />
                </div>
            </div>
        </div>
    );
};
