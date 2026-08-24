import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const DisclaimerBanner: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-start gap-3 text-xs font-mono text-slate-400">
      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <span className="text-amber-400 font-bold uppercase text-[11px] block">
          Safety & Research Platform Notice
        </span>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          {t('disclaimer.banner')}
        </p>
      </div>
    </div>
  );
};
