import React, { useEffect, useRef } from 'react';
import { AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const FallbackRoad2D: React.FC = () => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let scanY = 0;
    let roadOffset = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Dark background
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);

      // Perspective Road Polygon
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.1);
      ctx.lineTo(w * 0.65, h * 0.1);
      ctx.lineTo(w * 0.95, h * 0.95);
      ctx.lineTo(w * 0.05, h * 0.95);
      ctx.closePath();
      ctx.fill();

      // Road Borders
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Moving Yellow Lane Dashes
      roadOffset = (roadOffset + 2) % 60;
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 4;
      ctx.setLineDash([25, 20]);
      ctx.lineDashOffset = -roadOffset;

      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.1);
      ctx.lineTo(w * 0.5, h * 0.95);
      ctx.stroke();
      ctx.setLineDash([]); // reset

      // Pothole Crater
      const potholeX = w * 0.42;
      const potholeY = h * 0.62;
      ctx.fillStyle = '#090D16';
      ctx.beginPath();
      ctx.ellipse(potholeX, potholeY, 36, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Pulsing Ring around Pothole
      const pulse = (Math.sin(Date.now() / 200) + 1) / 2;
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 + pulse * 0.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(potholeX, potholeY, 44 + pulse * 8, 22 + pulse * 4, 0, 0, Math.PI * 2);
      ctx.stroke();

      // AI Laser Scan Line
      scanY = (scanY + 1.5) % (h * 0.85);
      const currentY = h * 0.1 + scanY;

      const grad = ctx.createLinearGradient(0, currentY - 15, 0, currentY + 15);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      grad.addColorStop(0.5, 'rgba(0, 229, 255, 0.7)');
      grad.addColorStop(1, 'rgba(0, 229, 255, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(w * 0.1, currentY - 10, w * 0.8, 20);

      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, currentY);
      ctx.lineTo(w * 0.85, currentY);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="relative w-full h-[460px] lg:h-[560px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex flex-col items-center justify-center">
      <canvas
        ref={canvasRef}
        width={800}
        height={560}
        className="w-full h-full object-cover"
      />

      {/* Floating 2D Telemetry Overlay */}
      <div className="absolute top-6 left-6 bg-slate-900/90 backdrop-blur-md border border-amber-500/40 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
        <div>
          <div className="text-[11px] font-mono tracking-wider text-amber-400 font-semibold uppercase">
            {t('hero.scanningLabel')}
          </div>
          <div className="text-xs text-slate-300 font-mono">
            GPS: 17.2403° N, 78.4294° E • NH-44
          </div>
        </div>
      </div>

      {/* Detected Hazard Badge */}
      <div className="absolute bottom-8 right-8 bg-slate-900/95 backdrop-blur-md border border-red-500/60 p-4 rounded-xl shadow-2xl max-w-xs animate-pulse-glow">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-red-400">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            {t('hero.detectedTag')}
          </span>
          <span className="bg-red-500/20 text-red-400 text-[10px] font-mono px-2 py-0.5 rounded border border-red-500/30">
            CRITICAL (P1)
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700">
            <span className="text-slate-400 block text-[10px]">{t('hero.confidenceLabel')}</span>
            <span className="text-emerald-400 font-bold">96.4%</span>
          </div>
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700">
            <span className="text-slate-400 block text-[10px]">Est. Depth</span>
            <span className="text-amber-400 font-bold">11.4 cm</span>
          </div>
        </div>
      </div>
    </div>
  );
};
