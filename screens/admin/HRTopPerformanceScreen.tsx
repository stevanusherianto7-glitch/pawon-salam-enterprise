import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users } from 'lucide-react';
import { colors } from '../../theme/colors';
import { performanceApi } from '../../services/api';
import { DashboardAnalytics } from '../../types';

interface Props {
  onBack: () => void;
}

export const HRTopPerformanceScreen: React.FC<Props> = ({ onBack }) => {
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

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm px-4 py-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <h2 className="font-bold text-gray-800 text-lg leading-tight">Laporan Top Performance</h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Karyawan dengan skor tertinggi</p>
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
        ) : !analytics || !analytics.topPerformers ? (
            <div className="text-center py-10 text-gray-400">Data tidak tersedia.</div>
        ) : (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-800 mb-4 text-sm flex items-center gap-2">
                    <Users size={16} className="text-gray-400"/> Top Performance Karyawan
                </h3>
                <div className="space-y-3">
                    {analytics.topPerformers.map((emp, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                                    idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-gray-400' : 'bg-orange-400'
                                }`}>
                                    {idx + 1}
                                </div>
                                <img src={emp.avatarUrl} alt={emp.name} className="w-10 h-10 rounded-full bg-gray-200 object-cover" />
                                <span className="text-sm font-bold text-gray-700">{emp.name}</span>
                            </div>
                            <span className="text-lg font-bold text-green-600">{emp.avgScore}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
