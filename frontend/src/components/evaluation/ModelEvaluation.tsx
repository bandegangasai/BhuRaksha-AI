import React from 'react';
import { Cpu, CheckCircle2, AlertTriangle, ShieldCheck, Gauge, Layers, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const ModelEvaluation: React.FC = () => {
  const { t } = useLanguage();

  const metrics = [
    { label: t('evaluation.metricPrecision'), value: '94.2%', note: 'Low False Positive rate on shadow artifacts' },
    { label: t('evaluation.metricRecall'), value: '92.8%', note: 'Captures subtle fatigue cracking' },
    { label: t('evaluation.metricF1'), value: '93.5%', note: 'Harmonic balance across Indian road types' },
    { label: t('evaluation.metricMap'), value: '95.1%', note: 'Intersection over Union (IoU) > 0.50' },
    { label: t('evaluation.metricLatency'), value: '24.5 ms', note: 'Runs 30+ FPS on edge smartphones/dashcams' },
  ];

  const confusionMatrix = [
    { class: 'Pothole', pothole: 96, alligator: 2, waterlog: 1, manhole: 1 },
    { class: 'Alligator Crack', pothole: 3, alligator: 93, waterlog: 2, manhole: 2 },
    { class: 'Waterlogged Pothole', pothole: 2, alligator: 1, waterlog: 95, manhole: 2 },
    { class: 'Open Manhole', pothole: 1, alligator: 0, waterlog: 1, manhole: 98 },
  ];

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider font-semibold">
          <Cpu className="w-4 h-4" />
          {t('evaluation.title')}
        </div>
        <h2 className="text-2xl font-bold text-white mt-1">
          AI Model Card, Benchmarks & Responsible AI Governance
        </h2>
        <p className="text-slate-400 text-sm mt-0.5">{t('evaluation.subtitle')}</p>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 font-mono">
        {metrics.map((m, idx) => (
          <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 block uppercase font-bold">{m.label}</span>
            <span className="text-2xl font-bold text-emerald-400 block">{m.value}</span>
            <span className="text-[10px] text-slate-500 block leading-tight">{m.note}</span>
          </div>
        ))}
      </div>

      {/* Multi-Class Confusion Matrix */}
      <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          {t('evaluation.confusionMatrixTitle')} (% Accuracy)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">True Defect Class</th>
                <th className="p-3">Pred: Pothole</th>
                <th className="p-3">Pred: Alligator</th>
                <th className="p-3">Pred: Waterlogged</th>
                <th className="p-3">Pred: Manhole</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {confusionMatrix.map((row) => (
                <tr key={row.class}>
                  <td className="p-3 font-bold text-white">{row.class}</td>
                  <td className="p-3 bg-emerald-500/10 text-emerald-400 font-bold">{row.pothole}%</td>
                  <td className="p-3 text-slate-400">{row.alligator}%</td>
                  <td className="p-3 text-slate-400">{row.waterlog}%</td>
                  <td className="p-3 text-slate-400">{row.manhole}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset & Bias Disclaimer */}
      <div className="bg-amber-500/10 border border-amber-500/30 p-5 rounded-2xl flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="text-xs font-bold text-amber-400 font-mono block uppercase">
            Responsible AI & Operational Limitations
          </span>
          <p className="text-xs text-slate-300 font-mono leading-relaxed">
            {t('evaluation.biasDisclaimer')}
          </p>
        </div>
      </div>
    </div>
  );
};
