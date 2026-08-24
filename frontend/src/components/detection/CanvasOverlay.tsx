import React, { useEffect, useRef } from 'react';
import { DefectDetection } from '../../types';

interface CanvasOverlayProps {
  imageSrc: string;
  detections: DefectDetection[];
  selectedDefectId?: string;
  onSelectDefect?: (id: string) => void;
}

export const CanvasOverlay: React.FC<CanvasOverlayProps> = ({
  imageSrc,
  detections,
  selectedDefectId,
  onSelectDefect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;

    img.onload = () => {
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const w = canvas.width;
      const h = canvas.height;

      // Draw base image
      ctx.drawImage(img, 0, 0, w, h);

      // Draw detections
      detections.forEach((det) => {
        const isSelected = selectedDefectId === det.defect_id;
        const { ymin, xmin, ymax, xmax } = det.bbox;

        const bx = xmin * w;
        const by = ymin * h;
        const bw = (xmax - xmin) * w;
        const bh = (ymax - ymin) * h;

        // Color coding by severity
        const color =
          det.severity === 'CRITICAL'
            ? '#DC2626'
            : det.severity === 'HIGH'
            ? '#F97316'
            : det.severity === 'MODERATE'
            ? '#FBBF24'
            : '#10B981';

        // 1. Draw Segmentation Mask polygon if available
        if (det.segmentation_polygon && det.segmentation_polygon.length > 2) {
          ctx.beginPath();
          det.segmentation_polygon.forEach((pt, idx) => {
            const px = pt[0] * w;
            const py = pt[1] * h;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fillStyle = `${color}33`; // 20% opacity fill
          ctx.fill();
          ctx.strokeStyle = `${color}AA`;
          ctx.lineWidth = isSelected ? 3 : 2;
          ctx.stroke();
        }

        // 2. Draw Bounding Box
        ctx.strokeStyle = color;
        ctx.lineWidth = isSelected ? 4 : 2.5;
        ctx.strokeRect(bx, by, bw, bh);

        // Corner accents
        const cornerLen = Math.min(bw, bh) * 0.2;
        ctx.lineWidth = 4.5;
        // Top-left
        ctx.beginPath();
        ctx.moveTo(bx, by + cornerLen);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + cornerLen, by);
        ctx.stroke();
        // Top-right
        ctx.beginPath();
        ctx.moveTo(bx + bw - cornerLen, by);
        ctx.lineTo(bx + bw, by);
        ctx.lineTo(bx + bw, by + cornerLen);
        ctx.stroke();
        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(bx, by + bh - cornerLen);
        ctx.lineTo(bx, by + bh);
        ctx.lineTo(bx + cornerLen, by + bh);
        ctx.stroke();
        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(bx + bw - cornerLen, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw, by + bh - cornerLen);
        ctx.stroke();

        // 3. Label Badge Banner
        const labelText = `${det.display_name.split(' ')[0]} ${(det.confidence * 100).toFixed(0)}% [${det.severity}]`;
        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        const textMetrics = ctx.measureText(labelText);
        const tagH = 26;
        const tagW = textMetrics.width + 16;

        ctx.fillStyle = color;
        ctx.fillRect(bx, Math.max(0, by - tagH), tagW, tagH);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(labelText, bx + 8, Math.max(tagH - 7, by - 7));
      });
    };
  }, [imageSrc, detections, selectedDefectId]);

  return (
    <div ref={containerRef} className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-[520px] object-contain rounded-xl shadow-2xl"
      />
    </div>
  );
};
