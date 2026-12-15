import React, { useState } from 'react';
import { 
  X, 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Sparkles, 
  Target, 
  Compass, 
  Check, 
  Layers,
  ChevronRight,
  Download
} from 'lucide-react';
import { AIProjectManifest, MaturityAssessmentResult, MaturityDimensionScore } from '../types';
import { calculateMaturityAssessment } from '../utils/maturityCalculator';

interface MaturityRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const MaturityRadarModal: React.FC<MaturityRadarModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [selectedDimensionId, setSelectedDimensionId] = useState<string | null>(null);

  if (!isOpen) return null;

  const assessment: MaturityAssessmentResult = calculateMaturityAssessment(currentProject);
  const dimensions = assessment.dimensions;
  const activeDimension = dimensions.find(d => d.id === selectedDimensionId) || dimensions[0];

  // SVG Radar Geometry Calculations (Polygon math for 6 dimensions)
  const size = 320;
  const center = size / 2;
  const radius = center - 40;
  const angleStep = (Math.PI * 2) / dimensions.length;

  // Grid levels: 1..5
  const gridLevels = [1, 2, 3, 4, 5];

  const getCoordinates = (value: number, index: number, max: number = 5) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / max) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Generate Current Polygon Points
  const currentPoints = dimensions
    .map((d, i) => {
      const { x, y } = getCoordinates(d.currentLevel, i);
      return `${x},${y}`;
    })
    .join(' ');

  // Generate Target Polygon Points
  const targetPoints = dimensions
    .map((d, i) => {
      const { x, y } = getCoordinates(d.targetLevel, i);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">KI-Reifegrad-Radar & Benchmark</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  ISO 42001 & NIST AI RMF
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluierung der organisatorischen & technischen Reifegrad-Stufen (Level 1–5) für {currentProject?.name || currentProject?.projectName || 'das KI-System'}.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top KPI Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 bg-slate-50 border-b border-slate-200 divide-x divide-slate-200">
          <div className="p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Gesamt-Reifegrad</span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span className="text-2xl font-black text-slate-900">Stufe {assessment.overallCurrentLevel}</span>
              <span className="text-xs text-slate-400 font-bold">/ 5.0</span>
            </div>
            <span className="text-[11px] font-bold text-indigo-600 block mt-0.5 truncate">{assessment.maturityTier}</span>
          </div>

          <div className="p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Ziel-Erreichung</span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span className="text-2xl font-black text-blue-600">{assessment.readinessPercentage}%</span>
              <span className="text-xs text-slate-400 font-bold">Ziel: Stufe {assessment.overallTargetLevel}</span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 block mt-0.5">Reifegrad-Erfüllung</span>
          </div>

          <div className="p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">ISO/IEC 42001 Alignment</span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span className="text-2xl font-black text-emerald-600">{assessment.iso42001Alignment}%</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 block mt-0.5">AIMS Konformität</span>
          </div>

          <div className="p-4 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">NIST AI RMF Alignment</span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span className="text-2xl font-black text-purple-600">{assessment.nistRmfAlignment}%</span>
            </div>
            <span className="text-[11px] font-semibold text-purple-700 block mt-0.5">Govern / Map / Measure / Manage</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Radar Chart (Left Col: 5) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-3xl border border-slate-200">
            <div className="flex items-center gap-4 mb-2 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-blue-700">
                <span className="w-3 h-3 rounded-full bg-blue-500 opacity-80 inline-block"></span>
                Ist-Zustand (Projekt)
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="w-3 h-3 rounded-full border-2 border-dashed border-amber-500 inline-block"></span>
                Soll-Ziel (Audit-Standard)
              </span>
            </div>

            {/* SVG Spider Chart */}
            <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center">
              <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
                {/* Background Grid Circles / Polygons */}
                {gridLevels.map(lvl => {
                  const pts = dimensions.map((_, i) => {
                    const { x, y } = getCoordinates(lvl, i);
                    return `${x},${y}`;
                  }).join(' ');
                  return (
                    <polygon
                      key={lvl}
                      points={pts}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="1"
                      strokeDasharray={lvl === 5 ? 'none' : '2,2'}
                    />
                  );
                })}

                {/* Axes */}
                {dimensions.map((_, i) => {
                  const { x, y } = getCoordinates(5, i);
                  return (
                    <line
                      key={i}
                      x1={center}
                      y1={center}
                      x2={x}
                      y2={y}
                      stroke="#cbd5e1"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Target Level Area (Gold dashed) */}
                <polygon
                  points={targetPoints}
                  fill="rgba(245, 158, 11, 0.08)"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="4,4"
                />

                {/* Current Level Area (Blue filled) */}
                <polygon
                  points={currentPoints}
                  fill="rgba(59, 130, 246, 0.25)"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                />

                {/* Current Data Points with click interaction */}
                {dimensions.map((d, i) => {
                  const { x, y } = getCoordinates(d.currentLevel, i);
                  const isSelected = activeDimension.id === d.id;
                  return (
                    <circle
                      key={d.id}
                      cx={x}
                      cy={y}
                      r={isSelected ? 6 : 4.5}
                      fill={isSelected ? '#1e40af' : '#2563eb'}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="cursor-pointer transition-all hover:scale-125"
                      onClick={() => setSelectedDimensionId(d.id)}
                    />
                  );
                })}

                {/* Axis Labels */}
                {dimensions.map((d, i) => {
                  const angle = i * angleStep - Math.PI / 2;
                  const labelRadius = radius + 22;
                  const lx = center + labelRadius * Math.cos(angle);
                  const ly = center + labelRadius * Math.sin(angle);
                  const isSelected = activeDimension.id === d.id;

                  return (
                    <text
                      key={d.id}
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className={`text-[9px] font-extrabold cursor-pointer transition-colors ${
                        isSelected ? 'fill-blue-700 font-black' : 'fill-slate-600 hover:fill-slate-900'
                      }`}
                      onClick={() => setSelectedDimensionId(d.id)}
                    >
                      {d.name.split('.')[1]?.trim().split('&')[0] || d.key}
                    </text>
                  );
                })}
              </svg>
            </div>

            <p className="text-[11px] text-slate-500 text-center mt-2">
              Klicken Sie auf eine Achse oder Dimension, um Detailanforderungen zu prüfen.
            </p>
          </div>

          {/* Dimension Details & Leveling (Right Col: 7) */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            
            {/* Dimension Selection Pills */}
            <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100">
              {dimensions.map(dim => (
                <button
                  key={dim.id}
                  onClick={() => setSelectedDimensionId(dim.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeDimension.id === dim.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{dim.name.split('.')[0]}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                    dim.currentLevel >= dim.targetLevel ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-amber-950'
                  }`}>
                    L{dim.currentLevel}
                  </span>
                </button>
              ))}
            </div>

            {/* Active Dimension Card */}
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    {activeDimension.category}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {activeDimension.name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {activeDimension.description}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-lg font-black text-blue-600">Level {activeDimension.currentLevel}</span>
                    <span className="text-xs text-slate-400">/ Ziel {activeDimension.targetLevel}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block mt-0.5 ${
                    activeDimension.currentLevel >= activeDimension.targetLevel
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {activeDimension.currentLevel >= activeDimension.targetLevel ? 'Ziel Erreicht' : 'Ausbau Erforderlich'}
                  </span>
                </div>
              </div>

              {/* Progress Steps (1 to 5) */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="text-[11px] font-bold text-slate-700 block">
                  Aktueller Reifegrad-Status: <span className="text-indigo-600">{activeDimension.levelName}</span>
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map(step => {
                    const isReached = activeDimension.currentLevel >= step;
                    const isTarget = activeDimension.targetLevel === step;
                    return (
                      <div
                        key={step}
                        className={`p-2 rounded-lg text-center border transition-all ${
                          isReached
                            ? 'bg-blue-600 text-white border-blue-700 font-bold'
                            : isTarget
                            ? 'bg-amber-50 text-amber-900 border-amber-400 border-dashed'
                            : 'bg-slate-200/60 text-slate-400 border-slate-200'
                        }`}
                      >
                        <span className="text-xs block font-bold">L{step}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Implemented vs Missing Practices */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Umgesetzte Praktiken ({activeDimension.implementedPractices.length})
                  </span>
                  {activeDimension.implementedPractices.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Noch keine formalen Kontrollen deklariert.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {activeDimension.implementedPractices.map((p, idx) => (
                        <li key={idx} className="text-xs text-emerald-950 flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Maßnahmen für nächstes Level ({activeDimension.missingPractices.length})
                  </span>
                  {activeDimension.missingPractices.length === 0 ? (
                    <p className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Höchste Zielstufe in dieser Dimension bereits erreicht!
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {activeDimension.missingPractices.map((m, idx) => (
                        <li key={idx} className="text-xs text-amber-950 flex items-start gap-1.5">
                          <ArrowRight className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Berechnet nach CMMI-kompatibler 5-Stufen-Methodik gemäß ISO/IEC 42001 Leitfaden.</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Schließen
          </button>
        </div>

      </div>
    </div>
  );
};
