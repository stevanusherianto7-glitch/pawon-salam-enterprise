import React, { useEffect, useState, useRef } from 'react';
import { colors } from '../../theme/colors';
import { ownerApi } from '../../services/api';
import { ArrowLeft, Users, Calendar, TrendingUp, TrendingDown, Filter, Star, Download, Loader2 } from 'lucide-react';
import { OwnerDashboardData, TrendData } from '../../types';
import { PeriodFilter } from '../../components/PeriodFilter';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface Props {
    onBack: () => void;
}

// Helper Components
const TrendBadge = ({ data, inverseColor = false }: { data: TrendData, inverseColor?: boolean }) => {
    let isPositive = data.trend === 'UP';
    if (inverseColor) isPositive = !isPositive;
    if (data.trend === 'STABLE') return <span className="text-[10px] text-gray-400 font-medium bg-gray-100 px-1.5 py-0.5 rounded">Stable</span>;
    const colorClass = isPositive ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
    const Icon = data.trend === 'UP' ? TrendingUp : TrendingDown;
    return (
        <span className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${colorClass}`}>
            <Icon size={10} /> {Math.abs(data.percentageChange)}%
        </span>
    );
};

const KPICard = ({ label, value, trend, icon: Icon, colorClass, inverseTrend = false, subValue }: any) => (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full relative overflow-hidden">
        <div className={`absolute top-0 right-0 p-3 opacity-10 rounded-bl-2xl ${colorClass.replace('text-', 'bg-')}`}>
            <Icon size={32} />
        </div>
        <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">{label}</p>
            <div className="flex items-baseline gap-1">
                <h3 className="text-2xl font-bold text-gray-800 leading-tight">{value}</h3>
                {subValue && <span className="text-xs text-gray-400 font-medium">{subValue}</span>}
            </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
            {trend ? <TrendBadge data={trend} inverseColor={inverseTrend} /> : <span className="h-4"></span>}
            <div className={`p-1.5 rounded-lg ${colorClass} bg-opacity-10`}>
                <Icon size={14} className={colorClass.split(' ')[0]} />
            </div>
        </div>
    </div>
);

export const ReportHRScreen: React.FC<Props> = ({ onBack }) => {
    const [data, setData] = useState<OwnerDashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [location, setLocation] = useState('ALL');

    // PDF Generation State
    const contentRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        const loadKPIs = async () => {
            setLoading(true);
            const res = await ownerApi.getDashboardKPIs(month, year, location === 'ALL' ? undefined : location);
            if (res.success && res.data) setData(res.data);
            setLoading(false);
        };
        loadKPIs();
    }, [month, year, location]);

    const handlePeriodChange = (period: { month: number; year: number }) => {
        setMonth(period.month);
        setYear(period.year);
    };

    const handleDownloadPDF = async () => {
        if (!contentRef.current) return;
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(contentRef.current, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width, canvas.height] });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`Laporan_HR_${month}_${year}.pdf`);
        } catch (e) {
            console.error(e);
            alert('Gagal membuat PDF.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-gray-600" />
                    </button>
                    <div>
                        <h2 className="font-bold text-gray-800 text-lg leading-tight">Kinerja Tim & SDM</h2>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">Analisa Kinerja Sumber Daya Manusia</p>
                    </div>
                </div>

                <button
                    onClick={handleDownloadPDF}
                    disabled={isDownloading || loading}
                    className="flex items-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold transition-all active:scale-95 disabled:opacity-50 shadow-md"
                >
                    {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                    {isDownloading ? 'Menyimpan...' : 'Simpan PDF'}
                </button>
            </div>

            <div className="p-4 space-y-4" ref={contentRef}>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500 flex items-center gap-1"><Filter size={12} /> Filter</span>
                    <div className="flex gap-2 items-center">
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200 transition"
                        >
                            <option value="ALL">Semua Outlet</option>
                        </select>
                        <PeriodFilter onPeriodChange={handlePeriodChange} />
                    </div>
                </div>

                {loading || !data ? (
                    <div className="text-center py-20 text-gray-400">Memuat data...</div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <KPICard
                                label="Staff Turnover"
                                value={`${data.hr.employeeTurnoverRate.value}%`}
                                trend={data.hr.employeeTurnoverRate}
                                inverseTrend={true}
                                icon={Users}
                                colorClass="text-pink-600"
                            />
                            <KPICard
                                label="Attendance"
                                value={`${data.hr.attendanceCompliance}%`}
                                icon={Calendar}
                                colorClass="text-blue-600"
                                subValue="Compliance"
                            />
                        </div>

                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                            <p className="text-sm font-bold text-gray-700 mb-3">Top Performers</p>
                            <div className="space-y-3">
                                {data.hr.topEmployees.map((emp, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-gray-400' : 'bg-orange-400'}`}>
                                                {i + 1}
                                            </div>
                                            <img src={emp.avatarUrl} className="w-9 h-9 rounded-full bg-gray-200 object-cover" alt={emp.name} />
                                            <p className="text-sm font-bold text-gray-700">{emp.name}</p>
                                        </div>
                                        <div className="flex items-center gap-1 bg-green-100 px-2 py-0.5 rounded text-green-700">
                                            <Star size={12} fill="currentColor" />
                                            <span className="text-sm font-bold">{emp.avgScore.toFixed(1)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};