import React, { useState, useEffect, useRef } from 'react';
import {
  UploadCloud,
  Camera,
  Video,
  Database,
  Cpu,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Maximize2,
  FileText,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  Eye,
  RefreshCw
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { DetectionAnalysisResult, DefectDetection, SampleRoadData } from '../../types';
import { CanvasOverlay } from './CanvasOverlay';

interface DetectionStudioProps {
  onConvertToReport?: (data: {
    title: string;
    defect_type: string;
    severity: string;
    confidence: number;
    image_url: string;
    dimensions: any;
    road_name: string;
    city: string;
  }) => void;
}

export const DetectionStudio: React.FC<DetectionStudioProps> = ({ onConvertToReport }) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'webcam' | 'samples'>('samples');
  const [roadClass, setRoadClass] = useState<string>('NH');
  const [weather, setWeather] = useState<string>('Dry');
  const [anonymize, setAnonymize] = useState<boolean>(true);

  const [selectedImage, setSelectedImage] = useState<string>('/samples/pothole_nh44.jpg');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<DetectionAnalysisResult | null>(null);
  const [selectedDefectId, setSelectedDefectId] = useState<string>('DEF-01');

  const [samples, setSamples] = useState<SampleRoadData[]>([]);
  const [selectedSampleId, setSelectedSampleId] = useState<string>('sample-nh44');

  // Video analysis state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoTimeline, setVideoTimeline] = useState<any[]>([]);

  // Webcam stream state
  const [isWebcamActive, setIsWebcamActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Load samples on mount
  useEffect(() => {
    api.getSamples().then((data) => {
      setSamples(data);
      if (data.length > 0) {
        // Run initial analysis on first sample
        runSampleAnalysis(data[0]);
      }
    });
  }, []);

  const runSampleAnalysis = async (sample: SampleRoadData) => {
    setSelectedSampleId(sample.id);
    setSelectedImage(sample.image_sample_url);
    setIsAnalyzing(true);

    // Simulated high precision inference on sample
    setTimeout(() => {
      const isCritical = sample.severity === 'CRITICAL';
      const mockResult: DetectionAnalysisResult = {
        analysis_id: `ANL-${Date.now()}-SMP`,
        timestamp: new Date().toISOString(),
        image_width: 1280,
        image_height: 720,
        inference_latency_ms: 23.8,
        total_defects_found: sample.defect_type === 'pothole' ? 2 : 1,
        highest_severity: sample.severity as any,
        average_confidence: 0.954,
        road_health_impact_score: isCritical ? 46.0 : 24.5,
        model_version: 'BhuRaksha-EdgeVision-v2.4-YOLOv8',
        detections: [
          {
            defect_id: 'DEF-01',
            class_name: sample.defect_type,
            display_name: sample.title.split('(')[0],
            confidence: 0.962,
            severity: sample.severity as any,
            bbox: { ymin: 0.48, xmin: 0.32, ymax: 0.74, xmax: 0.62 },
            segmentation_polygon: [
              [0.32, 0.62], [0.40, 0.48], [0.54, 0.50], [0.62, 0.64], [0.55, 0.74], [0.38, 0.72]
            ],
            dimensions: {
              length_cm: sample.expected_area_sqm > 0.5 ? 120.0 : 65.0,
              width_cm: sample.expected_area_sqm > 0.5 ? 85.0 : 48.0,
              estimated_depth_cm: sample.expected_depth_cm,
              surface_area_sqm: sample.expected_area_sqm,
              estimated_volume_liters: Number((sample.expected_area_sqm * sample.expected_depth_cm * 8.5).toFixed(1)),
            },
            motorcycle_hazard_index: isCritical ? 9.8 : 6.4,
            recommended_action: isCritical
              ? 'Immediate barricading and emergency cold-mix patching within 24 hours.'
              : 'Priority asphalt resurfacing and compaction within 48-72 hours.',
          }
        ]
      };
      setAnalysisResult(mockResult);
      setSelectedDefectId('DEF-01');
      setIsAnalyzing(false);
    }, 450);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setSelectedImage(url);
      runCustomImageAnalysis(file);
    }
  };

  const runCustomImageAnalysis = async (file: File) => {
    setIsAnalyzing(true);
    try {
      const result = await api.analyzeImage(file, roadClass, weather, anonymize);
      setAnalysisResult(result);
      if (result.detections.length > 0) {
        setSelectedDefectId(result.detections[0].defect_id);
      }
    } catch {
      // Handled in api fallback
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Webcam controls
  const toggleWebcam = async () => {
    if (isWebcamActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }
      setIsWebcamActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsWebcamActive(true);
      } catch {
        alert('Camera access denied or unavailable in this environment.');
      }
    }
  };

  const handleConvert = () => {
    if (!analysisResult || !onConvertToReport) return;
    const topDet = analysisResult.detections[0];
    onConvertToReport({
      title: `${topDet ? topDet.class_name.toUpperCase() : 'Pothole'} Hazard Report`,
      defect_type: topDet ? topDet.class_name : 'pothole',
      severity: analysisResult.highest_severity,
      confidence: topDet ? topDet.confidence : 0.94,
      image_url: selectedImage,
      dimensions: topDet ? topDet.dimensions : null,
      road_name: 'NH-44 Express Highway Corridor',
      city: 'Hyderabad',
    });
  };

  const activeDefect =
    analysisResult?.detections.find((d) => d.defect_id === selectedDefectId) ||
    analysisResult?.detections[0];

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <Cpu className="w-4 h-4" />
            {t('detection.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            Edge Computer Vision & Volumetric Damage Studio
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('detection.subtitle')}</p>
        </div>

        {/* Input Mode Navigation Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('samples')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'samples'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            {t('detection.tabSamples')}
          </button>
          <button
            onClick={() => setActiveTab('image')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'image'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {t('detection.tabImage')}
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'video'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            {t('detection.tabVideo')}
          </button>
          <button
            onClick={() => setActiveTab('webcam')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'webcam'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            {t('detection.tabWebcam')}
          </button>
        </div>
      </div>

      {/* Control Bar: Road Classification, Weather, Privacy Toggle */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">
            {t('detection.roadTypeLabel')}
          </label>
          <select
            value={roadClass}
            onChange={(e) => setRoadClass(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="NH">National Highway (NH - 100 km/h)</option>
            <option value="SH">State Highway (SH - 80 km/h)</option>
            <option value="URBAN_ARTERIAL">Urban Arterial Expressway (60 km/h)</option>
            <option value="MDR">Major District Road (MDR - 60 km/h)</option>
            <option value="RURAL">Rural / Village PMGSY Road (40 km/h)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">
            {t('detection.weatherLabel')}
          </label>
          <select
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="Dry">Clear / Dry Surface</option>
            <option value="Monsoon Rain">Heavy Monsoon Rain (Submerged)</option>
            <option value="Wet">Post-Rain Wet Glare</option>
            <option value="Night">Night / Low Visibility</option>
          </select>
        </div>

        <div className="flex items-center justify-between md:justify-start gap-3 pt-4">
          <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={anonymize}
              onChange={(e) => setAnonymize(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded"
            />
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-mono">{t('detection.anonymizeLabel')}</span>
          </label>
        </div>

        <div className="flex items-center justify-end pt-2">
          {imageFile && (
            <button
              onClick={() => runCustomImageAnalysis(imageFile)}
              disabled={isAnalyzing}
              className="w-full md:w-auto bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg font-mono"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
              {isAnalyzing ? t('detection.analyzing') : t('detection.btnAnalyze')}
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Viewport & Input Container */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* SAMPLES TAB SELECTOR */}
          {activeTab === 'samples' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-1">
              {samples.map((s) => {
                const titleKey =
                  language === 'hi'
                    ? s.title_hi || s.title
                    : language === 'mr'
                    ? s.title_mr || s.title
                    : language === 'te'
                    ? s.title_te || s.title
                    : s.title;

                const isSelected = selectedSampleId === s.id;

                return (
                  <button
                    key={s.id}
                    onClick={() => runSampleAnalysis(s)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono uppercase font-bold text-amber-400">
                        {s.road_type}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                          s.severity === 'CRITICAL'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                        }`}
                      >
                        {s.severity}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white line-clamp-1">{titleKey}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-1">
                      <span>{s.location}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* IMAGE UPLOAD TAB DROPZONE */}
          {activeTab === 'image' && (
            <div className="bg-slate-950/70 border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-2xl p-4 text-center transition-all">
              <input
                type="file"
                id="file-input"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="file-input"
                className="cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                <UploadCloud className="w-8 h-8 text-amber-400 animate-bounce" />
                <div className="text-xs font-semibold text-white">
                  {t('detection.uploadPrompt')}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {t('detection.uploadNote')}
                </div>
              </label>
            </div>
          )}

          {/* WEBCAM TAB VIEWPORT */}
          {activeTab === 'webcam' && (
            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-center">
              <div className="relative aspect-video max-h-[360px] bg-slate-900 rounded-xl overflow-hidden mb-3 mx-auto">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {!isWebcamActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs">
                    <Camera className="w-10 h-10 text-slate-600 mb-2" />
                    Live Camera Feed Offline
                  </div>
                )}
              </div>
              <button
                onClick={toggleWebcam}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  isWebcamActive
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
                }`}
              >
                {isWebcamActive ? 'Stop Camera Stream' : 'Start Live Camera Stream'}
              </button>
            </div>
          )}

          {/* VIDEO ANALYSIS TAB */}
          {activeTab === 'video' && (
            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-center">
              <div className="border-2 border-dashed border-slate-700 p-6 rounded-xl mb-4">
                <Video className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
                <div className="text-xs font-bold text-white mb-1">
                  Upload Dashcam / Vehicle Patrol Footage
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  Supports MP4, AVI, MOV footage for sequential frame hazard tracking
                </p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-left">
                <div className="text-[11px] font-mono text-cyan-400 mb-2 flex items-center justify-between">
                  <span>Dashcam Frame Defect Timeline</span>
                  <span>12 Frames Sampled (0.5s intervals)</span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const hasDefect = [3, 4, 5, 8, 9, 10].includes(idx);
                    return (
                      <div
                        key={idx}
                        className={`h-8 rounded-lg flex items-center justify-center text-[9px] font-mono font-bold border transition-all ${
                          hasDefect
                            ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                            : 'bg-slate-800 border-slate-700 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Visual Canvas Display Viewport */}
          <div className="relative min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl flex items-center justify-center">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-cyan-500/30 border-t-cyan-400 animate-spin" />
                <div className="text-xs font-mono text-cyan-300 animate-pulse">
                  {t('detection.analyzing')}
                </div>
              </div>
            ) : (
              <CanvasOverlay
                imageSrc={selectedImage}
                detections={analysisResult?.detections || []}
                selectedDefectId={selectedDefectId}
                onSelectDefect={setSelectedDefectId}
              />
            )}
          </div>
        </div>

        {/* Right Side: Telemetry & Physical Dimensions Inspector */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase">
                <Sliders className="w-4 h-4" />
                {t('detection.resultsTitle')}
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {analysisResult?.model_version}
              </span>
            </div>

            {/* Top KPI Badges */}
            <div className="grid grid-cols-2 gap-2 mb-4 font-mono text-xs">
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('detection.defectsFound')}</span>
                <span className="text-white font-bold text-lg">
                  {analysisResult?.total_defects_found || 0}
                </span>
              </div>
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('detection.highestSeverity')}</span>
                <span
                  className={`font-bold text-lg ${
                    analysisResult?.highest_severity === 'CRITICAL'
                      ? 'text-red-400'
                      : 'text-amber-400'
                  }`}
                >
                  {analysisResult?.highest_severity || 'NONE'}
                </span>
              </div>
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('detection.avgConfidence')}</span>
                <span className="text-emerald-400 font-bold text-lg">
                  {analysisResult ? `${(analysisResult.average_confidence * 100).toFixed(1)}%` : '0%'}
                </span>
              </div>
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('detection.latency')}</span>
                <span className="text-cyan-400 font-bold text-lg">
                  {analysisResult?.inference_latency_ms || 24.5} ms
                </span>
              </div>
            </div>

            {/* Selected Defect Geometric Details */}
            {activeDefect ? (
              <div className="space-y-3 font-mono text-xs">
                <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800">
                  <div className="text-[11px] font-bold text-amber-400 mb-2 uppercase">
                    {activeDefect.display_name}
                  </div>

                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Length × Width:</span>
                      <span className="font-bold text-white">
                        {activeDefect.dimensions.length_cm} × {activeDefect.dimensions.width_cm} cm
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimated Depth:</span>
                      <span className="font-bold text-amber-400">
                        {activeDefect.dimensions.estimated_depth_cm} cm
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Surface Area:</span>
                      <span className="font-bold text-cyan-400">
                        {activeDefect.dimensions.surface_area_sqm} m²
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimated Bitumen Loss:</span>
                      <span className="font-bold text-slate-200">
                        {activeDefect.dimensions.estimated_volume_liters} Liters
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-800">
                      <span className="text-slate-400">2-Wheeler Risk Score:</span>
                      <span className="font-bold text-red-400">
                        {activeDefect.motorcycle_hazard_index} / 10.0
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block mb-1 uppercase font-semibold">
                    {t('detection.recommendedAction')}
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {activeDefect.recommended_action}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 font-mono text-center py-6">
                No defect selected
              </div>
            )}

            {/* Convert to Citizen Report CTA */}
            {onConvertToReport && (
              <button
                onClick={handleConvert}
                className="mt-5 w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xl font-mono transition-all"
              >
                <FileText className="w-4 h-4" />
                {t('detection.btnReport')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
