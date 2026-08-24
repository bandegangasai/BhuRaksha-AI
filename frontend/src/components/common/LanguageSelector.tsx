import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../context/LanguageContext';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const currentOption = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block text-left z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 px-3.5 py-2 rounded-xl text-xs text-slate-200 transition-all font-mono shadow-md"
        aria-label="Select Language"
      >
        <Globe className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-bold">{currentOption.nativeLabel}</span>
        <span className="text-[10px] text-slate-500 hidden sm:inline">({currentOption.label})</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-1.5 backdrop-blur-xl animate-fadeIn">
          <div className="px-3 py-1.5 text-[10px] font-mono text-slate-400 border-b border-slate-800 uppercase font-semibold">
            Choose Language / भाषा
          </div>
          <div className="space-y-1 mt-1">
            {SUPPORTED_LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                onClick={() => {
                  setLanguage(opt.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all font-mono ${
                  language === opt.code
                    ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex flex-col text-left">
                  <span className="text-sm font-semibold">{opt.nativeLabel}</span>
                  <span className="text-[10px] text-slate-400">{opt.label}</span>
                </div>
                {language === opt.code && <Check className="w-4 h-4 text-amber-400" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
