import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { jobdeskApi, attendanceApi } from '../../services/api';
import { Star, RefreshCw, X, Save, ChevronLeft, MinusCircle, Calendar, Sparkles, TrendingUp, FileText, LogOut, Search, Filter, Users, Clock } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import { colors } from '../../theme/colors';

// Descriptions mapping based on user's previous input
const CRITERIA_DESCRIPTIONS: Record<string, string> = {
    // GENERAL
    'Kehadiran & Ketepatan Waktu': 'Datang tepat waktu, siap kerja sesuai jadwal',
    'Kerapihan & Kebersihan Diri': 'Seragam bersih, rambut rapi, tidak berbau badan',
    'Sikap & Etika Kerja': 'Sopan, ramah, saling menghormati',
    'Disiplin & Tanggung Jawab': 'Menyelesaikan tugas tanpa disuruh berulang',
    'Kerja Sama Tim': 'Mau membantu rekan kerja, menjaga komunikasi baik',

    // KITCHEN (BOH)
    'Kerapihan Area Kerja': 'Meja kerja bersih, bahan tersusun rapi',
    'Kecepatan & Ketepatan Masak': 'Menyajikan tepat waktu sesuai SOP',
    'Kualitas & Konsistensi Rasa': 'Cita rasa stabil sesuai standar Pawon Salam',
    'Pemahaman Resep & SOP': 'Mengikuti prosedur masak dan porsi dengan benar',
    'Kerjasama dengan Tim Waiter': 'Komunikatif saat ada pesanan ramai / revisi order',

    // WAITER (FOH)
    'Kecepatan & Ketepatan Layanan': 'Pelayanan cepat dan sesuai pesanan',
    'Pengetahuan Menu (Product Knowledge)': 'Menguasai menu, bisa memberi rekomendasi ke pelanggan',
    'Komunikasi dengan Pelanggan': 'Ramah, tidak gugup, responsif terhadap keluhan',
    'Kebersihan Area Meja & Ruang Makan': 'Meja bersih, alat makan tertata',
    'Proaktif & Inisiatif': 'Menyapa pelanggan, menawarkan bantuan tanpa disuruh'
};

interface ManagerDashboardScreenProps {
    onNavigate: (screen: string) => void;
}

