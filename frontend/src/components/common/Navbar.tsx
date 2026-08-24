import React, { useState } from 'react';
import {
  Shield,
  Layers,
  Camera,
  MapPin,
  LayoutDashboard,
  BarChart3,
  CloudRain,
  Cpu,
  ShieldAlert,
  Menu,
  X,
  User,
  Activity
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  activeView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, onNavigate }) => {
  const { t } = useLanguage();
  const { user, switchDemoRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState<boolean>(false);

  const navItems = [
    { key: 'home', label: t('nav.home'), icon: Shield },
    { key: 'detection', label: t('nav.detection'), icon: Camera },
    { key: 'map', label: t('nav.map'), icon: MapPin },
    { key: 'digitalTwin', label: t('nav.digitalTwin'), icon: Layers },
    { key: 'report', label: t('nav.report'), icon: Activity },
    { key: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { key: 'analytics', label: t('nav.analytics'), icon: BarChart3 },
    { key: 'predictive', label: t('nav.predictive'), icon: CloudRain },
    { key: 'evaluation', label: t('nav.evaluation'), icon: Cpu },
    { key: 'jeevaSync', label: t('nav.jeevaSync'), icon: ShieldAlert },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0A0F1D]/90 backdrop-blur-xl border-b border-slate-800/90 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Taglines */}
          <div
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 p-0.5 shadow-lg group-hover:scale-105 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Shield className="w-6 h-6 text-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-white">
                  BhuRaksha <span className="text-amber-500">AI</span>
                </span>
                <span className="bg-amber-500/15 text-amber-400 text-[10px] font-mono px-2 py-0.5 rounded-full border border-amber-500/30 font-bold">
                  भूरक्षा
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:block">
                भूमेः सुरक्षा, जीवनस्य रक्षा • Road Safety Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/40 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Role Switcher & Language */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Demo Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-xl text-[11px] font-mono text-slate-300 hover:text-white"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span className="capitalize font-bold text-amber-400">{user?.role || 'Citizen'}</span>
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[10px] font-mono text-slate-400 border-b border-slate-800 uppercase">
                    Demo Role Persona
                  </div>
                  {(['citizen', 'operator', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        switchDemoRole(r);
                        setRoleMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-mono capitalize transition-all ${
                        user?.role === r
                          ? 'bg-amber-500/20 text-amber-400 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {r} View
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Selector */}
            <LanguageSelector />
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex xl:hidden items-center gap-2">
            <LanguageSelector />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-2 animate-fadeIn font-mono">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    onNavigate(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs text-left ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/40'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-400" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};
