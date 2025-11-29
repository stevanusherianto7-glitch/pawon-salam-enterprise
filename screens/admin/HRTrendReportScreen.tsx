import React, { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { colors } from '../../theme/colors';
import { performanceApi } from '../../services/api';
import { DashboardAnalytics } from '../../types';

interface Props {
  onBack: () => void;
}

export const HRTrendReportScreen: React.FC<Props> = ({ onBack }) => {
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const loadData = async () => {
        setLoading(true);
        const statsRes = await performanceApi.getDashboardStats(month, year);
        if (statsRes.success && statsRes.data) setAnalytics(statsRes.data);
        setLoading(false);
    };
    loadData();
  }, [month, year]);

  const getTrendIcon = (trend: 'UP' | 'DOWN' | 'STABLE') => {
      if (trend === 'UP') return <span className="text-green-500">↑</span>;
      if (trend === 'DOWN') return <span className="text-red-500">↓</span>;
      return <span className="text-gray-400">→</span>;
  };
  
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm px-4 py-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <h2 className="font-bold text-gray-800 text-lg leading-tight">Laporan Tren Indikator</h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Analisa performa berdasarkan checklist harian</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Filter */}
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-500">Periode</span>
            <div className="flex gap-2">
                <select value={month} onChange={e=>setMonth(parseInt(e.target.value))} className="bg-gray-50 border rounded-lg px-2 py-1 text-sm outline-none">
                    {[...Array(12)].map((_, i) => <option key={i} value={i+1}>{new Date(0,i).toLocaleDateString('id-ID',{month:'long'})}</option>)}
                </select>
                <select value={year} onChange={e=>setYear(parseInt(e.target.value))} className="bg-gray-50 border rounded-lg px-2 py-1 text-sm outline-none">
                    <option value={2023}>2023</option>
                    <option value={2024}>2024</option>
                </select>
            </div>
        </div>

        {loading ? (
            <div className="text-center py-10 text-gray-400">Memuat data...</div>
        ) : !analytics ? (
            <div className="text-center py-10 text-gray-400">Data tidak tersedia.</div>
        ) : (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4 text-sm flex items-center gap-2">
                    <TrendingUp size={16} className="text-gray-400"/> Tren Indikator Kinerja
                </h3>
                <div className="space-y-3">
                    {analytics.itemTrends.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center border-b border-gray-50 pb-2 last:border-0">
                            <span className="text-sm text-gray-600 font-medium capitalize">{item.label.toLowerCase()}</span>
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-lg text-gray-800">{item.value}</span>
                                <span className="text-sm font-mono">{getTrendIcon(item.trend)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