// New Widget Component
const ShiftPredictionWidget = () => {
    const [prediction, setPrediction] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPrediction = async () => {
            try {
                // Fetch from new endpoint
                const res = await fetch('https://api.pawonsalam.my.id/api/intelligence/schedule-prediction');
                const data = await res.json();
                if (data.success) setPrediction(data.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchPrediction();
    }, []);

    if (loading) return null;
    if (!prediction) return null;

    const isHighTraffic = prediction.status === 'HIGH_TRAFFIC';

    return (
        <div className={`rounded-3xl p-5 border relative overflow-hidden ${isHighTraffic ? 'bg-purple-50 border-purple-100' : 'bg-blue-50 border-blue-100'}`}>
            {/* Background Decor */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-10 -mt-10 opacity-50 ${isHighTraffic ? 'bg-purple-200' : 'bg-blue-200'}`}></div>

            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-xl ${isHighTraffic ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                        <Sparkles size={20} />
                    </div>
                    <div className="flex-1">
                        <h3 className={`font-bold text-sm ${isHighTraffic ? 'text-purple-800' : 'text-blue-800'}`}>
                            AI Shift Insight
                        </h3>
                        <p className="text-[10px] text-gray-500 font-medium">Powered by Pawon Intelligence</p>
                    </div>
                    <span className="text-[10px] font-bold bg-white px-2 py-1 rounded-lg text-gray-500 border border-gray-100 shadow-sm">
                        {prediction.confidenceScore}% Confidence
                    </span>
                </div>

                <p className={`text-xs font-medium mb-4 leading-relaxed ${isHighTraffic ? 'text-purple-700' : 'text-blue-700'}`}>
                    "{prediction.message}"
                </p>

                <div className="flex gap-3">
                    <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl flex-1 border border-white/50 shadow-sm">
                        <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Rekomendasi FOH</span>
                        <span className="text-xl font-bold text-gray-800">{prediction.recommendedStaff.FOH} <span className="text-xs font-normal text-gray-500">Staff</span></span>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl flex-1 border border-white/50 shadow-sm">
                        <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Rekomendasi BOH</span>
                        <span className="text-xl font-bold text-gray-800">{prediction.recommendedStaff.BOH} <span className="text-xs font-normal text-gray-500">Staff</span></span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ManagerDashboardScreen: React.FC<ManagerDashboardScreenProps> = ({ onNavigate }) => {
    const { user, logout } = useAuthStore();
    const { showNotification } = useNotificationStore();

    const [staffList, setStaffList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
    const [selectedJobdeskStaff, setSelectedJobdeskStaff] = useState<any | null>(null); // For Jobdesk Feedback
    const [managerNote, setManagerNote] = useState('');
    const [sendingFeedback, setSendingFeedback] = useState(false);

    // Review Form State
    const [reviewScores, setReviewScores] = useState<Record<string, number>>({});
    const [itemNotes, setItemNotes] = useState<Record<string, string>>({}); // Per-item notes
    const [performanceCriteria, setPerformanceCriteria] = useState<{ GENERAL: string[], BOH: string[], FOH: string[] } | null>(null);

    const loadDashboardData = async () => {
        setIsLoading(true);
        try {
            const criteriaRes = await jobdeskApi.getItems();
            if (criteriaRes.success) setPerformanceCriteria(criteriaRes.data.performance);

            const logsRes = await attendanceApi.getAllToday();
            if (logsRes.success) {
                const logs = logsRes.data;
                // FILTER: Only show Tier 4 (Staff) - UserRole.EMPLOYEE
                const staffLogs = logs.filter((log: any) => log.employee.role === 'EMPLOYEE');

                const enrichedList = await Promise.all(staffLogs.map(async (log: any) => {
                    const jobdeskRes = await jobdeskApi.getToday(log.employeeId);
                    let progress = 0;
                    if (jobdeskRes.success && jobdeskRes.data) {
                        const completed = jobdeskRes.data.completedTaskIds.length;
                        // Dynamic total based on area
                        const total = log.employee.area === 'BOH' ? 22 : 19;
                        progress = Math.round((completed / total) * 100);
                    }
                    return { ...log, jobdeskProgress: progress };
                }));
                setStaffList(enrichedList);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
        const interval = setInterval(loadDashboardData, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleOpenReview = (staff: any) => {
        setSelectedStaff(staff);
        setReviewScores({});
        setItemNotes({});
    };

    const handleOpenJobdeskDetail = async (staff: any) => {
        // Fetch fresh jobdesk data to get current note
        try {
            const res = await jobdeskApi.getToday(staff.employeeId);
            if (res.success && res.data) {
                setSelectedJobdeskStaff({
                    ...staff,
                    jobdeskData: res.data
                });
                setManagerNote(res.data.managerNote || '');
            } else {
                setSelectedJobdeskStaff({
                    ...staff,
                    jobdeskData: { completedTaskIds: [] }
                });
                setManagerNote('');
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleSubmitFeedback = async () => {
        if (!selectedJobdeskStaff) return;
        setSendingFeedback(true);
        try {
            await jobdeskApi.submitFeedback({
                employeeId: selectedJobdeskStaff.employeeId,
                managerNote
            });
            showNotification('Catatan berhasil dikirim!', 'success');
            setSelectedJobdeskStaff(null);
            loadDashboardData(); // Refresh to potentially update UI indicators
        } catch (error) {
            showNotification('Gagal mengirim catatan', 'error');
        } finally {
            setSendingFeedback(false);
        }
    };

    const handleSubmitReview = async () => {
        if (!selectedStaff) return;

        // Combine item notes into a single summary string for backend
        const combinedNotes = Object.entries(itemNotes)
            .map(([key, value]) => value ? `[${key}]: ${value}` : '')
            .filter(Boolean)
            .join('\n');

        try {
            await jobdeskApi.submitReview({
                employeeId: selectedStaff.employeeId,
                scores: reviewScores,
                notes: combinedNotes
            });
            showNotification('Review berhasil disimpan!', 'success');
            setSelectedStaff(null);
        } catch (error) {
            showNotification('Gagal menyimpan review', 'error');
        }
    };

    const calculateAverage = () => {
        const scores = Object.values(reviewScores);
        if (scores.length === 0) return 0;
        const sum = scores.reduce((a, b) => a + b, 0);
        return (sum / scores.length).toFixed(1);
    };

    // Helper to render a section of criteria in "Modern Card" style
    const renderCriteriaSection = (title: string, items: string[]) => (
        <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-1.5 h-6 bg-orange-500 rounded-full"></div>
                <h4 className="font-bold text-gray-700 uppercase tracking-wide">{title}</h4>
            </div>

            <div className="space-y-4">
                {items.map((criteria) => (
                    <div key={criteria} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative">
                        {/* Minus Icon (Visual only based on image) */}
                        <div className="absolute top-5 right-5 text-red-400">
                            <MinusCircle size={18} />
                        </div>

                        <div className="flex gap-4 mb-4">
                            {/* Checkbox Placeholder */}
                            <div className="mt-1">
                                <div className="w-6 h-6 rounded-lg border-2 border-gray-200"></div>
                            </div>

                            <div className="flex-1 pr-8">
                                <h5 className="font-bold text-gray-800 text-lg leading-tight mb-1">{criteria}</h5>
                                <p className="text-gray-400 text-sm">{CRITERIA_DESCRIPTIONS[criteria] || 'Deskripsi penilaian...'}</p>
                            </div>
                        </div>

                        {/* Rating Row */}
                        <div className="bg-gray-50 rounded-xl p-2 flex justify-between items-center mb-3">
                            {[1, 2, 3, 4, 5].map((score) => (
                                <button
                                    key={score}
                                    onClick={() => setReviewScores(prev => ({ ...prev, [criteria]: score }))}
                                    className={`w-10 h-10 rounded-lg font-bold text-sm transition-all flex items-center justify-center ${reviewScores[criteria] === score
                                        ? 'bg-white text-orange-500 shadow-md border border-orange-100 scale-110'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {score}
                                </button>
                            ))}
                        </div>

                        {/* Note Input */}
                        <input
                            type="text"
                            placeholder="Catatan (opsional)"
                            className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-sm text-gray-600 focus:ring-2 focus:ring-orange-100 outline-none placeholder-gray-300"
                            value={itemNotes[criteria] || ''}
                            onChange={(e) => setItemNotes(prev => ({ ...prev, [criteria]: e.target.value }))}
                        />
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0f172a] pb-20 font-sans text-gray-100 selection:bg-orange-500/30">
            {/* === HERO SECTION (SULTAN LAYOUT) === */}
            <div className="pt-10 pb-24 px-6 rounded-b-[3rem] relative overflow-hidden shadow-2xl z-10" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-[#0f172a]/80 pointer-events-none"></div>

                <div className="relative z-10">
                    {/* Header Card */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full blur opacity-40 animate-pulse"></div>
                                <img
                                    src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.name}`}
                                    alt="Avatar"
                                    className="w-14 h-14 rounded-full border-2 border-white/10 object-cover relative z-10 shadow-xl"
                                />
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#0f172a] rounded-full flex items-center justify-center z-20 border border-white/10">
                                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-0.5">Manager Panel</p>
                                <h2 className="text-xl font-bold text-white leading-none">{user?.name}</h2>
                                <p className="text-xs text-gray-400 mt-1">Restaurant Manager</p>
                            </div>
                        </div>
                        <button onClick={logout} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-gray-300 backdrop-blur-md border border-white/5 transition-all active:scale-95">
                            <LogOut size={18} />
                        </button>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white leading-tight">Dashboard</h1>
                            <p className="text-xs text-gray-400 font-medium mt-1">Overview Operasional & Staff</p>
                        </div>
                        <button
                            onClick={() => onNavigate('shiftScheduler')}
                            className="px-5 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-2xl font-bold text-xs shadow-lg shadow-orange-900/20 active:scale-95 transition-all flex items-center gap-2 border border-white/10 hover:brightness-110"
                        >
                            <Calendar size={16} />
                            Atur Shift
                        </button>
                    </div>
                </div>
            </div>

            <div className="px-5 -mt-12 relative z-20 space-y-6">

                {/* === PREDICTION WIDGET === */}
                <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/5 overflow-hidden">
                    <ShiftPredictionWidget />
                </div>

                {/* === STAFF LIST === */}
                <div>
                    <div className="flex justify-between items-end mb-4 px-2">
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <Users size={14} /> Staff Aktif
                        </h2>
                        <div className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                            {staffList.length} Online
                        </div>
                    </div>

                    {isLoading && staffList.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 bg-gray-800/30 rounded-3xl border border-white/5 border-dashed backdrop-blur-sm">
                            <RefreshCw className="animate-spin mx-auto mb-3 opacity-50" />
                            <p className="text-xs">Sinkronisasi data...</p>
                        </div>
                    ) : staffList.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 bg-gray-800/30 rounded-3xl border border-white/5 border-dashed backdrop-blur-sm">
                            <p className="text-sm font-medium">Belum ada staff yang check-in.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {staffList.map((staff) => (
                                <div key={staff.id} className="bg-gray-800/40 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/5 flex items-center gap-4 group hover:bg-gray-800/60 transition-all">
                                    <div className="relative">
                                        <img
                                            src={staff.employee.avatarUrl || `https://ui-avatars.com/api/?name=${staff.employee.name}`}
                                            className="w-14 h-14 rounded-2xl object-cover border border-white/10 shadow-lg"
                                        />
                                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1e293b] ${staff.status === 'LATE' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'}`}></div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-bold text-gray-100 truncate text-sm group-hover:text-orange-400 transition-colors">{staff.employee.name}</h3>
                                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${staff.status === 'LATE' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                                                {staff.status}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide mb-3">{staff.employee.role} • {staff.employee.area}</p>

                                        {/* Jobdesk Progress Bar */}
                                        <div onClick={() => handleOpenJobdeskDetail(staff)} className="cursor-pointer group/progress">
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full ${staff.jobdeskProgress === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-blue-600 to-blue-400'} transition-all group-hover/progress:brightness-125 relative`}
                                                        style={{ width: `${staff.jobdeskProgress}%` }}
                                                    >
                                                        <div className="absolute inset-0 bg-white/20 animate-pulse-fast"></div>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-bold text-gray-400 group-hover/progress:text-white transition-colors">{staff.jobdeskProgress}%</span>
                                            </div>
                                            <p className="text-[9px] text-blue-400/80 font-bold group-hover/progress:text-blue-300 transition-colors flex items-center gap-1 opacity-0 group-hover/progress:opacity-100 transform translate-y-1 group-hover/progress:translate-y-0 duration-300">
                                                <FileText size={10} /> Lihat Detail & Feedback
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleOpenReview(staff)}
                                        className="p-3 bg-white/5 text-orange-400 rounded-xl hover:bg-orange-500 hover:text-white active:scale-95 transition-all border border-white/5 shadow-lg"
                                    >
                                        <Star size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* FEEDBACK MODAL (New) */}
            {selectedJobdeskStaff && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
                    <div className="bg-[#1e293b] w-full max-w-md rounded-3xl p-6 shadow-2xl animate-slide-up border border-white/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-white">Detail Laporan</h3>
                            <button onClick={() => setSelectedJobdeskStaff(null)} className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="bg-orange-500/10 rounded-2xl p-4 flex items-center gap-4 mb-6 border border-orange-500/20">
                            <div className="bg-orange-500/20 p-3 rounded-xl shadow-sm text-orange-400">
                                <FileText size={24} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase">Total Selesai</p>
                                <p className="text-xl font-bold text-white">
                                    {selectedJobdeskStaff.jobdeskData?.completedTaskIds?.length || 0} Tugas
                                </p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                CATATAN / FEEDBACK MANAGER
                            </label>
                            <textarea
                                className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 outline-none transition-all h-32 resize-none placeholder-gray-600"
                                placeholder="Berikan apresiasi atau catatan perbaikan..."
                                value={managerNote}
                                onChange={(e) => setManagerNote(e.target.value)}
                            ></textarea>
                            <p className="text-[10px] text-gray-500 mt-2 italic">
                                *Catatan ini akan tampil di dashboard karyawan.
                            </p>
                        </div>

                        <button
                            onClick={handleSubmitFeedback}
                            disabled={sendingFeedback}
                            className="w-full bg-gradient-to-r from-orange-600 to-amber-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 hover:brightness-110"
                        >
                            {sendingFeedback ? <RefreshCw className="animate-spin" /> : <Save size={20} />}
                            Kirim Catatan
                        </button>
                    </div>
                </div>
            )}

            {/* Review Modal (Existing) */}
            {selectedStaff && (
                <div className="fixed inset-0 z-50 bg-gray-100 flex flex-col animate-fade-in">
                    {/* Modal Header */}
                    <div className="bg-white px-5 py-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
                        <div className="flex items-center gap-3">
                            <button onClick={() => setSelectedStaff(null)} className="p-1 hover:bg-gray-100 rounded-full">
                                <ChevronLeft size={24} className="text-gray-700" />
                            </button>
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 leading-none">Checklist Harian</h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    {selectedStaff.employee.name} • {new Date().toLocaleDateString('id-ID')}
                                </p>
                            </div>
                        </div>
                        <div className="bg-orange-50 px-4 py-2 rounded-xl text-right">
                            <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">Total Rata-Rata</p>
                            <p className="text-2xl font-bold text-orange-600 leading-none">{calculateAverage()}</p>
                        </div>
                    </div>

                    {/* Modal Content */}
                    <div className="flex-1 overflow-y-auto p-5">
                        {performanceCriteria && (
                            <>
                                {/* A. PENILAIAN UMUM */}
                                {renderCriteriaSection('A. PENILAIAN UMUM', performanceCriteria.GENERAL)}

                                {/* B. PENILAIAN KHUSUS */}
                                {selectedStaff.employee.area === 'BOH' && performanceCriteria.BOH && (
                                    renderCriteriaSection('B. PENILAIAN KHUSUS - KITCHEN', performanceCriteria.BOH)
                                )}
                                {selectedStaff.employee.area === 'FOH' && performanceCriteria.FOH && (
                                    renderCriteriaSection('B. PENILAIAN KHUSUS - WAITER', performanceCriteria.FOH)
                                )}
                            </>
                        )}
                    </div>

                    {/* Footer Action */}
                    <div className="bg-white p-5 border-t border-gray-100">
                        <button
                            onClick={handleSubmitReview}
                            className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            <Save size={20} /> SIMPAN REVIEW
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
