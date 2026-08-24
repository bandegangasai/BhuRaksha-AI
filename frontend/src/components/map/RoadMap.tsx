import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin,
  Filter,
  Layers,
  AlertTriangle,
  Flame,
  CheckCircle2,
  ExternalLink,
  Navigation
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { HazardReport } from '../../types';
import { DefectDetailModal } from './DefectDetailModal';

// Custom SVG Map Pin Icons by Severity
const createPinIcon = (severity: string) => {
  const color =
    severity === 'CRITICAL'
      ? '#DC2626'
      : severity === 'HIGH'
      ? '#F97316'
      : severity === 'MODERATE'
      ? '#FBBF24'
      : '#10B981';

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 28px; height: 28px; background-color: ${color}33; border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: 22px; height: 22px; background-color: ${color}; border: 2.5px solid #0F172A; border-radius: 50%; box-shadow: 0 4px 10px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;">
          <div style="width: 6px; height: 6px; background-color: white; border-radius: 50%;"></div>
        </div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

// Component to dynamically pan/zoom map on city change
const ChangeView: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

const CITY_COORDINATES: Record<string, [number, number]> = {
  all: [20.5937, 78.9629], // All India
  hyderabad: [17.3850, 78.4867],
  mumbai: [19.0760, 72.8777],
  bengaluru: [12.9716, 77.5946],
  delhi: [28.6139, 77.2090],
  chennai: [13.0827, 80.2707],
  pune: [18.5204, 73.8567],
};

export const RoadMap: React.FC<{ onDispatchToJeeva?: (r: HazardReport) => void }> = ({
  onDispatchToJeeva,
}) => {
  const { t } = useLanguage();
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<HazardReport | null>(null);

  useEffect(() => {
    // Fetch reports
    api.getReports().then((data) => {
      if (data && data.length > 0) {
        setReports(data);
      } else {
        // Fallback realistic seed reports
        setReports([
          {
            id: 1,
            report_id: 'BR-2026-000101',
            title: 'Severe Crater Pothole on NH-44 Express Lane',
            description: 'Deep 11cm pothole with sharp edges. High motorcycle hazard.',
            defect_type: 'pothole',
            severity: 'CRITICAL',
            confidence_score: 0.962,
            status: 'under_repair',
            latitude: 17.2403,
            longitude: 78.4294,
            road_name: 'NH-44 Hyderabad-Bengaluru',
            city: 'Hyderabad',
            district: 'Rangareddy',
            address: 'Near Shamshabad Airport Toll KM 14',
            image_url: '/samples/pothole_nh44.jpg',
            duplicate_count: 17,
            priority_level: 'P1',
            motorcycle_risk_index: 9.6,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: 2,
            report_id: 'BR-2026-000102',
            title: 'Submerged Water Hazard on SV Road Underpass',
            description: 'Invisible pothole underwater after heavy downpour.',
            defect_type: 'waterlogged_pothole',
            severity: 'CRITICAL',
            confidence_score: 0.941,
            status: 'assigned',
            latitude: 19.1136,
            longitude: 72.8697,
            road_name: 'SV Road Andheri Flyover Base',
            city: 'Mumbai',
            district: 'Mumbai Suburban',
            address: 'Opposite Metro Pillar 84, SV Road',
            image_url: '/samples/waterlogged_hazard.jpg',
            duplicate_count: 23,
            priority_level: 'P1',
            motorcycle_risk_index: 9.9,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: 3,
            report_id: 'BR-2026-000103',
            title: 'Structural Alligator Cracking on ORR',
            description: 'Extensive web fatigue cracking across middle lane.',
            defect_type: 'alligator_crack',
            severity: 'HIGH',
            confidence_score: 0.915,
            status: 'verified',
            latitude: 17.4399,
            longitude: 78.3489,
            road_name: 'Hyderabad Outer Ring Road',
            city: 'Hyderabad',
            district: 'Rangareddy',
            address: 'ORR Exit 12 Northbound, Gachibowli',
            image_url: '/samples/crack_urban.jpg',
            duplicate_count: 6,
            priority_level: 'P2',
            motorcycle_risk_index: 6.8,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: 4,
            report_id: 'BR-2026-000104',
            title: 'Sunken Sewer Manhole Cover on Silk Board',
            description: 'Manhole cover depressed 8cm below road grade.',
            defect_type: 'open_manhole',
            severity: 'CRITICAL',
            confidence_score: 0.978,
            status: 'detected',
            latitude: 12.9177,
            longitude: 77.6238,
            road_name: 'Bengaluru Outer Ring Road',
            city: 'Bengaluru',
            district: 'Bengaluru Urban',
            address: 'Silk Board Flyover Ramp South',
            image_url: '/samples/pothole_nh44.jpg',
            duplicate_count: 12,
            priority_level: 'P1',
            motorcycle_risk_index: 9.4,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: 5,
            report_id: 'BR-2026-000105',
            title: 'Completed Patch Resurfacing on Delhi Ring Road',
            description: 'Pothole filled with dense bituminous macadam and compacted.',
            defect_type: 'pothole',
            severity: 'LOW',
            confidence_score: 0.950,
            status: 'resolved',
            latitude: 28.5700,
            longitude: 77.2500,
            road_name: 'Inner Ring Road',
            city: 'Delhi',
            district: 'South Delhi',
            address: 'Near Ashram Flyover, Ring Road East',
            image_url: '/samples/before_after_sample.jpg',
            duplicate_count: 8,
            priority_level: 'P3',
            motorcycle_risk_index: 1.2,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);
      }
    });
  }, []);

  const filteredReports = reports.filter((r) => {
    if (selectedCity !== 'all' && !r.city.toLowerCase().includes(selectedCity)) {
      return false;
    }
    if (severityFilter !== 'all' && r.severity !== severityFilter) {
      return false;
    }
    if (statusFilter === 'active' && r.status === 'resolved') {
      return false;
    }
    if (statusFilter === 'resolved' && r.status !== 'resolved') {
      return false;
    }
    return true;
  });

  const mapCenter = CITY_COORDINATES[selectedCity] || CITY_COORDINATES.all;
  const zoomLevel = selectedCity === 'all' ? 5 : 12;

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase tracking-wider font-semibold">
            <MapPin className="w-4 h-4" />
            {t('map.title')}
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">
            Indian National Highways & Urban GIS Heatmap
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('map.subtitle')}</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* City Filter */}
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="all">{t('map.allCities')}</option>
            <option value="hyderabad">Hyderabad</option>
            <option value="mumbai">Mumbai</option>
            <option value="bengaluru">Bengaluru</option>
            <option value="delhi">Delhi NCR</option>
            <option value="chennai">Chennai</option>
            <option value="pune">Pune</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="all">{t('map.allSeverities')}</option>
            <option value="CRITICAL">{t('map.critical')}</option>
            <option value="HIGH">{t('map.high')}</option>
            <option value="MODERATE">{t('map.moderate')}</option>
            <option value="LOW">{t('map.low')}</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
          >
            <option value="all">{t('map.allStatuses')}</option>
            <option value="active">{t('map.activeHazards')}</option>
            <option value="resolved">{t('map.repairedHazards')}</option>
          </select>
        </div>
      </div>

      {/* Leaflet Map Container */}
      <div className="relative h-[480px] lg:h-[580px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl z-0">
        <MapContainer
          center={mapCenter}
          zoom={zoomLevel}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <ChangeView center={mapCenter} zoom={zoomLevel} />
          {/* Dark / Modern CartoDB / OSM Tile Layer */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          {filteredReports.map((r) => (
            <Marker
              key={r.id}
              position={[r.latitude, r.longitude]}
              icon={createPinIcon(r.severity)}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-1 min-w-[200px] text-slate-900">
                  <div className="flex items-center justify-between gap-2 border-b pb-1 mb-1.5">
                    <span className="font-mono text-xs font-bold text-amber-700">
                      {r.report_id}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                        r.severity === 'CRITICAL'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {r.severity}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs leading-tight mb-1">{r.title}</h4>
                  <p className="text-[11px] text-slate-600 mb-2 font-mono">{r.road_name}, {r.city}</p>
                  
                  {r.duplicate_count > 1 && (
                    <div className="text-[10px] text-cyan-700 font-mono font-semibold mb-2">
                      👥 {r.duplicate_count} Citizens Merged
                    </div>
                  )}

                  <button
                    onClick={() => setSelectedReport(r)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-mono py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {t('map.viewDetails')}
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Map Legend */}
        <div className="absolute bottom-4 right-4 bg-slate-950/90 backdrop-blur-md border border-slate-800 p-3 rounded-xl shadow-xl z-[1000] text-[11px] font-mono space-y-1.5">
          <div className="text-slate-400 font-semibold mb-1">Severity Legend</div>
          <div className="flex items-center gap-2 text-red-400">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            Critical (P1 - 24h SLA)
          </div>
          <div className="flex items-center gap-2 text-orange-400">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            High (P2 - 48h SLA)
          </div>
          <div className="flex items-center gap-2 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Moderate (P3 - 96h)
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Resolved / Repaired
          </div>
        </div>
      </div>

      {/* Inspection Modal */}
      <DefectDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onDispatchToJeeva={onDispatchToJeeva}
      />
    </div>
  );
};
