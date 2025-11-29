import React from 'react';
import { User, Calendar, MapPin, Briefcase, Hash } from 'lucide-react';
import { Employee } from '../types';

interface DigitalIdCardProps {
    user: Employee;
}

export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({ user }) => {
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    return (
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-4 shadow-xl text-white relative overflow-hidden border border-slate-700">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -ml-10 -mb-10"></div>

            <div className="flex items-start gap-4 relative z-10">
                {/* Avatar Section */}
                <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-xl border-2 border-white/20 overflow-hidden shadow-lg bg-slate-700">
                        <img
                            src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="mt-2 text-center">
                        <span className="px-2 py-0.5 bg-orange-500/20 text-orange-300 text-[10px] font-bold rounded-full border border-orange-500/30 uppercase tracking-wider">
                            {user.role}
                        </span>
                    </div>
                </div>

                {/* Info Section */}
                <div className="flex-1 min-w-0 space-y-2">
                    <div>
                        <h3 className="text-lg font-bold truncate leading-tight">{user.name}</h3>
                        <p className="text-xs text-slate-400 truncate">{user.department}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                            <Hash size={12} className="text-slate-500" />
                            <span className="font-mono opacity-80">{user.id}</span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-300">
                            <Calendar size={12} className="text-slate-500" />
                            <span>Join: {formatDate(user.joinDate)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-300">
                            <User size={12} className="text-slate-500" />
                            <span>Lahir: {formatDate(user.birthDate)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-300">
                            <MapPin size={12} className="text-slate-500" />
                            <span className="truncate">{user.address || 'Alamat belum diisi'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Decoration */}
            <div className="mt-3 pt-3 border-t border-white/5 flex justify-between items-end">
                <div className="text-[10px] text-slate-500 font-mono">
                    PAWON SALAM RESTO
                </div>
                <div className="flex gap-1">
                    <div className="w-8 h-1 bg-orange-500 rounded-full"></div>
                    <div className="w-2 h-1 bg-slate-600 rounded-full"></div>
                </div>
            </div>
        </div>
    );
};
