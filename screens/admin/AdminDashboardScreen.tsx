import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useEmployeeStore } from '../../store/employeeStore';
import { LogOut, Calendar, ClipboardList, TrendingUp, DollarSign, Utensils, Megaphone, Users, ChevronRight, Clock, UserPlus, Eye, Banknote, Camera, CheckSquare, TrendingDown, PieChart, AlertTriangle, Activity, Star, Crown, Filter, Download, Award, Trophy, FilePlus, Settings, Shield, Search, Zap, LayoutDashboard, FileText } from 'lucide-react';
import { attendanceApi, employeeApi, jobdeskApi, performanceApi, ownerApi } from '../../services/api';
import { AttendanceLog, AttendanceStatus, UserRole, Employee, EmployeeArea, OwnerDashboardData, TrendData, DashboardAnalytics, EmployeeOfTheMonth } from '../../types';
import { colors } from '../../theme/colors';
import { useNotificationStore } from '../../store/notificationStore';
import { PeriodFilter } from '../../components/PeriodFilter';
import { PremiumGlassCard } from '../../components/PremiumGlassCard';

interface AdminDashboardProps {
    onNavigate?: (screen: string) => void;
}

const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
        case UserRole.RESTAURANT_MANAGER: return 'Resto Manager';
        case UserRole.HR_MANAGER: return 'HR Manager';
        case UserRole.FINANCE_MANAGER: return 'Finance Manager';
        case UserRole.MARKETING_MANAGER: return 'Marketing Manager';
        case UserRole.BUSINESS_OWNER: return 'Business Owner';
        case UserRole.SUPER_ADMIN: return 'Super Admin';
        default: return 'Admin';
    }
};

