import React from 'react';
import { Shield, Heart, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="w-full bg-[#070B16] border-t border-slate-800/80 pt-12 pb-8 text-slate-400 font-mono text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
                भూ
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                BhuRaksha AI • भूरक्षा AI
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              {t('hero.description')}
            </p>
            <div className="text-[11px] text-amber-400 font-bold">
              भूमेः सुरक्षा, जीवनस्य रक्षा (Protection of Earth, Preservation of Life)
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-xs uppercase mb-3">Core Ecosystem</h4>
            <ul className="space-y-2 text-[11px]">
              <li className="text-slate-300">BhuRaksha Road Intelligence</li>
              <li className="text-slate-300">JeevaRaksha Life Safety Network</li>
              <li className="text-slate-300">108 Emergency Ambulance Sync</li>
              <li className="text-slate-300">2-Wheeler Crash Prevention Grid</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-xs uppercase mb-3">Governance & Standards</h4>
            <ul className="space-y-2 text-[11px]">
              <li className="text-slate-300">IRC Pavement Condition Index</li>
              <li className="text-slate-300">Smart Cities Mission AI Protocols</li>
              <li className="text-slate-300">MoRTH Road Safety Guidelines</li>
              <li className="text-slate-300">Privacy-by-Design PII Anonymizer</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <div>
            © 2026 {t('footer.rights')}
          </div>
          <div className="text-slate-500">
            {t('footer.parent')}
          </div>
        </div>
      </div>
    </footer>
  );
};
