import React from 'react';
import {
  X,
  AlertTriangle,
  MapPin,
  Calendar,
  Layers,
  ShieldAlert,
  Clock,
  Activity,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { HazardReport } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface DefectDetailModalProps {
  report: HazardReport | null;
  onClose: () => void;
  onDispatchToJeeva?: (report: HazardReport) => void;
}

export const DefectDetailModal: React.FC<DefectDetailModalProps> = ({
  report,
  onClose,
  onDispatchToJeeva,
}) => {
  const { t } = useLanguage();
  if (!report) return null;

  const severityColor =
    report.severity === 'CRITICAL'
      ? 'bg-red-500/20 text-red-400 border-red-500/40'
      : report.severity === 'HIGH'
      ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
      : report.severity === 'MODERATE'
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
      : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-6 lg:p-8 shadow-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-700 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
            {report.report_id}
          </span>
          <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border ${severityColor}`}>
            {report.severity} ({report.priority_level})
          </span>
          {report.duplicate_count > 1 && (
            <span className="text-xs font-mono bg-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded-lg border border-cyan-500/30">
              👥 {report.duplicate_count} Citizen Reports Merged
            </span>
          )}
        </div>

        <h2 className="text-xl lg:text-2xl font-bold text-white mb-2">{report.title}</h2>
        <p className="text-sm text-slate-300 mb-6 leading-relaxed">{report.description}</p>

        {/* Media & Telemetry Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center">
            <img
              src={report.image_url || '/samples/pothole_nh44.jpg'}
              alt={report.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono text-emerald-400 border border-slate-800">
              Verified Evidence Frame
            </div>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <span className="text-slate-400 block text-[10px] uppercase">GPS Geolocation</span>
              <span className="text-white font-bold flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                {report.latitude.toFixed(4)}° N, {report.longitude.toFixed(4)}° E
              </span>
              <span className="text-slate-400 text-[11px] block mt-1">{report.address}</span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <span className="text-slate-400 block text-[10px] uppercase">2-Wheeler Risk Score</span>
              <span className="text-red-400 font-bold text-base">
                {report.motorcycle_risk_index} / 10.0
              </span>
              <span className="text-slate-400 text-[10px] block mt-0.5">
                High topple hazard for motorcyclists & auto-rickshaws
              </span>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 flex justify-between items-center">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Lifecycle Status</span>
                <span className="text-blue-400 font-bold uppercase mt-0.5">{report.status}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Registered Date</span>
                <span className="text-slate-300">
                  {new Date(report.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="text-xs text-slate-500 font-mono">
            IRC Repair SLA: {report.priority_level === 'P1' ? '24 Hours' : '72 Hours'}
          </div>

          <div className="flex items-center gap-3">
            {onDispatchToJeeva && (
              <button
                onClick={() => {
                  onDispatchToJeeva(report);
                  onClose();
                }}
                className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl font-mono flex items-center gap-2 shadow-lg transition-all"
              >
                <ShieldAlert className="w-4 h-4" />
                Dispatch to JeevaRaksha
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-4 py-2.5 rounded-xl font-mono transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
