import React from 'react';
import { EmployeeOfTheMonth } from '../types';
import { Crown, Star, Trophy } from 'lucide-react';

interface SultanEOTMWidgetProps {
    winner: EmployeeOfTheMonth;
}

export const SultanEOTMWidget: React.FC<SultanEOTMWidgetProps> = ({ winner }) => {
    return (
        <div className="relative w-full h-48 rounded-3xl overflow-hidden shadow-2xl shadow-amber-900/20 group cursor-pointer transform transition-all hover:scale-[1.02]">
            {/* Background with Gradient & Texture */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900"></div>
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>

            {/* Gold Glow Effects */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl -mr-10 -mt-10 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl -ml-5 -mb-5"></div>

            <div className="relative z-10 h-full flex items-center px-6 gap-5">
                {/* Avatar Section */}
                <div className="relative">
                    <div className="absolute -top-6 -left-4 text-amber-400 animate-bounce">
                        <Crown size={32} fill="currentColor" />
                    </div>
                    <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-b from-amber-300 via-yellow-500 to-amber-700 shadow-lg shadow-amber-500/30">
                        <img
                            src={winner.avatarUrl || `https://ui-avatars.com/api/?name=${winner.name}`}
                            alt={winner.name}
                            className="w-full h-full rounded-full object-cover border-2 border-black"
                        />
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-400 shadow-sm whitespace-nowrap">
                        {winner.achievementBadge || 'Star Employee'}
                    </div>
                </div>

                {/* Info Section */}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <Trophy size={14} className="text-amber-400" />
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Employee of the Month</span>
                    </div>

                    <h3 className="text-xl font-bold text-white leading-tight mb-1">{winner.name}</h3>
                    <p className="text-xs text-gray-400 font-medium mb-3 line-clamp-2">{winner.description || 'Atas dedikasi dan kinerja luar biasa bulan ini.'}</p>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg border border-white/5">
                            <Star size={12} className="text-yellow-400 fill-yellow-400" />
                            <span className="text-xs font-bold text-white">{winner.avgScore}</span>
                        </div>
                        <span className="text-[10px] text-gray-500 font-medium">{winner.department}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
