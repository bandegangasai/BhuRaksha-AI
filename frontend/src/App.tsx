import React, { useState } from 'react';
import {
  Shield,
  Camera,
  MapPin,
  Layers,
  LayoutDashboard,
  BarChart3,
  CloudRain,
  Cpu,
  ShieldAlert,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Zap,
  Navigation,
  FileText
} from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { DisclaimerBanner } from './components/common/DisclaimerBanner';
import { HeroRoad3D } from './components/3d/HeroRoad3D';
import { RoadDigitalTwin3D } from './components/3d/RoadDigitalTwin3D';
import { DetectionStudio } from './components/detection/DetectionStudio';
import { RoadMap } from './components/map/RoadMap';
import { ReportWizard } from './components/citizen/ReportWizard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { RoadAnalytics } from './components/analytics/RoadAnalytics';
import { MonsoonSimulator } from './components/analytics/MonsoonSimulator';
import { ModelEvaluation } from './components/evaluation/ModelEvaluation';
import { JeevaBridgeView } from './components/jeeva/JeevaBridgeView';
import { HazardReport } from './types';

const MainContent: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<string>('home');
  const [prefilledReportData, setPrefilledReportData] = useState<any>(null);

  const handleConvertToReport = (data: any) => {
    setPrefilledReportData(data);
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDispatchToJeeva = (report: HazardReport) => {
    setCurrentView('jeevaSync');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0F1D] text-slate-100 selection:bg-amber-500 selection:text-slate-950 font-sans">
      <Navbar activeView={currentView} onNavigate={setCurrentView} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* OVERVIEW / LANDING HOME VIEW */}
        {currentView === 'home' && (
          <div className="space-y-16 animate-fadeIn">
            {/* HERO SECTION */}
            <section className="space-y-8">
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-[11px] font-mono text-amber-400 font-bold tracking-wider">
                  <Shield className="w-3.5 h-3.5" />
                  {t('hero.badge')}
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  {t('hero.title')}{' '}
                  <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600 bg-clip-text text-transparent">
                    भूरक्षा AI
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto">
                  {t('hero.description')}
                </p>

                <div className="text-xs font-mono text-amber-400/90 font-semibold tracking-wide">
                  {t('app.sanskritMantra')} • {t('app.meaning')}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setCurrentView('detection')}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-mono flex items-center gap-2 shadow-xl hover:scale-105 transition-all"
                  >
                    <Camera className="w-4 h-4" />
                    {t('hero.ctaExplore')}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setCurrentView('dashboard')}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-mono flex items-center gap-2 shadow-lg transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4 text-amber-400" />
                    {t('hero.ctaDashboard')}
                  </button>

                  <button
                    onClick={() => setCurrentView('report')}
                    className="bg-slate-900/60 hover:bg-slate-800 border border-amber-500/40 text-amber-400 font-bold px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-mono flex items-center gap-2 transition-all"
                  >
                    <Activity className="w-4 h-4" />
                    {t('hero.ctaCitizen')}
                  </button>
                </div>
              </div>

              {/* 3D Hero Visualization */}
              <div className="relative">
                <HeroRoad3D />
              </div>

              {/* Executive Stats Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-center font-mono">
                  <span className="text-2xl lg:text-3xl font-extrabold text-white block">
                    48+
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    {t('hero.statsDefects')}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-center font-mono">
                  <span className="text-2xl lg:text-3xl font-extrabold text-blue-400 block">
                    74.2 / 100
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    {t('hero.statsHealth')}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-center font-mono">
                  <span className="text-2xl lg:text-3xl font-extrabold text-emerald-400 block">
                    2.4 Days
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    {t('hero.statsSLA')}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-center font-mono">
                  <span className="text-2xl lg:text-3xl font-extrabold text-cyan-400 block">
                    87 Reports
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">
                    {t('hero.statsMerged')}
                  </span>
                </div>
              </div>
            </section>

            {/* PROBLEM SECTION */}
            <section className="space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-mono font-bold text-red-400 tracking-wider uppercase">
                  {t('problem.tag')}
                </span>
                <h2 className="text-3xl font-bold text-white">{t('problem.title')}</h2>
                <p className="text-sm text-slate-400">{t('problem.subtitle')}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3">
                  <div className="text-3xl font-extrabold text-red-500 font-mono">
                    {t('problem.stat1Value')}
                  </div>
                  <h3 className="text-base font-bold text-white">{t('problem.card1Title')}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t('problem.card1Desc')}</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3">
                  <div className="text-3xl font-extrabold text-amber-500 font-mono">
                    {t('problem.stat2Value')}
                  </div>
                  <h3 className="text-base font-bold text-white">{t('problem.card2Title')}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t('problem.card2Desc')}</p>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3">
                  <div className="text-3xl font-extrabold text-cyan-500 font-mono">
                    {t('problem.stat3Value')}
                  </div>
                  <h3 className="text-base font-bold text-white">{t('problem.card3Title')}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t('problem.card3Desc')}</p>
                </div>
              </div>
            </section>

            {/* 8-STAGE PIPELINE SECTION */}
            <section className="space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
                  {t('pipeline.tag')}
                </span>
                <h2 className="text-3xl font-bold text-white">{t('pipeline.title')}</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
                {[
                  { num: 1, title: t('pipeline.step1'), desc: t('pipeline.step1Desc'), color: 'text-amber-400' },
                  { num: 2, title: t('pipeline.step2'), desc: t('pipeline.step2Desc'), color: 'text-cyan-400' },
                  { num: 3, title: t('pipeline.step3'), desc: t('pipeline.step3Desc'), color: 'text-orange-400' },
                  { num: 4, title: t('pipeline.step4'), desc: t('pipeline.step4Desc'), color: 'text-red-400' },
                  { num: 5, title: t('pipeline.step5'), desc: t('pipeline.step5Desc'), color: 'text-emerald-400' },
                  { num: 6, title: t('pipeline.step6'), desc: t('pipeline.step6Desc'), color: 'text-purple-400' },
                  { num: 7, title: t('pipeline.step7'), desc: t('pipeline.step7Desc'), color: 'text-blue-400' },
                  { num: 8, title: t('pipeline.step8'), desc: t('pipeline.step8Desc'), color: 'text-teal-400' },
                ].map((s) => (
                  <div key={s.num} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                    <div className={`text-lg font-extrabold ${s.color}`}>
                      0{s.num}.
                    </div>
                    <div className="font-bold text-white text-sm">{s.title}</div>
                    <p className="text-slate-400 text-[11px] leading-relaxed font-sans">{s.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* JEEVARAKSHA ECOSYSTEM LINK BANNER */}
            <section className="bg-gradient-to-r from-red-950/40 via-slate-950 to-slate-900 border border-red-500/30 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Ecosystem Integration
                </span>
                <h3 className="text-2xl font-bold text-white">
                  BhuRaksha AI is powered inside JeevaRaksha AI
                </h3>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  Real-time hazard detection coordinates directly with emergency 108 ambulances and motorcyclist crash prevention systems to save lives across Indian road networks.
                </p>
              </div>

              <button
                onClick={() => setCurrentView('jeevaSync')}
                className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-3.5 rounded-2xl text-xs font-mono flex items-center gap-2 shadow-xl whitespace-nowrap"
              >
                Inspect Jeeva Sync Bridge <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          </div>
        )}

        {/* AI DETECTION STUDIO VIEW */}
        {currentView === 'detection' && (
          <DetectionStudio onConvertToReport={handleConvertToReport} />
        )}

        {/* GIS HAZARD MAP VIEW */}
        {currentView === 'map' && (
          <RoadMap onDispatchToJeeva={handleDispatchToJeeva} />
        )}

        {/* 3D ROAD DIGITAL TWIN VIEW */}
        {currentView === 'digitalTwin' && <RoadDigitalTwin3D />}

        {/* CITIZEN REPORTING VIEW */}
        {currentView === 'report' && <ReportWizard initialData={prefilledReportData} />}

        {/* MUNICIPALITY & ADMIN COMMAND DASHBOARD */}
        {currentView === 'dashboard' && <AdminDashboard />}

        {/* ROAD ANALYTICS VIEW */}
        {currentView === 'analytics' && <RoadAnalytics />}

        {/* MONSOON PREDICTIVE SIMULATOR VIEW */}
        {currentView === 'predictive' && <MonsoonSimulator />}

        {/* MODEL EVALUATION & BENCHMARKS */}
        {currentView === 'evaluation' && <ModelEvaluation />}

        {/* JEEVARAKSHA AI BRIDGE VIEW */}
        {currentView === 'jeevaSync' && <JeevaBridgeView />}

        {/* Mandatory Research & Safety Disclaimer Banner */}
        <DisclaimerBanner />
      </main>

      <Footer />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainContent />
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
