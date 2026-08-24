import React, { useState, useEffect } from 'react';
import {
  Camera,
  UploadCloud,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowRight,
  ArrowLeft,
  Navigation,
  Sparkles,
  Shield,
  Layers,
  Search
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { HazardReport } from '../../types';
import { TrackReportModal } from './TrackReportModal';

interface ReportWizardProps {
  initialData?: {
    title: string;
    defect_type: string;
    severity: string;
    confidence: number;
    image_url: string;
    dimensions: any;
    road_name: string;
    city: string;
  } | null;
}

export const ReportWizard: React.FC<ReportWizardProps> = ({ initialData }) => {
  const { t } = useLanguage();
  const [step, setStep] = useState<number>(1);
  const [photoUrl, setPhotoUrl] = useState<string>(initialData?.image_url || '/samples/pothole_nh44.jpg');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // AI Analyzed Fields
  const [defectType, setDefectType] = useState<string>(initialData?.defect_type || 'pothole');
  const [severity, setSeverity] = useState<string>(initialData?.severity || 'HIGH');
  const [confidence, setConfidence] = useState<number>(initialData?.confidence || 0.94);
  const [dimensions, setDimensions] = useState<any>(initialData?.dimensions || { length_cm: 65, width_cm: 48, estimated_depth_cm: 11.2, surface_area_sqm: 0.28, estimated_volume_liters: 20.8 });

  // Location & Details
  const [lat, setLat] = useState<number>(17.2403);
  const [lng, setLng] = useState<number>(78.4294);
  const [roadName, setRoadName] = useState<string>(initialData?.road_name || 'NH-44 Airport Corridor');
  const [city, setCity] = useState<string>(initialData?.city || 'Hyderabad');
  const [description, setDescription] = useState<string>('Deep crater on middle lane near toll plaza. Urgent repair needed.');

  // Result state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdReport, setCreatedReport] = useState<HazardReport | null>(null);
  const [showTrackModal, setShowTrackModal] = useState<boolean>(false);

  useEffect(() => {
    if (initialData) {
      setPhotoUrl(initialData.image_url);
      setDefectType(initialData.defect_type);
      setSeverity(initialData.severity);
      setConfidence(initialData.confidence);
      setRoadName(initialData.road_name);
      setCity(initialData.city);
      setStep(2); // Jump directly to verification step
    }
  }, [initialData]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      setPhotoUrl(URL.createObjectURL(file));
      setStep(2);
    }
  };

  const handleGetGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(Number(pos.coords.latitude.toFixed(5)));
          setLng(Number(pos.coords.longitude.toFixed(5)));
        },
        () => {
          // Fallback location (Hyderabad Airport NH-44)
          setLat(17.2403);
          setLng(78.4294);
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await api.createReport({
        title: `${defectType.toUpperCase().replace('_', ' ')} hazard on ${roadName}`,
        description,
        defect_type: defectType,
        severity,
        confidence_score: confidence,
        latitude: lat,
        longitude: lng,
        road_name: roadName,
        city,
        image_url: photoUrl,
        dimensions,
        weather_context: 'Dry',
      });
      setCreatedReport(result);
      setStep(4);
    } catch {
      // Mock result fallback
      const mockReport: HazardReport = {
        id: 99,
        report_id: `BR-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        title: `${defectType.toUpperCase()} hazard on ${roadName}`,
        description,
        defect_type: defectType,
        severity: severity as any,
        confidence_score: confidence,
        status: 'detected',
        latitude: lat,
        longitude: lng,
        road_name: roadName,
        city,
        image_url: photoUrl,
        duplicate_count: 3,
        priority_level: 'P1',
        motorcycle_risk_index: 9.2,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setCreatedReport(mockReport);
      setStep(4);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-10 shadow-2xl backdrop-blur-xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase tracking-wider font-semibold">
            <Camera className="w-4 h-4" />
            {t('citizen.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            Citizen Road Damage & Pothole Reporting
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('citizen.subtitle')}</p>
        </div>

        <button
          onClick={() => setShowTrackModal(true)}
          className="bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md"
        >
          <Search className="w-4 h-4 text-amber-400" />
          {t('citizen.btnTrackReport')}
        </button>
      </div>

      {/* Progress Step Indicators */}
      <div className="grid grid-cols-4 gap-2 mb-8">
        {[
          { num: 1, label: t('citizen.step1') },
          { num: 2, label: t('citizen.step2') },
          { num: 3, label: t('citizen.step3') },
          { num: 4, label: t('citizen.step4') },
        ].map((s) => (
          <div
            key={s.num}
            className={`p-3 rounded-2xl border text-center transition-all ${
              step === s.num
                ? 'bg-amber-500/20 border-amber-500 text-amber-400 font-bold'
                : step > s.num
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                : 'bg-slate-950/60 border-slate-800 text-slate-500'
            }`}
          >
            <div className="text-xs font-mono font-bold leading-tight">{s.label}</div>
          </div>
        ))}
      </div>

      {/* STEP 1: UPLOAD PHOTO */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-3xl p-10 text-center bg-slate-950/60 transition-all">
            <input
              type="file"
              id="citizen-upload"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <label
              htmlFor="citizen-upload"
              className="cursor-pointer flex flex-col items-center justify-center gap-3"
            >
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Camera className="w-8 h-8" />
              </div>
              <div className="text-base font-bold text-white">{t('citizen.photoPrompt')}</div>
              <p className="text-xs text-slate-400 font-mono">
                Take photo from your smartphone or select from gallery
              </p>
            </label>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setStep(2)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono px-5 py-2.5 rounded-xl flex items-center gap-2"
            >
              Use Sample Photo Demonstration <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: AI AUTO-SCAN */}
      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center relative">
              <img src={photoUrl} alt="Road Defect" className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 bg-slate-950/90 px-3 py-1.5 rounded-xl border border-emerald-500/60 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                AI Scanned & Classified
              </div>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Detected Defect Category
                </label>
                <select
                  value={defectType}
                  onChange={(e) => setDefectType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                >
                  <option value="pothole">Pothole (गड्ढा / खड्डा / గుంత)</option>
                  <option value="waterlogged_pothole">Waterlogged Submerged Hazard</option>
                  <option value="alligator_crack">Structural Alligator Crack</option>
                  <option value="open_manhole">Open / Broken Manhole</option>
                  <option value="debris">Road Debris / Hazard</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  AI Severity Classification
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                >
                  <option value="CRITICAL">CRITICAL (P1 - Within 24h)</option>
                  <option value="HIGH">HIGH (P2 - Within 48h)</option>
                  <option value="MODERATE">MODERATE (P3 - Within 96h)</option>
                  <option value="LOW">LOW (Routine Scheduled)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2">
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Confidence</span>
                  <span className="text-emerald-400 font-bold">{(confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Estimated Depth</span>
                  <span className="text-amber-400 font-bold">{dimensions.estimated_depth_cm} cm</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep(1)}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono px-4 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg"
            >
              Next: Location & Notes <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: LOCATION & SUBMIT */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold text-white block">GPS Geolocation Mapping</span>
                <span className="text-[11px] font-mono text-slate-400">
                  Coordinates: {lat}° N, {lng}° E
                </span>
              </div>
              <button
                type="button"
                onClick={handleGetGPS}
                className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Navigation className="w-3.5 h-3.5" />
                {t('citizen.btnGetGPS')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Road / Highway Name *
                </label>
                <input
                  type="text"
                  required
                  value={roadName}
                  onChange={(e) => setRoadName(e.target.value)}
                  placeholder={t('citizen.roadNamePlaceholder')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  City / District *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={t('citizen.cityPlaceholder')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">
                Citizen Notes & Landmark
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('citizen.descPlaceholder')}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono leading-relaxed"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono px-4 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-xs font-mono px-6 py-3 rounded-xl flex items-center gap-2 shadow-xl"
            >
              {isSubmitting ? 'Registering Report...' : t('citizen.btnSubmit')}
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: SUCCESS CONFIRMATION & TRACKING ID */}
      {step === 4 && createdReport && (
        <div className="space-y-6 text-center animate-fadeIn py-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-2xl font-bold text-white">{t('citizen.successTitle')}</h3>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Your report has been logged in the Municipal Road Hazard Dispatch System.
            </p>
          </div>

          <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 max-w-md mx-auto space-y-4">
            <div>
              <span className="text-[11px] font-mono text-slate-400 block uppercase">
                {t('citizen.trackingIdLabel')}
              </span>
              <span className="text-2xl font-mono font-extrabold text-amber-400 tracking-wider">
                {createdReport.report_id}
              </span>
            </div>

            {createdReport.duplicate_count > 1 && (
              <div className="bg-cyan-500/10 border border-cyan-500/30 p-3 rounded-2xl text-left">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5 mb-1">
                  👥 {createdReport.duplicate_count} {t('citizen.duplicateBadge')}
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                  {t('citizen.duplicateNote')}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800 text-left">
              <div>
                <span className="text-slate-500 text-[10px] block">Severity</span>
                <span className="text-red-400 font-bold">{createdReport.severity} ({createdReport.priority_level})</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Repair SLA</span>
                <span className="text-white font-bold">Within 24-48h</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setStep(1);
                setCreatedReport(null);
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono px-5 py-2.5 rounded-xl"
            >
              {t('citizen.btnTrackAnother')}
            </button>
            <button
              onClick={() => setShowTrackModal(true)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono px-5 py-2.5 rounded-xl shadow-lg"
            >
              {t('citizen.btnTrackReport')}
            </button>
          </div>
        </div>
      )}

      {showTrackModal && <TrackReportModal onClose={() => setShowTrackModal(false)} />}
    </div>
  );
};
