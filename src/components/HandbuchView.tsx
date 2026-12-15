import React, { useState } from 'react';
import { 
  BookOpen, 
  Code, 
  Layers, 
  ShieldCheck, 
  Zap, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Search, 
  ExternalLink,
  ChevronRight,
  Puzzle,
  Terminal,
  Activity,
  Sliders
} from 'lucide-react';
import { Framework, SecurityPlugin } from '../types';
import { CROSSWALK_DATA } from '../data/crosswalkData';
import { GENAI_RISKS } from '../data/risks';

interface HandbuchViewProps {
  frameworks: Framework[];
  plugins: SecurityPlugin[];
  onNavigateToPlugins: () => void;
  onNavigateToAudit: () => void;
}

export const HandbuchView: React.FC<HandbuchViewProps> = ({
  frameworks,
  plugins,
  onNavigateToPlugins,
  onNavigateToAudit
}) => {
  const [activeTab, setActiveTab] = useState<'INSPECTOR' | 'SCHEMA' | 'DEVELOPER'>('INSPECTOR');
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>(frameworks[0]?.id || 'eu-ai-act');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const selectedFramework = frameworks.find(f => f.id === selectedFrameworkId) || frameworks[0];

  // Find crosswalk mappings for selected framework
  const frameworkMappings = CROSSWALK_DATA.filter(item => item.mappings[selectedFrameworkId]);

  // Sample plugin JSON template
  const jsonPluginTemplate = `{
  "id": "custom-iso-42001-addon",
  "name": "Custom Enterprise ISO 42001 Audit Plugin",
  "shortName": "ISO 42001 Addon",
  "version": "1.2.0",
  "organization": "Enterprise GRC Team",
  "author": "Compliance Officer",
  "type": "FRAMEWORK",
  "category": "MANAGEMENT_GOVERNANCE",
  "badgeColor": "emerald",
  "description": "Erweiterter Prüfkatalog für ISO 42001 Anhang A Kontrollen bezüglich Daten-Governance und Modell-Monitoring.",
  "totalControlsCount": 38,
  "officialUrl": "https://www.iso.org/standard/81230.html",
  "rules": [
    {
      "clauseId": "A.6.1",
      "clauseTitle": "Betriebliche Risikobeurteilung für KI-Systeme",
      "severity": "BLOCKER",
      "triggerCondition": "project.category === 'CRITICAL_INFRASTRUCTURE' && !project.declaredControls.hasInputSanitization",
      "title": "Unzureichende Risikobewertung bei kritischen Infrastrukturen",
      "remediation": "Aktivieren Sie automatisierte Eingabefilter und führen Sie ein dokumentiertes Threat Modeling durch."
    }
  ]
}`;

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(jsonPluginTemplate);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  const filteredFrameworks = frameworks.filter(fw => 
    fw.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fw.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fw.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fw.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <BookOpen className="w-64 h-64 text-blue-400" />
        </div>

        <div className="relative z-10 space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Offizielles System-Handbuch & Plugin-Spezifikation</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Plugin-Architektur & Standard-Dokumentation
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verstehen Sie im Detail, wie die {frameworks.length} integrierten Compliance-Standards, Sicherheitskataloge und Prüf-Plugins strukturiert sind, welche konkreten Kontrollen sie ausführen und wie Sie eigene benutzerdefinierte Prüfmodule als JSON importieren.
          </p>

          <div className="pt-2 flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => setActiveTab('INSPECTOR')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                activeTab === 'INSPECTOR'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              🔍 Plugin-Detail-Inspektor ({frameworks.length} Standards)
            </button>
            <button
              onClick={() => setActiveTab('SCHEMA')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                activeTab === 'SCHEMA'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              📐 Plugin-Architektur & JSON Schema
            </button>
            <button
              onClick={() => setActiveTab('DEVELOPER')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                activeTab === 'DEVELOPER'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              🛠️ Entwickler-Handbuch & Eigenes Plugin erstellen
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: PLUGIN DETAIL INSPECTOR */}
      {activeTab === 'INSPECTOR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Linke Spalte: Standards-Auswahl & Suche */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
            <div className="space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Integre Standard-Plugins ({frameworks.length})</span>
              </h3>
              <p className="text-xs text-slate-500">
                Wählen Sie ein Plugin aus, um dessen exakte Kontrollen, Trigger und Regeln einzusehen.
              </p>

              {/* Suche */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Standard suchen..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* List */}
            <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
              {filteredFrameworks.map(fw => {
                const isSelected = fw.id === selectedFrameworkId;
                return (
                  <button
                    key={fw.id}
                    onClick={() => setSelectedFrameworkId(fw.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-blue-50 border-blue-400 shadow-xs ring-1 ring-blue-400'
                        : 'bg-slate-50/70 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block truncate">
                          {fw.organization}
                        </span>
                        <h4 className="font-extrabold text-xs text-slate-900 truncate">
                          {fw.shortName}
                        </h4>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200 shrink-0">
                        {fw.totalControlsCount} Kontrollen
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rechte Spalte: Detailansicht des gewählten Plugins */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Main Plugin Info Header */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      ID: {selectedFramework.id}
                    </span>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {selectedFramework.organization} • {selectedFramework.version}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900">
                    {selectedFramework.name}
                  </h3>
                </div>

                <a
                  href={selectedFramework.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Offizielle Spezifikation</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Description & Relevance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="font-extrabold text-slate-800 block">
                    📋 Zweck & Beschreibung
                  </span>
                  <p className="text-slate-600 leading-relaxed">
                    {selectedFramework.description}
                  </p>
                </div>

                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 space-y-1">
                  <span className="font-extrabold text-amber-900 block">
                    💡 Warum dieser Standard im Audit zählt
                  </span>
                  <p className="text-amber-800 leading-relaxed">
                    {selectedFramework.whyItMatters}
                  </p>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="pt-2 flex flex-wrap gap-2 text-xs">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-bold border border-slate-200">
                  <Activity className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kategorie: {selectedFramework.categoryLabel || selectedFramework.categoryKey || 'Geprüfter Standard'}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-bold border border-slate-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Prüf-Spezifität: {selectedFramework.aiSpecificity}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-bold border border-slate-200">
                  <Sliders className="w-3.5 h-3.5 text-purple-600" />
                  <span>Klausel-Umfang: {selectedFramework.totalControlsCount} Kontrollen</span>
                </div>
              </div>
            </div>

            {/* Matrix & Threat Mappings for this framework */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>Integrierte Crosswalk-Zuordnungen ({frameworkMappings.length} Bedrohungsvektoren)</span>
                </h4>
                <span className="text-xs text-slate-500">
                  Zuordnung zu OWASP Top 10 LLM & MITRE ATLAS
                </span>
              </div>

              {frameworkMappings.length === 0 ? (
                <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-600 text-center italic">
                  Dieser Standard fungiert als eigenständiges Prüf-Plugin und wird dynamisch im Audit-Runner evaluiert.
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {frameworkMappings.map(item => {
                    const mapping = item.mappings[selectedFrameworkId];
                    if (!mapping) return null;

                    return (
                      <div key={item.riskId} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded border border-blue-200">
                            {GENAI_RISKS.find(r => r.id === item.riskId)?.code || item.riskId}
                          </span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                            mapping.coverage === 'FULL' 
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : mapping.coverage === 'PARTIAL'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}>
                            {mapping.coverage === 'FULL' ? '100% Volle Abdeckung' : 'Partielle Abdeckung'}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-xs font-bold text-slate-800 block">
                            Relevante Klauseln: {mapping.controlIds.join(', ')} — {mapping.controlTitles.join(', ')}
                          </span>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {mapping.requirementSummary}
                          </p>
                        </div>

                        <div className="p-2 bg-white rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                          <div className="text-slate-700 font-semibold">
                            ❓ Audit-Prüffrage: <span className="font-normal italic text-slate-600">"{mapping.auditQuestion}"</span>
                          </div>
                          <div className="text-emerald-700 font-semibold">
                            🛠️ Sanierungs-Empfehlung: <span className="font-normal text-slate-700">{mapping.recommendedMitigation}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Audit Runner Action */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h5 className="font-extrabold text-sm">
                  Diesen Standard im Reallauf testen
                </h5>
                <p className="text-xs text-slate-300">
                  Prüfen Sie Ihr KI-Projekt oder AIBOM direkt gegen {selectedFramework.shortName}.
                </p>
              </div>

              <button
                onClick={onNavigateToAudit}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-xs shrink-0"
              >
                Zum Projekt-Auditor →
              </button>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: PLUGIN ARCHITEKTUR & SCHEMA */}
      {activeTab === 'SCHEMA' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Layers className="w-5 h-5 text-blue-600" />
              <span>Funktionsweise & Lifecycle der Prüf-Plugins</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                  1
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Plugin Import / Erstellung
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Plugins werden als strukturierte JSON-Dateien im Verzeichnis <code className="bg-slate-200 px-1 py-0.5 rounded text-[10px]">data/plugins/</code> abgelegt oder per UI hochgeladen.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                  2
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Formales Audit-Review
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Neue Plugins starten im Status <span className="font-bold text-amber-700">UNREVIEWED</span>. Ein leitender Prüfer zeichnet sie formal ab (<span className="font-bold text-emerald-700">REVIEWED</span>).
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                  3
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Execution Engine
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Die Prüfengine (<code className="bg-slate-200 px-1 py-0.5 rounded text-[10px]">projectAuditEngine.ts</code>) evaluiert das Projekt-AIBOM gegen alle aktiven Plugins.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                  4
                </div>
                <h4 className="font-bold text-xs text-slate-900">
                  Revisionssichere Historie
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Alle Prüfergebnisse, Freigaben und Notizen werden lückenlos mit kryptografischer Prüfsumme im Audit Trail hinterlegt.
                </p>
              </div>
            </div>
          </div>

          {/* JSON Schema Specification */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Code className="w-5 h-5 text-purple-600" />
              <span>Spezifikation der JSON-Felder</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                    <th className="p-2.5 font-extrabold">Feldname</th>
                    <th className="p-2.5 font-extrabold">Typ</th>
                    <th className="p-2.5 font-extrabold">Erforderlich</th>
                    <th className="p-2.5 font-extrabold">Beschreibung & Bedeutung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">id</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-rose-600">Ja</td>
                    <td className="p-2.5">Eindeutiger Bezeichner (z.B. <code className="bg-slate-100 px-1 py-0.5 rounded">custom-iso-addon</code>).</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">name</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-rose-600">Ja</td>
                    <td className="p-2.5">Vollständiger Name des Prüfstandards.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">shortName</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-slate-600">Optional</td>
                    <td className="p-2.5">Kurzbezeichnung für Spaltenköpfe und Tabellen.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">version</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-rose-600">Ja</td>
                    <td className="p-2.5">Versionsstand der Norm (z.B. <code className="bg-slate-100 px-1 py-0.5 rounded">2024.1</code>).</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">organization</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-rose-600">Ja</td>
                    <td className="p-2.5">Herausgebendes Gremium (z.B. ISO, BSI, NIST, OWASP).</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">category</td>
                    <td className="p-2.5 font-mono text-slate-500">string</td>
                    <td className="p-2.5 font-bold text-rose-600">Ja</td>
                    <td className="p-2.5"><code className="bg-slate-100 px-1 py-0.5 rounded">REGULATORY_LEGAL</code> | <code className="bg-slate-100 px-1 py-0.5 rounded">MANAGEMENT_GOVERNANCE</code> | <code className="bg-slate-100 px-1 py-0.5 rounded">TECHNICAL_SECURITY</code></td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-bold text-blue-700">rules</td>
                    <td className="p-2.5 font-mono text-slate-500">Array&lt;Rule&gt;</td>
                    <td className="p-2.5 font-bold text-slate-600">Optional</td>
                    <td className="p-2.5">Regel-Array mit Auslösebedingungen (<code className="bg-slate-100 px-1 py-0.5 rounded">BLOCKER</code>, <code className="bg-slate-100 px-1 py-0.5 rounded">WARNING</code>).</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DEVELOPER GUIDE & TEMPLATE */}
      {activeTab === 'DEVELOPER' && (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-base">
                  JSON-Vorlage für eigene Standard-Plugins
                </h3>
              </div>

              <button
                onClick={handleCopyTemplate}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                {copiedTemplate ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTemplate ? 'Kopiert!' : 'Vorlage kopieren'}</span>
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Kopieren Sie dieses Muster-JSON, passen Sie die Kontroll-IDs und Regeln an und importieren Sie es über das Plugin-Menü.
            </p>

            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed">
              {jsonPluginTemplate}
            </pre>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-blue-900">
                Eigenes Standard-Plugin jetzt importieren
              </h4>
              <p className="text-xs text-blue-800">
                Nutzen Sie den Plugin-Manager zur Einbindung Ihrer firmeninternen Richtlinien.
              </p>
            </div>

            <button
              onClick={onNavigateToPlugins}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
            >
              Zum Plugin-Manager →
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