export const AdminDashboardScreen: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
    const { user, logout, impersonateByPhone, isLoading: authLoading, isImpersonating, updateUser } = useAuthStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { employees, fetchEmployees } = useEmployeeStore();
    const { showSpecialNotification } = useNotificationStore();
    const hasDismissedBirthdayNotification = useNotificationStore((state) => state.hasDismissedBirthdayNotification);

    const [logs, setLogs] = useState<AttendanceLog[]>([]);
    const [targetPhone, setTargetPhone] = useState('');
    const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
    const [eotm, setEotm] = useState<EmployeeOfTheMonth | null>(null);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const isManagerWithPerformanceView = user && [UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER, UserRole.FINANCE_MANAGER, UserRole.MARKETING_MANAGER, UserRole.BUSINESS_OWNER].includes(user.role);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            if (employees.length === 0) await fetchEmployees();

            if (isManagerWithPerformanceView) {
                const [statsRes, eotmRes] = await Promise.all([
                    performanceApi.getDashboardStats(month, year),
                    performanceApi.getEmployeeOfTheMonth(month, year)
                ]);
                if (statsRes.success && statsRes.data) setAnalytics(statsRes.data);
                if (eotmRes.success && eotmRes.data) setEotm(eotmRes.data);
            } else {
                const [logsRes] = await Promise.all([attendanceApi.getAllToday()]);
                if (logsRes?.success && logsRes.data) setLogs(logsRes.data);
            }

            const birthdayRes = await employeeApi.getBirthdays();
            if (birthdayRes.success && birthdayRes.data?.length) {
                const othersBday = user ? birthdayRes.data.filter(e => e.id !== user.id) : birthdayRes.data;
                if (othersBday.length && !hasDismissedBirthdayNotification) {
                    const names = othersBday.map(e => e.name.split(' ')[0]).join(' & ');
                    const message = othersBday.length > 1 ? `🎂 Hari ini ${names} berulang tahun!` : `🎂 Hari ini ${names} berulang tahun! Ucapkan selamat!`;
                    showSpecialNotification(message, 'birthday');
                }
            }
            setLoading(false);
        }
        loadData();
    }, [user, month, year, hasDismissedBirthdayNotification]);

    const handleAvatarClick = () => fileInputRef.current?.click();
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => updateUser({ avatarUrl: reader.result as string });
            reader.readAsDataURL(file);
        }
    };

    const handleImpersonate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!targetPhone) return;
        const result = await impersonateByPhone(targetPhone);
        if (!result.success) alert(result.message || 'Gagal masuk sebagai user tersebut.');
        else setTargetPhone('');
    };

    const handlePeriodChange = (period: { month: number; year: number }) => {
        setMonth(period.month);
        setYear(period.year);
    };

    // SULTAN MODE: Super Admin & Business Owner
    const isSultanMode = user?.role === UserRole.SUPER_ADMIN || user?.role === UserRole.BUSINESS_OWNER;

    return (
        <div className={`min-h-screen pb-32 ${isSultanMode ? 'bg-[#0B0F19] text-white' : 'bg-gray-50'}`}>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

            {/* --- HERO SECTION --- */}
            {isSultanMode ? (
                <div className="pt-10 pb-16 px-6 relative overflow-hidden rounded-b-[3rem] shadow-2xl shadow-black/50">
                    {/* Background Effects */}
                    <div className="absolute top-[-50%] left-1/2 transform -translate-x-1/2 w-[150%] h-[150%] bg-gradient-to-b from-amber-600/20 via-amber-900/10 to-transparent blur-[100px] rounded-full pointer-events-none"></div>
                    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0B0F19]/50 to-[#0B0F19] pointer-events-none"></div>

                    <div className="relative z-10">
                        {/* Header Bar */}
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex items-center gap-2">
                                <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20 backdrop-blur-md">
                                    <Crown size={20} className="text-amber-500" />
                                </div>
                                <span className="text-xs font-bold text-amber-500/80 tracking-[0.2em] uppercase">
                                    {user?.role === UserRole.SUPER_ADMIN ? 'God Mode' : 'Executive'}
                                </span>
                            </div>
                            <button onClick={logout} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 border border-white/5 transition-all active:scale-95">
                                <LogOut size={18} />
                            </button>
                        </div>

                        {/* Profile Card */}
                        <div className="flex items-center gap-5">
                            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                                <div className="absolute -inset-1 bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 rounded-full blur opacity-70 group-hover:opacity-100 transition duration-500"></div>
                                <div className="relative p-[3px] bg-[#0B0F19] rounded-full">
                                    <img src={user?.avatarUrl} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-amber-500/50" />
                                </div>
                                <div className="absolute bottom-0 right-0 bg-amber-500 text-[#0B0F19] p-1 rounded-full border-2 border-[#0B0F19]">
                                    <Camera size={12} />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white leading-tight mb-1">{user?.name}</h1>
                                <p className="text-sm text-gray-400 font-medium">{getRoleDisplayName(user?.role || UserRole.ADMIN)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                // Standard Header for Managers
                <div className="pt-10 pb-20 px-4 rounded-b-[2.5rem] relative overflow-hidden" style={{ background: colors.gradientMain }}>
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/food.png")' }}></div>
                    <div className="relative bg-white/25 backdrop-blur-lg border border-white/30 rounded-2xl p-4 shadow-lg">
                        <div className="flex items-center gap-4">
                            <div className="relative shrink-0" onClick={handleAvatarClick}>
                                <img src={user?.avatarUrl} alt="Avatar" className="w-14 h-14 rounded-full border-2 border-white object-cover bg-white/20" />
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm"><Camera size={10} className="text-orange-600" /></div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[9px] font-bold text-orange-100 uppercase tracking-widest">Admin Panel</p>
                                <h2 className="text-lg font-bold text-white truncate">{user?.name}</h2>
                                <span className="text-[9px] text-white font-medium bg-white/20 px-2 py-0.5 rounded-full border border-white/20">{getRoleDisplayName(user?.role || UserRole.ADMIN)}</span>
                            </div>
                            <button onClick={logout} className="p-2 bg-black/20 hover:bg-black/30 rounded-full text-white backdrop-blur-sm border border-white/10"><LogOut size={16} /></button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- CONTENT AREA --- */}
            <div className={`px-5 relative z-20 ${isSultanMode ? '-mt-8' : '-mt-8'}`}>

                {/* SUPER ADMIN CONTENT */}
                {user?.role === UserRole.SUPER_ADMIN && (
                    <div className="space-y-6">
                        {/* Impersonate Widget */}
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
                                    <Shield size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">Impersonation Access</h3>
                                    <p className="text-[10px] text-gray-400">Login as any user for debugging</p>
                                </div>
                            </div>

                            <form onSubmit={handleImpersonate} className="relative">
                                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                    <Search size={16} className="text-gray-500" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Enter Phone Number..."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-gray-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 outline-none transition-all"
                                    value={targetPhone}
                                    onChange={(e) => setTargetPhone(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    disabled={authLoading || targetPhone.length < 8}
                                    className="absolute right-1.5 top-1.5 bottom-1.5 bg-amber-600 hover:bg-amber-500 text-white px-4 rounded-lg font-bold text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                >
                                    <Zap size={14} className="fill-white" /> ACCESS
                                </button>
                            </form>
                        </div>

                        {/* System Tools Grid */}
                        <div>
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 ml-1">System Control</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <button onClick={() => onNavigate && onNavigate('adminEmployees')} className="bg-white/5 hover:bg-white/10 border border-white/5 p-5 rounded-3xl text-left transition-all group active:scale-95">
                                    <div className="w-10 h-10 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                        <Users size={20} className="text-purple-400" />
                                    </div>
                                    <h4 className="font-bold text-white text-sm">User Database</h4>
                                    <p className="text-[10px] text-gray-500 mt-1">Manage employees & roles</p>
                                </button>

                                <button onClick={() => onNavigate && onNavigate('systemSettings')} className="bg-white/5 hover:bg-white/10 border border-white/5 p-5 rounded-3xl text-left transition-all group active:scale-95">
                                    <div className="w-10 h-10 bg-cyan-500/20 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                        <Settings size={20} className="text-cyan-400" />
                                    </div>
                                    <h4 className="font-bold text-white text-sm">App Config</h4>
                                    <p className="text-[10px] text-gray-500 mt-1">System variables</p>
                                </button>

                                <button onClick={() => onNavigate && onNavigate('auditLogs')} className="col-span-2 bg-white/5 hover:bg-white/10 border border-white/5 p-5 rounded-3xl flex items-center justify-between transition-all group active:scale-95">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-blue-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <ClipboardList size={20} className="text-blue-400" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white text-sm">Audit Logs</h4>
                                            <p className="text-[10px] text-gray-500 mt-1">Track all system activities</p>
                                        </div>
                                    </div>
                                    <ChevronRight size={20} className="text-gray-600" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* BUSINESS OWNER CONTENT */}
                {user?.role === UserRole.BUSINESS_OWNER && (
                    <div className="space-y-6">
                        {/* Bento Grid */}
                        <div className="grid grid-cols-2 gap-3">
                            <PremiumGlassCard title="Keuangan" subtitle="Laporan Finansial" icon={DollarSign} onClick={() => onNavigate && onNavigate('reportFinancial')} themeColor="green" isDark />
                            <PremiumGlassCard title="Pendapatan" subtitle="Grafik Mingguan" icon={Activity} onClick={() => onNavigate && onNavigate('reportRevenueCost')} themeColor="blue" isDark />
                            <PremiumGlassCard title="Operasional" subtitle="Efisiensi Resto" icon={Utensils} onClick={() => onNavigate && onNavigate('reportOperational')} themeColor="orange" isDark />
                            <PremiumGlassCard title="Kinerja Tim" subtitle="Analisa SDM" icon={Users} onClick={() => onNavigate && onNavigate('reportHR')} themeColor="purple" isDark />
                        </div>

                        {/* EOTM Card */}
                        {eotm && (
                            <div onClick={() => onNavigate && onNavigate('certificate')} className="bg-gradient-to-r from-amber-500/10 to-amber-900/10 backdrop-blur-md rounded-3xl p-5 border border-amber-500/20 relative overflow-hidden cursor-pointer active:scale-98 transition-all">
                                <div className="absolute top-0 right-0 p-3 opacity-10">
                                    <Trophy size={80} className="text-amber-500" />
                                </div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <img src={eotm.avatarUrl} className="w-14 h-14 rounded-full object-cover border-2 border-amber-500" />
                                    <div>
                                        <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1">Employee of the Month</p>
                                        <h3 className="font-bold text-lg text-white">{eotm.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Star size={12} className="text-amber-400 fill-amber-400" />
                                            <span className="text-xs font-bold text-gray-300">{eotm.avgScore} Score</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Analytics Summary */}
                        {analytics && (
                            <div className="bg-white/5 backdrop-blur-md p-5 rounded-3xl border border-white/5 flex divide-x divide-white/10">
                                <div className="flex-1 text-center px-2">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Rata-rata FOH</p>
                                    <p className="text-2xl font-bold text-blue-400">{analytics.fohAverage}</p>
                                </div>
                                <div className="flex-1 text-center px-2">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Rata-rata BOH</p>
                                    <p className="text-2xl font-bold text-orange-400">{analytics.bohAverage}</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* MANAGER CONTENT (Tier 3) */}
                {!isSultanMode && (
                    <div className="space-y-4">
                        <div className={`sticky ${isImpersonating ? 'top-12' : 'top-0'} z-20 bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center`}>
                            <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase"><Filter size={12} /> Periode</div>
                            <PeriodFilter onPeriodChange={handlePeriodChange} />
                        </div>

                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-800 mb-3 text-xs uppercase tracking-wider">Menu Utama</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {/* HR MANAGER */}
                                {user?.role === UserRole.HR_MANAGER && <>
                                    <PremiumGlassCard title="Database" subtitle="Data Karyawan" icon={Users} onClick={() => onNavigate && onNavigate('adminEmployees')} themeColor="blue" />
                                    <PremiumGlassCard title="Kehadiran" subtitle="Log Absensi" icon={Clock} onClick={() => onNavigate && onNavigate('adminAttendance')} themeColor="orange" />
                                    <PremiumGlassCard title="SP/Coach" subtitle="Catatan HR" icon={AlertTriangle} onClick={() => onNavigate && onNavigate('hrSpCoachingForm')} themeColor="red" />
                                    <PremiumGlassCard title="Cuti" subtitle="Izin Karyawan" icon={FilePlus} onClick={() => onNavigate && onNavigate('adminLeaveRequest')} themeColor="teal" />
                                    <PremiumGlassCard title="Laporan" subtitle="Analisa HR" icon={TrendingUp} onClick={() => onNavigate && onNavigate('reportHR')} themeColor="purple" />
                                </>}

                                {/* FINANCE MANAGER */}
                                {user?.role === UserRole.FINANCE_MANAGER && <>
                                    <PremiumGlassCard title="Payroll" subtitle="Gaji & Slip" icon={Banknote} onClick={() => onNavigate && onNavigate('payslipList')} themeColor="green" />
                                    <PremiumGlassCard title="Insentif" subtitle="Bonus & Lembur" icon={DollarSign} onClick={() => onNavigate && onNavigate('financePanel')} themeColor="blue" />
                                    <PremiumGlassCard title="Laporan" subtitle="Keuangan" icon={PieChart} onClick={() => onNavigate && onNavigate('reportFinancial')} themeColor="orange" />
                                </>}

                                {/* MARKETING MANAGER */}
                                {user?.role === UserRole.MARKETING_MANAGER && <>
                                    <PremiumGlassCard title="Campaign" subtitle="Promosi & Iklan" icon={Megaphone} onClick={() => onNavigate && onNavigate('marketingPanel')} themeColor="purple" />
                                    <PremiumGlassCard title="Customer" subtitle="Review & Feedback" icon={Star} onClick={() => { }} themeColor="yellow" />
                                </>}

                                {/* RESTAURANT MANAGER (Should be redirected, but fallback here) */}
                                {user?.role === UserRole.RESTAURANT_MANAGER && <>
                                    <PremiumGlassCard title="Dashboard" subtitle="Panel Operasional" icon={LayoutDashboard} onClick={() => onNavigate && onNavigate('managerDashboard')} themeColor="orange" />
                                </>}
                            </div>
                        </div>

                        {/* Stats & Reports (Visible to Managers) */}
                        <div className="space-y-3">
                            {user?.role === UserRole.HR_MANAGER && (
                                <div className="grid grid-cols-2 gap-2">
                                    <button onClick={() => onNavigate && onNavigate('hrTrendReport')} className="p-3 bg-yellow-50 text-yellow-800 rounded-xl text-[10px] font-bold border border-yellow-100 flex items-center justify-center gap-2 hover:bg-yellow-100 shadow-sm">
                                        <TrendingUp size={14} /> Laporan Tren
                                    </button>
                                    <button onClick={() => onNavigate && onNavigate('hrTopPerformance')} className="p-3 bg-purple-50 text-purple-800 rounded-xl text-[10px] font-bold border border-purple-100 flex items-center justify-center gap-2 hover:bg-purple-100 shadow-sm">
                                        <Users size={14} /> Top Performance
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};