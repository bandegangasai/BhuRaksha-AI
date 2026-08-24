import React from 'react';
import { ShieldAlert, ArrowUpRight, CheckCircle2, Clock, Users, Bike } from 'lucide-react';
import { HazardReport } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface PriorityEngineViewProps {
  reports: HazardReport[];
  onAssignCrew: (report: HazardReport) => void;
  onVerifyRepair: (report: HazardReport) => void;
}

export const PriorityEngineView: React.FC<PriorityEngineViewProps> = ({
  reports,
  onAssignCrew,
  onVerifyRepair,
}) => {
  const { t } = useLanguage();

  // Sort by priority P1 > P2 > P3, then by duplicate_count desc
  const sortedReports = [...reports].sort((a, b) => {
    const pWeight = { P1: 3, P2: 2, P3: 1 };
    const diff = (pWeight[b.priority_level] || 1) - (pWeight[a.priority_level] || 1);
    if (diff !== 0) return diff;
    return b.duplicate_count - a.duplicate_count;
  });

  return (
    <div className="space-y-6">
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="text-amber-400 font-bold block mb-1">
          ⚙️ BhuRaksha Algorithmic Priority Formulation
        </span>
        Priority Score = [Base Hazard Weight + Depth Factor + Area Factor] × Road Multiplier (NH=1.35) × Traffic Multiplier × Weather Moisture Impact + (Duplicate Cluster Count × 1.2).
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-3.5">{t('admin.colPriority')}</th>
              <th className="p-3.5">{t('admin.colHazard')}</th>
              <th className="p-3.5">{t('admin.colSeverity')}</th>
              <th className="p-3.5">{t('admin.colReports')}</th>
              <th className="p-3.5">{t('admin.colTwoWheeler')}</th>
              <th className="p-3.5">{t('admin.colSLA')}</th>
              <th className="p-3.5 text-right">{t('admin.colAction')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {sortedReports.map((r, idx) => {
              const isP1 = r.priority_level === 'P1';
              const isP2 = r.priority_level === 'P2';

              return (
                <tr key={r.id} className="hover:bg-slate-900/50 transition-all">
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        isP1
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : isP2
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      Rank #{idx + 1} ({r.priority_level})
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-white text-xs">{r.title}</div>
                    <div className="text-[10px] text-slate-400">
                      {r.report_id} • {r.road_name}, {r.city}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        r.severity === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {r.severity}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="flex items-center gap-1 font-semibold text-cyan-400">
                      <Users className="w-3.5 h-3.5" />
                      {r.duplicate_count} reports
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="flex items-center gap-1 text-red-400 font-bold">
                      <Bike className="w-3.5 h-3.5" />
                      {r.motorcycle_risk_index} / 10
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="text-slate-300">
                      {isP1 ? '24 Hours' : isP2 ? '48 Hours' : '96 Hours'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    {r.status === 'resolved' ? (
                      <span className="text-emerald-400 font-bold flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </span>
                    ) : r.status === 'under_repair' ? (
                      <button
                        onClick={() => onVerifyRepair(r)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[11px] transition-all"
                      >
                        Verify Repair
                      </button>
                    ) : (
                      <button
                        onClick={() => onAssignCrew(r)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-[11px] transition-all"
                      >
                        Assign Crew
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
