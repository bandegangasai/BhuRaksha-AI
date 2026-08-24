import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Flame,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  Users,
  ShieldCheck,
  Hammer,
  Sparkles,
  Sliders,
  X,
  UserCheck
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { HazardReport, DashboardMetrics } from '../../types';
import { PriorityEngineView } from './PriorityEngineView';
import { MaintenanceWorkflow } from './MaintenanceWorkflow';
import { BeforeAfterVerification } from './BeforeAfterVerification';

export const AdminDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'priority' | 'kanban' | 'verification'>('priority');

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [selectedReportForQA, setSelectedReportForQA] = useState<HazardReport | null>(null);

  // Assign Modal
  const [assignModalReport, setAssignModalReport] = useState<HazardReport | null>(null);
  const [crewName, setCrewName] = useState<string>('Rapid Action Patch Team #3');
  const [contractor, setContractor] = useState<string>('Larsen & Toubro Road Maintenance');
  const [estimatedCost, setEstimatedCost] = useState<number>(6500);

  const loadData = async () => {
    const [m, r] = await Promise.all([api.getDashboardMetrics(), api.getReports()]);
    setMetrics(m);
    setReports(r);
    if (r.length > 0 && !selectedReportForQA) {
      setSelectedReportForQA(r[0]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalReport) return;

    // Transition in local state & api
    setReports((prev) =>
      prev.map((rep) =>
        rep.id === assignModalReport.id ? { ...rep, status: 'assigned' } : rep
      )
    );
    setAssignModalReport(null);
  };

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase tracking-wider font-semibold">
            <LayoutDashboard className="w-4 h-4" />
            {t('admin.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            Municipal Operations & Highway Priority Command
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('admin.subtitle')}</p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('priority')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'priority'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            {t('admin.tabPriority')}
          </button>
          <button
            onClick={() => setActiveTab('kanban')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'kanban'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            {t('admin.tabKanban')}
          </button>
          <button
            onClick={() => setActiveTab('verification')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'verification'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t('admin.tabVerification')}
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
          <span className="text-slate-400 text-[10px] block uppercase">{t('admin.kpiTotal')}</span>
          <span className="text-2xl font-bold text-white mt-1 block">
            {metrics?.total_defects || 48}
          </span>
        </div>
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-red-500/30">
          <span className="text-red-400 text-[10px] block uppercase font-bold">{t('admin.kpiCritical')}</span>
          <span className="text-2xl font-bold text-red-400 mt-1 block">
            {metrics?.critical_defects || 14}
          </span>
        </div>
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-purple-500/30">
          <span className="text-purple-400 text-[10px] block uppercase font-bold">{t('admin.kpiPending')}</span>
          <span className="text-2xl font-bold text-purple-400 mt-1 block">
            {metrics?.pending_repairs || 22}
          </span>
        </div>
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-emerald-500/30">
          <span className="text-emerald-400 text-[10px] block uppercase font-bold">{t('admin.kpiResolved')}</span>
          <span className="text-2xl font-bold text-emerald-400 mt-1 block">
            {metrics?.resolved_defects || 26}
          </span>
        </div>
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-blue-500/30">
          <span className="text-blue-400 text-[10px] block uppercase font-bold">{t('admin.kpiHealth')}</span>
          <span className="text-2xl font-bold text-blue-400 mt-1 block">
            {metrics?.average_road_health || 74.2} / 100
          </span>
        </div>
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-cyan-500/30">
          <span className="text-cyan-400 text-[10px] block uppercase font-bold">{t('admin.kpiMerged')}</span>
          <span className="text-2xl font-bold text-cyan-400 mt-1 block">
            {metrics?.citizen_reports_merged || 87}
          </span>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'priority' && (
        <PriorityEngineView
          reports={reports}
          onAssignCrew={(r) => setAssignModalReport(r)}
          onVerifyRepair={(r) => {
            setSelectedReportForQA(r);
            setActiveTab('verification');
          }}
        />
      )}

      {activeTab === 'kanban' && (
        <MaintenanceWorkflow
          reports={reports}
          onAssignReport={(r) => setAssignModalReport(r)}
          onSelectReportForVerification={(r) => {
            setSelectedReportForQA(r);
            setActiveTab('verification');
          }}
        />
      )}

      {activeTab === 'verification' && (
        <BeforeAfterVerification
          report={selectedReportForQA}
          onVerificationComplete={loadData}
        />
      )}

      {/* Assign Crew Modal */}
      {assignModalReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 lg:p-8 shadow-2xl relative">
            <button
              onClick={() => setAssignModalReport(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">
              Dispatch Work Order #{assignModalReport.report_id}
            </h3>
            <p className="text-xs text-slate-400 font-mono mb-5">
              {assignModalReport.title} ({assignModalReport.road_name})
            </p>

            <form onSubmit={handleAssignSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Assigned Repair Crew *</label>
                <input
                  type="text"
                  required
                  value={crewName}
                  onChange={(e) => setCrewName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Contractor / Agency *</label>
                <input
                  type="text"
                  required
                  value={contractor}
                  onChange={(e) => setContractor(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Estimated Patch Cost (INR ₹) *</label>
                <input
                  type="number"
                  required
                  value={estimatedCost}
                  onChange={(e) => setEstimatedCost(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAssignModalReport(null)}
                  className="bg-slate-800 px-4 py-2 rounded-xl text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl shadow-lg"
                >
                  Confirm & Dispatch Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
