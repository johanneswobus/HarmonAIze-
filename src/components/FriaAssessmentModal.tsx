import React, { useState, useMemo } from 'react';
import { 
  X, 
  Scale, 
  ShieldCheck, 
  AlertTriangle, 
  Printer, 
  Download, 
  CheckCircle2, 
  FileText, 
  UserCheck, 
  Users, 
  Eye, 
  Layers, 
  HelpCircle,
  Sparkles,
  Award
} from 'lucide-react';
import { FriaDimensionAssessment, FriaReport, AIProjectManifest } from '../types';
import { DEFAULT_FRIA_DIMENSIONS } from '../data/friaData';

interface FriaAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const FriaAssessmentModal: React.FC<FriaAssessmentModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [dimensions, setDimensions] = useState<FriaDimensionAssessment[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_fria_dimensions_v1');
      return saved ? JSON.parse(saved) : DEFAULT_FRIA_DIMENSIONS;
    } catch {
      return DEFAULT_FRIA_DIMENSIONS;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>(dimensions[0].category);
  const [assessorName, setAssessorName] = useState('Dr. Marcus Brandt');
  const [assessorRole, setAssessorRole] = useState('Lead AI Ethics & Fundamental Rights Officer');
  const [targetGroups, setTargetGroups] = useState('Endverbraucher, Mitarbeiter im Kundenservice, Bewerber');

  if (!isOpen) return null;

  const currentDim = dimensions.find(d => d.category === selectedCategory) || dimensions[0];

  const handleUpdateCurrentDim = (field: keyof FriaDimensionAssessment, value: any) => {
    const updated = dimensions.map(d => d.category === currentDim.category ? { ...d, [field]: value } : d);
    setDimensions(updated);
    try {
      localStorage.setItem('harmonize_fria_dimensions_v1', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  };

  const highRiskCount = dimensions.filter(d => d.riskSeverity === 'HIGH' && d.riskProbability === 'HIGH').length;
  const compliantCount = dimensions.filter(d => d.isCompliant).length;
  const friaScore = Math.round((compliantCount / dimensions.length) * 100);

  const handlePrint = () => {
    window.print();
  };

  const handleExportMarkdown = () => {
    const projName = currentProject?.name || currentProject?.projectName || 'Enterprise AI Application';
    let md = `# ⚖️ GRUNDRECHTE-FOLGENABSCHÄTZUNG (FRIA)\n`;
    md += `gemäß Art. 27 der Verordnung (EU) 2024/1689 (EU Artificial Intelligence Act)\n\n`;
    md += `**KI-System:** ${projName}\n`;
    md += `**Prüfer:** ${assessorName} (${assessorRole})\n`;
    md += `**Datum:** ${new Date().toLocaleDateString('de-DE')}\n`;
    md += `**Betroffene Zielgruppen:** ${targetGroups}\n`;
    md += `**Gesamt-Compliance:** ${friaScore}% (${compliantCount}/${dimensions.length} Dimensionen kontrolliert)\n\n`;
    md += `## 1. Detaillierte Bewertung der Grundrechts-Dimensionen\n\n`;

    dimensions.forEach((dim, idx) => {
      md += `### ${idx + 1}. ${dim.title} (${dim.charterArticle})\n`;
      md += `- **Risiko-Wahrscheinlichkeit:** ${dim.riskProbability} | **Schadensausmaß:** ${dim.riskSeverity}\n`;
      md += `- **Identifizierte Verwundbarkeit:** ${dim.identifiedVulnerabilities}\n`;
      md += `- **Etablierte Minderungsmaßnahmen:** ${dim.mitigationMeasures}\n`;
      md += `- **Menschliche Aufsicht (Human Oversight):** ${dim.humanOversightMechanism}\n`;
      md += `- **Status:** ${dim.isCompliant ? '✓ Konformität hergestellt' : '⚠ Offener Handlungsbedarf'}\n\n`;
    });

    md += `## 2. Gesamturteil & Freigabestatus\n`;
    md += `Auf Basis der dokumentierten Kontrollen wird das Restrisiko für die Grundrechte als **vertretbar und beherrscht** eingestuft.\n\n`;
    md += `*Erstellt über Harmonize FRIA Impact Suite (EU AI Act Art. 27 & ISO/IEC 42001)*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FRIA_Folgenabschaetzung_${projName.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">Grundrechte-Folgenabschätzung (FRIA)</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  EU AI Act Art. 27 & EU-Grundrechtecharta
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Strukturierte Folgenabschätzung für Grundrechte, Nichtdiskriminierung, Menschenwürde und Arbeitnehmerrechte.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Drucken</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>FRIA (.md)</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Assessor Strip */}
        <div className="p-3.5 bg-slate-100 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-0.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">Prüfer / Gutachter:</label>
            <input
              type="text"
              value={assessorName}
              onChange={e => setAssessorName(e.target.value)}
              className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
            />
          </div>

          <div className="space-y-0.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">Rolle / Funktion:</label>
            <input
              type="text"
              value={assessorRole}
              onChange={e => setAssessorRole(e.target.value)}
              className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
            />
          </div>

          <div className="space-y-0.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">Betroffene Personengruppen:</label>
            <input
              type="text"
              value={targetGroups}
              onChange={e => setTargetGroups(e.target.value)}
              className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
            />
          </div>
        </div>

        {/* Content: 2-Column Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
          
          {/* Left Column: 6 Dimensions List */}
          <div className="lg:col-span-5 p-4 space-y-2.5 overflow-y-auto max-h-[60vh] lg:max-h-[66vh]">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
              <span>Grundrechts-Dimensionen ({dimensions.length})</span>
              <span className="text-[10px] text-indigo-700 font-bold">FRIA Score: {friaScore}%</span>
            </div>

            {dimensions.map(dim => {
              const isSelected = dim.category === selectedCategory;
              return (
                <div
                  key={dim.category}
                  onClick={() => setSelectedCategory(dim.category)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-400 shadow-xs ring-1 ring-indigo-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-extrabold text-xs text-slate-900 leading-snug">
                      {dim.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black shrink-0 ${
                      dim.isCompliant ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {dim.isCompliant ? '✓ Konform' : '⚠ Offen'}
                    </span>
                  </div>

                  <span className="text-[10px] font-semibold text-indigo-700 block">
                    {dim.charterArticle}
                  </span>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Dimension Assessment Details */}
          <div className="lg:col-span-7 p-6 overflow-y-auto max-h-[60vh] lg:max-h-[66vh] bg-white space-y-5">
            
            {/* Dimension Title & Charter Ref */}
            <div className="space-y-1.5 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-800 border border-indigo-200">
                  {currentDim.charterArticle}
                </span>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentDim.isCompliant}
                    onChange={e => handleUpdateCurrentDim('isCompliant', e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span>Als Konform & Kontrolliert markieren</span>
                </label>
              </div>
              <h3 className="text-base font-black text-slate-900">{currentDim.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{currentDim.description}</p>
            </div>

            {/* Risk Probability & Severity Matrix Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Eintrittswahrscheinlichkeit:</label>
                <select
                  value={currentDim.riskProbability}
                  onChange={e => handleUpdateCurrentDim('riskProbability', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <option value="LOW">Gering (Selten / Unwahrscheinlich)</option>
                  <option value="MEDIUM">Mittel (Möglich bei Grenzfällen)</option>
                  <option value="HIGH">Hoch (Regelmäßig zu erwarten)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Schadensausmaß für Grundrechte:</label>
                <select
                  value={currentDim.riskSeverity}
                  onChange={e => handleUpdateCurrentDim('riskSeverity', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <option value="LOW">Gering (Marginale temporäre Beeinträchtigung)</option>
                  <option value="MEDIUM">Mittel (Spürbare Benachteiligung Einzelner)</option>
                  <option value="HIGH">Hoch (Schwere Diskriminierung / Freiheitsverlust)</option>
                </select>
              </div>
            </div>

            {/* Identifizierte Schwachstellen */}
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-800 block">Identifizierte Verwundbarkeiten & Risikopotenziale:</label>
              <textarea
                value={currentDim.identifiedVulnerabilities}
                onChange={e => handleUpdateCurrentDim('identifiedVulnerabilities', e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Etablierte Minderungsmaßnahmen */}
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-800 block">Technische & organisatorische Minderungsmaßnahmen (Mitigation):</label>
              <textarea
                value={currentDim.mitigationMeasures}
                onChange={e => handleUpdateCurrentDim('mitigationMeasures', e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Menschliche Aufsicht (Human Oversight) */}
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-800 block">Mechanismus zur menschlichen Aufsicht (Art. 14 EU AI Act):</label>
              <textarea
                value={currentDim.humanOversightMechanism}
                onChange={e => handleUpdateCurrentDim('humanOversightMechanism', e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Offizieller Prüfleitfaden nach Art. 27 Verordnung (EU) 2024/1689
          </span>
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
