import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore } from '../../store/attendanceStore';
import { usePerformanceStore } from '../../store/performanceStore';
import { MapPin, LogOut, Clock, Camera, TrendingUp, Quote, Star, ChevronRight, FileText, ShieldCheck, DollarSign, Bell, RefreshCw, Banknote, ClipboardList, Trophy, Award, Cake, Gift, Users, Crown, LayoutGrid, ListTodo, MessageSquare, X } from 'lucide-react';
import { colors } from '../../theme/colors';
import { calculateDistance, OFFICE_LOCATION, MAX_ALLOWED_DISTANCE } from '../../utils/locationUtils';
import { getScoreColor, getScoreLabel } from '../../utils/scoreUtils';
import { UserRole, EmployeeOfTheMonth, Employee, DashboardAnalytics } from '../../types';
import { Logo } from '../../components/Logo';
import { useNotificationStore } from '../../store/notificationStore';
import { performanceApi, employeeApi } from '../../services/api';
import { PremiumGlassCard } from '../../components/PremiumGlassCard';
import { RealTimeClock } from '../../components/RealTimeClock';
import { ShiftPulseWidget } from '../../components/ShiftPulseWidget';
import { EarningsTickerWidget } from '../../components/EarningsTickerWidget';
import { DigitalIdCard } from '../../components/DigitalIdCard';
import { SultanEOTMWidget } from '../../components/SultanEOTMWidget';
import { SultanBirthdayWidget } from '../../components/SultanBirthdayWidget';

interface DashboardProps {
  onNavigate?: (screen: string) => void;
}

