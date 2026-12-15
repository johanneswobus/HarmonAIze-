import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface ComplianceGaugeChartProps {
  scorePercent: number;
  totalControls: number;
  compliantCount: number;
  warningCount: number;
  blockerCount: number;
  projectName?: string;
  className?: string;
}

export const ComplianceGaugeChart: React.FC<ComplianceGaugeChartProps> = ({
  scorePercent,
  totalControls,
  compliantCount,
  warningCount,
  blockerCount,
  projectName,
  className = ''
}) => {
  const clampedScore = Math.max(0, Math.min(100, Math.round(scorePercent || 0)));

  // SVG-Geometrie für den 180-Grad-Halbkreis (Semicircle Gauge)
  const radius = 75;
  const cx = 100;
  const cy = 95;
  const arcLength = Math.PI * radius; // ca. 235.62
  const strokeDashoffset = arcLength * (1 - clampedScore / 100);

  // Winkel für Zeiger (-90° bei 0%, 0° bei 50%, +90° bei 100%)
  const needleAngle = -90 + (clampedScore / 100) * 180;

  // Bestimmung der Reifegrad-Stufe
  const getMaturityTier = (score: number, blockers: number) => {
    if (blockers > 0 && score < 50) {
      return {
        level: 'Stufe 1',
        title: 'Kritisch / Lückenhaft',
        desc: 'Akute Blocker & wesentliche Non-Compliance. Freigabe gesperrt.',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        badgeColor: 'bg-rose-600 text-white',
        statusColor: 'text-rose-600',
        gradientId: 'gauge-gradient'
      };
    }
    if (score < 50) {
      return {
        level: 'Stufe 1',
        title: 'Initial / Defizitär',
        desc: 'Kritische Kontroll-Lücken vorhanden. Nicht konform.',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        badgeColor: 'bg-rose-600 text-white',
        statusColor: 'text-rose-600',
        gradientId: 'gauge-gradient'
      };
    }
    if (score < 75) {
      return {
        level: 'Stufe 2',
        title: 'Basis-Konformität',
        desc: 'Grundlegende TOMs aktiv. Weitere Härtung & Behebung von Warnungen nötig.',
        color: 'text-amber-800 bg-amber-50 border-amber-200',
        badgeColor: 'bg-amber-500 text-white',
        statusColor: 'text-amber-600',
        gradientId: 'gauge-gradient'
      };
    }
    if (score < 90) {
      return {
        level: 'Stufe 3',
        title: 'Fortgeschrittene Reife',
        desc: 'Hohe regulatorische Belastbarkeit. Vorbereitung auf End-Zertifizierung.',
        color: 'text-indigo-800 bg-indigo-50 border-indigo-200',
        badgeColor: 'bg-indigo-600 text-white',
        statusColor: 'text-indigo-600',
        gradientId: 'gauge-gradient'
      };
    }
    return {
      level: 'Stufe 4',
      title: 'Vollständig Audit-Konform',
      desc: 'Alle wesentlichen Anforderungen erfüllt. Zertifizierungs- & Freigabereif.',
      color: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      badgeColor: 'bg-emerald-600 text-white',
      statusColor: 'text-emerald-600',
      gradientId: 'gauge-gradient'
    };
  };

  const tier = getMaturityTier(clampedScore, blockerCount);

  return (
    <div className={`p-5 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col justify-between space-y-4 ${className}`}>
      
      {/* Header mit Titel & Tooltip */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Compliance-Reifegrad (Gauge)
            </span>
          </div>
          {projectName && (
            <span className="text-[11px] text-slate-500 block truncate max-w-[220px]">
              Projekt: <strong>{projectName}</strong>
            </span>
          )}
        </div>

        {/* Tier-Badge */}
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${tier.badgeColor}`}>
          {tier.level}
        </span>
      </div>

      {/* Visueller SVG Gauge Arc */}
      <div className="relative flex flex-col items-center justify-center pt-2">
        <svg 
          viewBox="0 0 200 120" 
          className="w-full max-w-[240px] h-auto overflow-visible select-none"
        >
          <defs>
            {/* Farbverlauf entlang des Gauge-Bogens */}
            <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />     {/* Rose-500 */}
              <stop offset="35%" stopColor="#f59e0b" />    {/* Amber-500 */}
              <stop offset="70%" stopColor="#10b981" />    {/* Emerald-500 */}
              <stop offset="100%" stopColor="#059669" />   {/* Emerald-600 */}
            </linearGradient>

            {/* Subtiler Glow-Filter */}
            <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* Hintergrund-Bogen (grau) */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Farbige Skalen-Segmente als Markierungslinien */}
          {/* Sektor 1: 0 - 33% */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#fee2e2"
            strokeWidth="15"
            strokeDasharray={`${arcLength * 0.33} ${arcLength * 0.67}`}
            strokeDashoffset="0"
            strokeLinecap="round"
          />
          {/* Sektor 2: 33 - 66% */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#fef3c7"
            strokeWidth="15"
            strokeDasharray={`${arcLength * 0.33} ${arcLength * 0.67}`}
            strokeDashoffset={-arcLength * 0.33}
          />
          {/* Sektor 3: 66 - 100% */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#d1fae5"
            strokeWidth="15"
            strokeDasharray={`${arcLength * 0.34} ${arcLength * 0.66}`}
            strokeDashoffset={-arcLength * 0.66}
            strokeLinecap="round"
          />

          {/* Aktiver Verlaufs-Bogen (Fortschritt) */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#gauge-gradient)"
            strokeWidth="15"
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
            filter="url(#gauge-glow)"
          />

          {/* Skalen-Hilfstrennlinien */}
          {/* 25% */}
          <line x1="45" y1="45" x2="52" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
          {/* 50% Mitte */}
          <line x1="100" y1="14" x2="100" y2="24" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          {/* 75% */}
          <line x1="155" y1="45" x2="148" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />

          {/* Dynamischer Zeiger (Needle) */}
          <g 
            transform={`translate(${cx}, ${cy}) rotate(${needleAngle})`}
            className="transition-transform duration-700 ease-out"
          >
            {/* Zeigerspitze */}
            <polygon 
              points="-3,0 0,-70 3,0" 
              fill="#0f172a" 
              opacity="0.9"
            />
            {/* Zeiger-Hinterer Akzent */}
            <polygon 
              points="-2,0 0,-66 2,0" 
              fill="#38bdf8" 
            />
            {/* Zeiger-Drehpunkt (Center Pin) */}
            <circle cx="0" cy="0" r="7" fill="#0f172a" />
            <circle cx="0" cy="0" r="3.5" fill="#38bdf8" />
          </g>

          {/* Prozent-Text im unteren Zentrum */}
          <text 
            x={cx} 
            y={cy + 2} 
            textAnchor="middle" 
            className="text-2xl font-black fill-slate-900"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {clampedScore}%
          </text>
        </svg>

        {/* Stufen-Titel & Reifegrad-Text direkt unter dem Bogen */}
        <div className="text-center -mt-1 space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <span className={`text-xs font-black ${tier.statusColor}`}>
              {tier.title}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 max-w-[240px] leading-tight mx-auto">
            {tier.desc}
          </p>
        </div>
      </div>

      {/* Detaillierte Kontroll-Statistik unten */}
      <div className="pt-2 border-t border-slate-100">
        <div className="grid grid-cols-3 gap-1 text-center">
          
          {/* Erfüllt */}
          <div className="p-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200">
            <span className="text-[10px] font-bold text-emerald-800 uppercase block">Konform</span>
            <span className="text-xs font-black text-emerald-900 flex items-center justify-center gap-0.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {compliantCount}
            </span>
          </div>

          {/* Warnung */}
          <div className="p-1.5 rounded-xl bg-amber-50/80 border border-amber-200">
            <span className="text-[10px] font-bold text-amber-800 uppercase block">Warnung</span>
            <span className="text-xs font-black text-amber-900 flex items-center justify-center gap-0.5">
              <AlertTriangle className="w-3 h-3 text-amber-600" />
              {warningCount}
            </span>
          </div>

          {/* Blocker */}
          <div className="p-1.5 rounded-xl bg-rose-50/80 border border-rose-200">
            <span className="text-[10px] font-bold text-rose-800 uppercase block">Blocker</span>
            <span className="text-xs font-black text-rose-900 flex items-center justify-center gap-0.5">
              <ShieldAlert className="w-3 h-3 text-rose-600" />
              {blockerCount}
            </span>
          </div>

        </div>

        {/* Geprüfte Basis */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 px-1">
          <span>Prüfsumme: <strong>{totalControls} Kontrollen</strong></span>
          <span>Erfüllungsquote: <strong>{totalControls > 0 ? Math.round((compliantCount / totalControls) * 100) : 0}%</strong></span>
        </div>
      </div>

    </div>
  );
};
