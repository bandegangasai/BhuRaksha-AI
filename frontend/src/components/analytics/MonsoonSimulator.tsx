import React, { useState } from 'react';
import { CloudRain, Truck, AlertTriangle, Sparkles, RefreshCw, ShieldAlert, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export const MonsoonSimulator: React.FC = () => {
  const { t } = useLanguage();
  const [rainfallMm, setRainfallMm] = useState<number>(65);
  const [trafficPct, setTrafficPct] = useState<number>(20);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [predictions, setPredictions] = useState<any[]>([
    {
      road_code: 'NH-44',
      road_name: 'NH-44 Hyderabad-Bengaluru (Shamshabad Stretches)',
      city: 'Hyderabad',
      current_health: 62.4,
      predicted_30d: 44.2,
      risk: 'CRITICAL',
      repeat_prob: 88,
      action: 'Pre-monsoon micro-surfacing and drain clearing before July peak',
    },
    {
      road_code: 'SV-ROAD',
      road_name: 'SV Road Andheri Flyover Sub-stretch',
      city: 'Mumbai',
      current_health: 48.2,
      predicted_30d: 31.0,
      risk: 'CRITICAL',
      repeat_prob: 94,
      action: 'Mastic asphalt overlay & emergency sub-base seal',
    },
    {
      road_code: 'ORR-BLR',
      road_name: 'Outer Ring Road Bellandur Eco-space',
      city: 'Bengaluru',
      current_health: 53.8,
      predicted_30d: 42.5,
      risk: 'HIGH',
      repeat_prob: 78,
      action: 'Heavy axle lane cold-milling and poly-seal crack injection',
    },
    {
      road_code: 'RING-DEL',
      road_name: 'Inner Ring Road Ashram Underpass Approach',
      city: 'Delhi',
      current_health: 67.0,
      predicted_30d: 54.8,
      risk: 'MODERATE',
      repeat_prob: 65,
      action: 'Bituminous macadam patch and high friction re-texturing',
    },
  ]);

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await api.runMonsoonSimulation(rainfallMm, trafficPct);
      if (res && res.corridor_predictions) {
        setPredictions(
          res.corridor_predictions.map((c: any) => ({
            road_code: c.road_code,
            road_name: c.road_name,
            city: c.city,
            current_health: c.simulation.current_health_score,
            predicted_30d: c.simulation.predicted_health_score_30d,
            risk: c.simulation.deterioration_risk,
            repeat_prob: Math.round(c.simulation.repeat_pothole_probability * 100),
            action: c.simulation.recommended_preventive_action,
          }))
        );
      }
    } catch {
      // Keep state
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider font-semibold">
          <CloudRain className="w-4 h-4" />
          {t('predictive.title')}
        </div>
        <h2 className="text-2xl font-bold text-white mt-1">
          Predictive Maintenance & Monsoon Degradation Forecasting
        </h2>
        <p className="text-slate-400 text-sm mt-0.5">{t('predictive.subtitle')}</p>
      </div>

      {/* Interactive Simulation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-950 p-6 rounded-2xl border border-slate-800 font-mono text-xs">
        {/* Rainfall Slider */}
        <div className="md:col-span-5 space-y-2">
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <CloudRain className="w-4 h-4" />
              {t('predictive.sliderRainfall')}
            </span>
            <span className="text-white font-bold text-sm">+{rainfallMm} mm</span>
          </div>
          <input
            type="range"
            min="0"
            max="150"
            step="5"
            value={rainfallMm}
            onChange={(e) => setRainfallMm(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>Dry (+0mm)</span>
            <span>Heavy Monsoon (+75mm)</span>
            <span>Extreme Flood (+150mm)</span>
          </div>
        </div>

        {/* Traffic Slider */}
        <div className="md:col-span-4 space-y-2">
          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <Truck className="w-4 h-4" />
              {t('predictive.sliderTraffic')}
            </span>
            <span className="text-white font-bold text-sm">+{trafficPct}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="5"
            value={trafficPct}
            onChange={(e) => setTrafficPct(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>Normal (+0%)</span>
            <span>+25% Axle Load</span>
            <span>+50% Commercial</span>
          </div>
        </div>

        {/* Run Simulation CTA */}
        <div className="md:col-span-3 flex items-center">
          <button
            onClick={handleRunSimulation}
            disabled={isSimulating}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xl transition-all"
          >
            <Sparkles className={`w-4 h-4 ${isSimulating ? 'animate-spin' : ''}`} />
            {isSimulating ? 'Computing...' : t('predictive.btnSimulate')}
          </button>
        </div>
      </div>

      {/* Forecast Output Table */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
          {t('predictive.resultsHeader')}
        </h3>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">{t('predictive.colCorridor')}</th>
                <th className="p-3.5">{t('predictive.colCurrentHealth')}</th>
                <th className="p-3.5">{t('predictive.colPredicted30d')}</th>
                <th className="p-3.5">{t('predictive.colRisk')}</th>
                <th className="p-3.5">{t('predictive.colRepeatProb')}</th>
                <th className="p-3.5">{t('predictive.colPreventive')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {predictions.map((p, idx) => (
                <tr key={idx} className="hover:bg-slate-900/50">
                  <td className="p-3.5">
                    <span className="text-white font-bold">{p.road_code}</span>
                    <div className="text-[10px] text-slate-400">{p.road_name}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="text-slate-300 font-bold">{p.current_health} / 100</span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`font-bold ${
                        p.predicted_30d < 40 ? 'text-red-400' : 'text-amber-400'
                      }`}
                    >
                      {p.predicted_30d} / 100
                    </span>
                    <span className="text-[10px] text-red-500 block">
                      (-{(p.current_health - p.predicted_30d).toFixed(1)} pts)
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.risk === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {p.risk}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="text-orange-400 font-bold">{p.repeat_prob}%</span>
                  </td>
                  <td className="p-3.5 text-slate-300 max-w-xs text-[11px] leading-relaxed">
                    {p.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