export const EmployeeDashboardScreen: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, logout, updateUser } = useAuthStore();
  const { todayLog, schedule, fetchTodayStatus, fetchSchedule, performCheckIn, performCheckOut, isLoading: isAttendanceLoading } = useAttendanceStore();
  const { currentSnapshot, fetchDailySnapshot, reviews, fetchReviews, currentJobdesk, fetchJobdesk } = usePerformanceStore();
  const { showNotification, showSpecialNotification } = useNotificationStore();
  const hasDismissedBirthdayNotification = useNotificationStore((state) => state.hasDismissedBirthdayNotification);

  const [locationStatus, setLocationStatus] = useState<'idle' | 'locating' | 'error'>('idle');
  const [currentDistance, setCurrentDistance] = useState<number | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hasNewSchedule, setHasNewSchedule] = useState(false);
  const [eotm, setEotm] = useState<EmployeeOfTheMonth | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [todaysBirthdays, setTodaysBirthdays] = useState<Employee[]>([]);
  const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);

  useEffect(() => {
    if (user) {
      fetchTodayStatus(user.id);
      fetchSchedule(user.id);
      fetchDailySnapshot(user.id);
      fetchReviews(user.id);
      fetchJobdesk(user.id); // Load jobdesk to check for feedback

      const loadTeamStats = async () => {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const [eotmRes, statsRes] = await Promise.all([
          performanceApi.getEmployeeOfTheMonth(month, year),
          performanceApi.getDashboardStats(month, year)
        ]);

        if (eotmRes.success && eotmRes.data) setEotm(eotmRes.data);
        if (statsRes.success && statsRes.data) setAnalytics(statsRes.data);
      };
      loadTeamStats();

      const checkBirthdays = async () => {
        const res = await employeeApi.getBirthdays();
        if (res.success && res.data) {
          setTodaysBirthdays(res.data);
          const isMyBday = res.data.some(e => e.id === user.id);
          const othersBday = res.data.filter(e => e.id !== user.id);

          if (isMyBday) showNotification(`🎉 Selamat Ulang Tahun, ${user.name}! 🎂`, 'success', 8000);
          if (othersBday.length > 0 && !hasDismissedBirthdayNotification) {
            const names = othersBday.map(e => e.name.split(' ')[0]).join(' & ');
            const message = othersBday.length > 1 ? `🎂 Hari ini ${names} berulang tahun!` : `🎂 Hari ini ${names} berulang tahun! Ucapkan selamat!`;
            showSpecialNotification(message, 'birthday');
          }
        }
      };
      checkBirthdays();

      if (user.role === UserRole.EMPLOYEE) detectLocation();
      const d = new Date();
      if (d.getDate() < 10) setHasNewSchedule(true);
    }
  }, [user, hasDismissedBirthdayNotification]);

  useEffect(() => {
    const hasDismissed = localStorage.getItem('feedback_dismissed');
    if (currentJobdesk?.managerNote && !hasDismissed) {
      setIsFeedbackVisible(true);
    } else {
      setIsFeedbackVisible(false);
    }
  }, [currentJobdesk]);

  const handleDismissFeedback = () => {
    setIsFeedbackVisible(false);
    localStorage.setItem('feedback_dismissed', 'true');
    showNotification('Catatan ditutup.', 'info');
  };

  const isPrivilegedUser = user && [
    UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER,
    UserRole.FINANCE_MANAGER, UserRole.MARKETING_MANAGER, UserRole.SUPER_ADMIN, UserRole.ADMIN
  ].includes(user.role);

  const handleAvatarClick = () => fileInputRef.current?.click();
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateUser({ avatarUrl: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    setLocationStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = calculateDistance(pos.coords.latitude, pos.coords.longitude, OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude);
        setCurrentDistance(dist);
        setLocationStatus('idle');
      },
      (err) => { console.error("GPS Error", err); setLocationStatus('error'); },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          showNotification("Browser tidak support kamera", "error"); setShowCamera(false); return;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } } });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) { setShowCamera(false); }
    };
    if (showCamera) startCamera();
    return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
  }, [showCamera]);

  const handleCloseCamera = () => setShowCamera(false);
  const handleCaptureAndCheckIn = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        context.drawImage(videoRef.current, 0, 0);
        const photoUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setShowCamera(false);
        processCheckIn(photoUrl);
      }
    }
  };

  const initCheckIn = () => {
    if (isPrivilegedUser) {
      if (!user) return;
      performCheckIn(user.id, 0, 0, 'manager-bypass');
    } else {
      if (currentDistance !== null && currentDistance > MAX_ALLOWED_DISTANCE) {
        showNotification(`Anda berada ${Math.round(currentDistance)}m dari resto. Maksimal ${MAX_ALLOWED_DISTANCE}m.`, 'error');
        return;
      }
      setShowCamera(true);
    }
  };

  const processCheckIn = (photoUrl: string) => {
    if (!user) return;
    setLocationStatus('locating');
    if (!navigator.geolocation) { showNotification('GPS tidak aktif.', 'error'); setLocationStatus('error'); return; }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const long = pos.coords.longitude;
        if (user.role === UserRole.EMPLOYEE) {
          const distance = calculateDistance(lat, long, OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude);
          if (distance > MAX_ALLOWED_DISTANCE) {
            setLocationStatus('error'); setCurrentDistance(distance);
            showNotification(`Gagal: Jarak ${Math.round(distance)}m.`, 'error'); return;
          }
        }
        setLocationStatus('idle');
        setCurrentDistance(calculateDistance(lat, long, OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude));
        performCheckIn(user.id, lat, long, photoUrl);
        showNotification('Berhasil Check-In!', 'success');
      },
      (err) => { console.error(err); setLocationStatus('error'); showNotification('Gagal lokasi.', 'error'); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  };

  const handleCheckOut = async () => {
    if (todayLog && user) {
      await performCheckOut(todayLog.id);
      fetchDailySnapshot(user.id);
      showNotification('Berhasil Check-Out!', 'success');
    }
  };

  const getTimeString = (dateStr?: string) => dateStr ? new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '--:--';
  const isLocationValid = currentDistance !== null && currentDistance <= MAX_ALLOWED_DISTANCE;
  const distanceLabel = currentDistance !== null ? `${Math.round(currentDistance)}m` : '...';
  const isMyBirthday = todaysBirthdays.some(e => e.id === user?.id);

  // Salary Estimate Mapping
  const getEstimatedSalary = (role?: string) => {
    switch (role) {
      case UserRole.SUPER_ADMIN: return 10000000;
      case UserRole.BUSINESS_OWNER: return 15000000;
      case UserRole.HR_MANAGER: return 8000000;
      case UserRole.EMPLOYEE: return 4500000;
      default: return 4500000;
    }
  };

  return (
    <div className="bg-gray-50 pb-32 relative overflow-hidden min-h-screen">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
      {showCamera && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-fade-in">
          <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute bottom-10 flex flex-col items-center gap-4 w-full px-8">
            <button onClick={handleCaptureAndCheckIn} className="w-16 h-16 rounded-full bg-white border-4 border-orange-500 flex items-center justify-center shadow-xl active:scale-95"><Camera size={28} className="text-orange-600" /></button>
            <button onClick={handleCloseCamera} className="text-white bg-black/40 px-4 py-2 rounded-full text-xs font-bold border border-white/20">Batalkan</button>
          </div>
        </div>
      )}

      {/* === HERO SECTION (SULTAN LAYOUT) === */}
      <div className="pt-12 pb-20 px-6 rounded-b-[3rem] relative overflow-hidden shadow-2xl" style={{ background: colors.gradientMain }}>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/food.png")' }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/30 pointer-events-none"></div>

        <div className="relative flex flex-col items-center text-center gap-4 z-10">
          <div className="flex w-full justify-between items-start absolute top-0 left-0 px-0">
            {/* Empty left for balance if needed, or put logo */}
            <div></div>
            <button onClick={logout} className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-all border border-white/10"><LogOut size={18} /></button>
          </div>

          <div className="relative group cursor-pointer mt-2" onClick={handleAvatarClick}>
            <div className="absolute -inset-1 bg-white/30 rounded-full blur opacity-70 group-hover:opacity-100 transition duration-500"></div>
            <img src={user?.avatarUrl} alt="Avatar" className="w-20 h-20 rounded-full border-4 border-white/20 object-cover shadow-2xl relative z-10" />
            <div className="absolute bottom-0 right-0 bg-white text-orange-600 p-1.5 rounded-full border-2 border-orange-500 z-20 shadow-sm"><Camera size={12} /></div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white leading-tight mb-1">{user?.name}</h2>
            <div className="flex items-center justify-center gap-2">
              <span className="text-[10px] font-bold text-orange-100 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full backdrop-blur-md border border-white/10">
                {user?.role === UserRole.EMPLOYEE ? 'Staff Member' : user?.role}
              </span>
              <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-orange-500 px-3 py-1 rounded-full shadow-lg shadow-orange-900/20">
                {user?.department || 'General'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-12 relative z-20 space-y-5">

        {/* === SULTAN WIDGETS === */}
        {todaysBirthdays.length > 0 && (
          <SultanBirthdayWidget employees={todaysBirthdays} isSelf={isMyBirthday} />
        )}

        {eotm && (
          <SultanEOTMWidget winner={eotm} />
        )}

        {/* === STATUS CENTER (GRID LAYOUT) === */}
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <RealTimeClock />
          </div>
          <ShiftPulseWidget
            startTime={schedule?.startTime || '08:00'}
            endTime={schedule?.endTime || '17:00'}
            onClick={() => onNavigate && onNavigate('shiftScheduler')}
          />
          <EarningsTickerWidget
            salary={getEstimatedSalary(user?.role)}
            isCheckedIn={!!todayLog?.checkInTime && !todayLog?.checkOutTime}
            checkInTime={todayLog?.checkInTime}
          />
        </div>

        {/* === CHECK IN/OUT ACTION (FLOATING CARD) === */}
        <div className="bg-white rounded-3xl p-1 shadow-xl shadow-orange-500/10 border border-white/50 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-red-500"></div>
          <div className="p-5">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Status Kehadiran</p>
                <h3 className="text-lg font-bold text-gray-800">
                  {todayLog?.checkInTime ? (todayLog.checkOutTime ? 'Shift Selesai' : 'Sedang Bertugas') : 'Belum Check-In'}
                </h3>
              </div>
              <div className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 ${isLocationValid ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                <MapPin size={12} /> {distanceLabel}
              </div>
            </div>

            {!todayLog?.checkInTime ? (
              <button onClick={initCheckIn} disabled={locationStatus === 'locating'} className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-200 active:scale-95 transition-all flex items-center justify-center gap-2 group-hover:shadow-orange-300/50">
                <Camera size={20} /> {locationStatus === 'locating' ? 'Mencari Lokasi...' : 'CHECK IN SEKARANG'}
              </button>
            ) : !todayLog.checkOutTime ? (
              <div className="flex gap-3">
                <div className="flex-1 bg-orange-50 rounded-2xl p-3 border border-orange-100 text-center">
                  <p className="text-[10px] text-gray-500 uppercase font-bold">Waktu Masuk</p>
                  <p className="text-xl font-bold text-orange-700">{getTimeString(todayLog.checkInTime)}</p>
                </div>
                <button onClick={handleCheckOut} className="flex-1 bg-gray-900 text-white rounded-2xl font-bold text-sm shadow-lg active:scale-95 hover:bg-black transition-all">
                  CHECK OUT
                </button>
              </div>
            ) : (
              <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 text-center">
                <p className="text-emerald-800 font-bold text-sm flex items-center justify-center gap-2">
                  <ShieldCheck size={18} /> Kehadiran Tercatat
                </p>
                <p className="text-[10px] text-emerald-600 mt-1">Sampai jumpa besok!</p>
              </div>
            )}
          </div>
        </div>

        {/* === MANAGER FEEDBACK (CONDITIONAL) === */}
        {isFeedbackVisible && currentJobdesk?.managerNote && (
          <div className="bg-blue-50/50 backdrop-blur-sm p-5 rounded-3xl border border-blue-100 relative overflow-hidden animate-fade-in-down">
            <button
              onClick={handleDismissFeedback}
              className="absolute top-3 right-3 p-1.5 bg-white/50 hover:bg-white rounded-full transition-colors z-20"
            >
              <X size={16} className="text-gray-500" />
            </button>

            <div className="flex items-start gap-4 relative z-10">
              <div className="bg-blue-100 p-3 rounded-2xl text-blue-600 shadow-sm">
                <MessageSquare size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block mb-1">Pesan Manager</span>
                <p className="text-sm font-medium leading-relaxed italic text-gray-700">"{currentJobdesk.managerNote}"</p>
              </div>
            </div>
          </div>
        )}

        {/* === SCORE STRIP === */}
        {currentSnapshot && (
          <div onClick={() => onNavigate && onNavigate('performanceDetail')} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-98 group hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors"><TrendingUp size={18} className="text-orange-600" /></div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Performa Harian</p>
                <p className="text-xs font-bold text-gray-700">Lihat Detail Skor</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold font-heading" style={{ color: getScoreColor(currentSnapshot.punctualityScore) }}>{currentSnapshot.punctualityScore}</span>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-orange-500 transition-colors" />
            </div>
          </div>
        )}

        {/* === DIGITAL ID CARD === */}
        {user && <DigitalIdCard user={user} />}

        {/* === MENU GRID (PREMIUM GLASS) === */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Menu Utama</h3>
          <div className="grid grid-cols-2 gap-3">
            <PremiumGlassCard
              title="Daily Jobdesk"
              subtitle="Tugas Harian"
              icon={ListTodo}
              themeColor="blue"
              onClick={() => onNavigate && onNavigate('dailyJobdesk')}
            />
            <PremiumGlassCard
              title="Cuti & Izin"
              subtitle="Formulir"
              icon={FileText}
              themeColor="purple"
              onClick={() => onNavigate && onNavigate('leaveRequest')}
            />
            <PremiumGlassCard
              title="Slip Gaji"
              subtitle="Riwayat Gaji"
              icon={Banknote}
              themeColor="green"
              onClick={() => onNavigate && onNavigate('employeePayslips')}
            />
            {analytics && (
              <PremiumGlassCard
                title="Statistik Tim"
                subtitle="Info Performa"
                icon={Users}
                themeColor="orange"
                onClick={() => { }}
              />
            )}
          </div>
        </div>

        {/* === FOOTER SHORTCUT === */}
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-4 flex items-center justify-between border border-orange-100 shadow-sm mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-full shadow-sm">
              <Trophy size={18} className="text-orange-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-orange-800 uppercase">Leaderboard</p>
              <p className="text-xs font-medium text-orange-600">Siapa juara bulan ini?</p>
            </div>
          </div>
          <button onClick={() => onNavigate && onNavigate('hrTopPerformance')} className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-orange-600 shadow-sm active:scale-95 border border-orange-100 hover:bg-orange-50 transition-colors">
            Lihat
          </button>
        </div>

      </div>
    </div>
  );
};