import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, ArrowRight, UserCheck, Shield } from 'lucide-react';
import { HazardReport } from '../../types';

interface MaintenanceWorkflowProps {
  reports: HazardReport[];
  onSelectReportForVerification: (r: HazardReport) => void;
  onAssignReport: (r: HazardReport) => void;
}

export const MaintenanceWorkflow: React.FC<MaintenanceWorkflowProps> = ({
  reports,
  onSelectReportForVerification,
  onAssignReport,
}) => {
  const columns = [
    { key: 'detected', label: '1. Detected / Logged', color: 'border-blue-500/40 text-blue-400' },
    { key: 'verified', label: '2. Field Verified', color: 'border-amber-500/40 text-amber-400' },
    { key: 'assigned', label: '3. Crew Assigned', color: 'border-purple-500/40 text-purple-400' },
    { key: 'under_repair', label: '4. Active Repair', color: 'border-orange-500/40 text-orange-400' },
    { key: 'resolved', label: '5. AI QA Resolved', color: 'border-emerald-500/40 text-emerald-400' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {columns.map((col) => {
        const colReports = reports.filter((r) => r.status === col.key);

        return (
          <div
            key={col.key}
            className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col h-full min-h-[440px]"
          >
            <div className={`text-xs font-mono font-bold uppercase pb-3 mb-3 border-b border-slate-800 flex items-center justify-between ${col.color}`}>
              <span>{col.label}</span>
              <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] text-slate-300 font-bold">
                {colReports.length}
              </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px]">
              {colReports.map((r) => (
                <div
                  key={r.id}
                  className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/60 rounded-xl p-3.5 space-y-2 transition-all shadow-md text-xs font-mono"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-400 text-[10px]">{r.report_id}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                        r.severity === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {r.severity}
                    </span>
                  </div>

                  <h4 className="text-white font-bold text-[11px] line-clamp-2 leading-tight">
                    {r.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{r.road_name}, {r.city}</p>

                  {r.duplicate_count > 1 && (
                    <div className="text-[9px] text-cyan-400">
                      👥 {r.duplicate_count} merged citizen reports
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    {r.status === 'detected' && (
                      <button
                        onClick={() => onAssignReport(r)}
                        className="w-full bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] py-1 rounded transition-all"
                      >
                        Verify & Assign
                      </button>
                    )}
                    {r.status === 'assigned' && (
                      <button
                        onClick={() => onAssignReport(r)}
                        className="w-full bg-slate-800 hover:bg-slate-700 text-purple-300 text-[10px] py-1 rounded transition-all"
                      >
                        Dispatch Crew
                      </button>
                    )}
                    {r.status === 'under_repair' && (
                      <button
                        onClick={() => onSelectReportForVerification(r)}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-[10px] py-1 rounded transition-all"
                      >
                        Verify Patch QA
                      </button>
                    )}
                    {r.status === 'resolved' && (
                      <div className="w-full text-center text-emerald-400 text-[10px] font-bold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Closed
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {colReports.length === 0 && (
                <div className="text-center py-10 text-[11px] font-mono text-slate-600">
                  No active work orders
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
