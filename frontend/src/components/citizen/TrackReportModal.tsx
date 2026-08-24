import React, { useState } from 'react';
import { Search, X, CheckCircle2, Clock, MapPin, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { HazardReport } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

export const TrackReportModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useLanguage();
  const [reportIdInput, setReportIdInput] = useState<string>('BR-2026-000101');
  const [report, setReport] = useState<HazardReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportIdInput.trim()) return;
    setIsLoading(true);
    setHasSearched(true);
    try {
      const reports = await api.getReports();
      const found = reports.find(
        (r) => r.report_id.toLowerCase() === reportIdInput.trim().toLowerCase()
      );
      setReport(found || null);
    } catch {
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { key: 'detected', label: 'Report Registered' },
    { key: 'verified', label: 'AI & Field Verified' },
    { key: 'assigned', label: 'Work Order Assigned' },
    { key: 'under_repair', label: 'Under Active Repair' },
    { key: 'resolved', label: 'AI Verified & Resolved' },
  ];

  const getStepIndex = (status: string) => {
    const map: Record<string, number> = {
      detected: 0,
      verified: 1,
      assigned: 2,
      under_repair: 3,
      repair_completed: 4,
      resolved: 4,
    };
    return map[status] ?? 0;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 lg:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800 border border-slate-700 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white mb-1">Track Citizen Hazard Report</h2>
        <p className="text-xs text-slate-400 font-mono mb-5">
          Enter your BhuRaksha Tracking ID (e.g. BR-2026-000101)
        </p>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="text"
            value={reportIdInput}
            onChange={(e) => setReportIdInput(e.target.value)}
            placeholder="Enter BR-2026-XXXXXX"
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-amber-500 uppercase"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-all shadow-md"
          >
            <Search className="w-4 h-4" />
            Track
          </button>
        </form>

        {isLoading ? (
          <div className="text-center py-8 text-xs font-mono text-slate-400">
            Querying Municipal Road Database...
          </div>
        ) : report ? (
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono font-bold text-amber-400">
                  {report.report_id}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase">
                  {report.severity} • {report.priority_level}
                </span>
              </div>
              <h3 className="font-bold text-white text-sm mb-1">{report.title}</h3>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                {report.road_name}, {report.city}
              </p>
            </div>

            {/* Lifecycle Progress Bar */}
            <div className="py-2">
              <div className="text-xs font-mono text-slate-400 mb-3">Live Repair Progress</div>
              <div className="relative flex justify-between">
                {steps.map((s, idx) => {
                  const currentIdx = getStepIndex(report.status);
                  const isDone = idx <= currentIdx;
                  return (
                    <div key={s.key} className="flex flex-col items-center text-center max-w-[80px]">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-all ${
                          isDone
                            ? 'bg-emerald-500 text-slate-950 shadow-md'
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span
                        className={`text-[9px] font-mono mt-1.5 leading-tight ${
                          isDone ? 'text-slate-200 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : hasSearched ? (
          <div className="text-center py-6 text-xs font-mono text-red-400">
            No report found with ID: {reportIdInput}
          </div>
        ) : null}
      </div>
    </div>
  );
};
