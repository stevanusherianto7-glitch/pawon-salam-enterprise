import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { jobdeskApi } from '../../services/api';
import { useNotificationStore } from '../../store/notificationStore';
import { CheckCircle2, Circle, Loader2, ArrowLeft, Sparkles } from 'lucide-react';
import { useHaptic } from '../../hooks/useHaptic';
import confetti from 'canvas-confetti';

interface JobdeskScreenProps {
    onBack: () => void;
}

export const JobdeskScreen: React.FC<JobdeskScreenProps> = ({ onBack }) => {
    const { user } = useAuthStore();
    const { showNotification } = useNotificationStore();
    const [items, setItems] = useState<string[]>([]);
    const [completedIds, setCompletedIds] = useState<string[]>([]);
    const [managerNote, setManagerNote] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const haptic = useHaptic();

    useEffect(() => {
        const loadJobdesk = async () => {
            if (!user) return;
            setLoading(true);
            try {
                // 1. Get Master Items
                const itemsRes = await jobdeskApi.getItems();
                if (itemsRes.success) {
                    // Use user.area directly as it is strongly typed in User interface
                    const area = user.area;
                    setItems(itemsRes.data.jobdesk[area] || []);
                }

                // 2. Get Today's Progress
                const progressRes = await jobdeskApi.getToday(user.id);
                if (progressRes.success && progressRes.data) {
                    const savedChecks = progressRes.data.completedTaskIds;
                    setCompletedIds(savedChecks || []);
                    setManagerNote(progressRes.data.managerNote || null);
                }
            } catch (error) {
                console.error(error);
                showNotification('Gagal memuat jobdesk', 'error');
            } finally {
                setLoading(false);
            }
        };
        loadJobdesk();
    }, [user]);

    const toggleTask = async (task: string) => {
        haptic.trigger(); // Haptic feedback on tap

        const isCompleted = completedIds.includes(task);
        const newCompleted = isCompleted
            ? completedIds.filter(id => id !== task)
            : [...completedIds, task];

        setCompletedIds(newCompleted);

        // Auto-save
        try {
            setSaving(true);
            await jobdeskApi.submit({
                employeeId: user!.id,
                area: user!.area,
                completedTaskIds: newCompleted
            });

            // Trigger Confetti if all tasks completed
            if (!isCompleted && newCompleted.length === items.length) {
                haptic.success();
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
                showNotification('Luar biasa! Semua tugas selesai!', 'success');
            }

        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin text-orange-500" />
        </div>
    );

    const progress = items.length > 0 ? Math.round((completedIds.length / items.length) * 100) : 0;
    const areaFullName = user?.area === 'BOH' ? 'BOH (Back of House)' : 'FOH (Front of House)';

    return (
        <div className="min-h-screen bg-gray-100 pb-20 font-sans">
            {/* Header with Orange Gradient */}
            <div className="bg-gradient-to-r from-orange-400 to-orange-500 px-5 pt-12 pb-8 rounded-b-[30px] shadow-lg shadow-orange-200/50 sticky top-0 z-10">
                <div className="flex items-center gap-3 mb-6">
                    <button onClick={onBack} className="p-2 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-sm transition-all">
                        <ArrowLeft size={24} className="text-white" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white leading-tight">Daily Jobdesk Staff</h1>
                        <p className="text-sm text-orange-100 font-medium">Rincian Pekerjaan {areaFullName}</p>
                    </div>
                </div>

                {/* Progress Bar Container */}
                <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-bold text-sm">Progress Harian</span>
                        <span className="text-white font-bold text-sm">{progress}% Selesai</span>
                    </div>
                    <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-green-400 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Checklist Content */}
            <div className="px-5 -mt-4 relative z-20">
                <div className="bg-white rounded-[25px] shadow-xl shadow-gray-200/50 p-6 min-h-[500px]">
                    <div className="flex items-center gap-2 mb-6">
                        <CheckCircle2 className="text-orange-500" size={20} />
                        <h2 className="font-bold text-gray-800 text-lg">Daftar Tugas</h2>
                    </div>

                    {items.length === 0 ? (
                        <div className="text-center py-20 text-gray-400">Tidak ada tugas hari ini.</div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((item, index) => {
                                const isChecked = completedIds.includes(item);
                                return (
                                    <div
                                        key={index}
                                        onClick={() => toggleTask(item)}
                                        className={`p-4 rounded-xl border-b border-gray-50 flex items-start gap-4 transition-all active:scale-[0.98] cursor-pointer group ${isChecked ? 'bg-green-50/50' : 'hover:bg-gray-50'}`}
                                    >
                                        <div className={`mt-0.5 transition-all duration-300 ${isChecked ? 'text-green-500 scale-110' : 'text-gray-300 group-hover:text-gray-400'}`}>
                                            {isChecked ? (
                                                <div className="bg-green-500 text-white rounded-md p-0.5">
                                                    <CheckCircle2 size={18} className="fill-green-500 text-white" />
                                                </div>
                                            ) : (
                                                <Circle size={24} strokeWidth={1.5} className="rounded-md" />
                                            )}
                                        </div>
                                        <span className={`text-[15px] leading-relaxed transition-all duration-300 ${isChecked ? 'text-gray-400 line-through decoration-gray-300' : 'text-gray-600 font-medium'}`}>
                                            {item}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Manager Feedback Section */}
                    {managerNote && (
                        <div className="mt-6 bg-orange-50 rounded-2xl p-5 border border-orange-100 animate-slide-up">
                            <div className="flex items-start gap-3">
                                <div className="bg-orange-100 p-2 rounded-full text-orange-600">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 mb-1">Catatan Manager</h3>
                                    <p className="text-sm text-gray-600 italic">"{managerNote}"</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {saving && (
                <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 backdrop-blur-md z-50">
                    <Loader2 size={12} className="animate-spin" /> Menyimpan...
                </div>
            )}

            <div className="h-20"></div>
        </div>
    );
};
