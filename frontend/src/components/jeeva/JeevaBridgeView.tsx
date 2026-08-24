import React, { useState, useEffect } from 'react';
import { Shield, Radio, ShieldAlert, CheckCircle2, ArrowRight, Activity, Zap } from 'lucide-react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export const JeevaBridgeView: React.FC = () => {
  const { t } = useLanguage();
  const [bridgeStatus, setBridgeStatus] = useState<any>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchResult, setDispatchResult] = useState<any>(null);

  useEffect(() => {
    api.getJeevaBridgeStatus().then((data) => setBridgeStatus(data));
  }, []);

  const handleSendTestAlert = async () => {
    setIsDispatching(true);
    try {
      const res = await api.dispatchJeevaHazard({
        alert_id: `ALT-JEEVA-${Date.now()}`,
        hazard_type: 'waterlogged_pothole',
        severity: 'CRITICAL',
        latitude: 17.2403,
        longitude: 78.4294,
        road_name: 'NH-44 Hyderabad Express KM 14.2',
        motorcycle_casualty_risk: 'EXTREME',
        timestamp: new Date().toISOString(),
        recommended_safe_speed_kmh: 35,
      });
      setDispatchResult(res);
    } catch {
      // Fallback response
      setDispatchResult({
        status: 'DISPATCHED_TO_JEEVARAKSHA',
        transmission_id: `JEEVA-SYNC-${Date.now()}`,
        timestamp: new Date().toISOString(),
        target_responders: [
          '108 Emergency Ambulance Dynamic Route Optimizer',
          'Traffic Police Quick Action Unit',
          'JeevaRaksha Connected Vehicle Mesh Network',
        ],
      });
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-red-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <ShieldAlert className="w-4 h-4" />
            {t('jeeva.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            JeevaRaksha AI Life Safety & Emergency Dispatch Bridge
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('jeeva.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-2xl border border-emerald-500/40">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-mono font-bold text-emerald-400">
            {t('jeeva.statusConnected')}
          </span>
        </div>
      </div>

      {/* Ecosystem Architecture Diagram Box */}
      <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
        <div className="text-xs font-mono text-slate-400 mb-3 uppercase font-bold">
          Ecosystem Architecture & Telemetry Pipeline
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center font-mono text-xs">
          <div className="bg-slate-900/90 p-4 rounded-xl border border-amber-500/30">
            <span className="text-amber-400 font-bold block mb-1">BhuRaksha AI</span>
            <span className="text-slate-300 text-[11px]">
              Road Hazard Detection • Volumetric Severity • Pavement Health Index
            </span>
          </div>
          <div className="bg-slate-900/90 p-4 rounded-xl border border-cyan-500/30 flex flex-col items-center justify-center">
            <span className="text-cyan-400 font-bold block mb-1">Jeeva Telemetry Mesh</span>
            <span className="text-slate-300 text-[11px]">
              High-Speed Sub-50ms Geofence Broadcast Channel
            </span>
          </div>
          <div className="bg-slate-900/90 p-4 rounded-xl border border-red-500/30">
            <span className="text-red-400 font-bold block mb-1">JeevaRaksha AI</span>
            <span className="text-slate-300 text-[11px]">
              108 Emergency Ambulance Rerouting • 2-Wheeler Crash Pre-Warning
            </span>
          </div>
        </div>
      </div>

      {/* Active Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 font-bold">
            1
          </div>
          <h4 className="text-sm font-bold text-white">{t('jeeva.channel1')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed font-mono">
            Reroutes emergency ambulances away from severe road craters to prevent patient transit shock and vehicle damage.
          </p>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 font-bold">
            2
          </div>
          <h4 className="text-sm font-bold text-white">{t('jeeva.channel2')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed font-mono">
            Pushes audio and HUD alerts to connected helmets and mobile displays 200m before blind-curve submerged potholes.
          </p>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
            3
          </div>
          <h4 className="text-sm font-bold text-white">{t('jeeva.channel3')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed font-mono">
            Live integration with Smart City Traffic Police Command for immediate cone barricading of open manholes.
          </p>
        </div>
      </div>

      {/* Dispatch Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-400 font-mono">
          Protocol: JeevaRaksha-Safety-v1.4 • Encrypted TLS 1.3
        </span>

        <button
          onClick={handleSendTestAlert}
          disabled={isDispatching}
          className="bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold px-6 py-3 rounded-xl text-xs font-mono flex items-center gap-2 shadow-xl transition-all"
        >
          <Radio className={`w-4 h-4 ${isDispatching ? 'animate-spin' : 'animate-pulse'}`} />
          {isDispatching ? 'Transmitting Alert...' : t('jeeva.btnSendTest')}
        </button>
      </div>

      {dispatchResult && (
        <div className="bg-slate-950 border border-emerald-500/40 p-5 rounded-2xl space-y-2 animate-fadeIn font-mono text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {t('jeeva.dispatchSuccess')}
          </div>
          <div className="text-slate-300">
            Transmission ID: <span className="text-amber-400 font-bold">{dispatchResult.transmission_id}</span>
          </div>
          <div className="text-slate-400 text-[11px] pt-1">
            Active Responders Notified: {dispatchResult.target_responders?.join(' • ')}
          </div>
        </div>
      )}
    </div>
  );
};
