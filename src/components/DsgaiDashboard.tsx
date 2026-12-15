import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Database, 
  Lock, 
  Eye, 
  FileText, 
  Download, 
  CheckCircle2, 
  Sliders, 
  Sparkles, 
  Layers, 
  Server, 
  UserCheck, 
  ArrowRight,
  ExternalLink,
  Info,
  Scale,
  FolderKanban
} from 'lucide-react';
import { AIProjectManifest, GenAIRisk, Framework } from '../types';
import { GENAI_RISKS } from '../data/risks';

interface DsgaiDashboardProps {
  onNavigateToMatrix?: () => void;
  onNavigateToAudit?: () => void;
  onNavigateToProjects?: () => void;
  frameworks: Framework[];
  projects?: AIProjectManifest[];
  selectedProjectId?: string;
  onSelectProjectId?: (id: string) => void;
  onSaveProject?: (project: AIProjectManifest) => void;
}

export const DsgaiDashboard: React.FC<DsgaiDashboardProps> = ({
  onNavigateToMatrix,
  onNavigateToAudit,
  onNavigateToProjects,
  frameworks,
  projects: externalProjects,
  selectedProjectId: externalSelectedProjectId,
  onSelectProjectId: externalOnSelectProjectId,
  onSaveProject: externalOnSaveProject
}) => {
  const [internalProjects, setInternalProjects] = useState<AIProjectManifest[]>([]);
  const [internalSelectedProjectId, setInternalSelectedProjectId] = useState<string>('');
  
  const projects = externalProjects !== undefined ? externalProjects : internalProjects;
  const selectedProjectId = externalSelectedProjectId !== undefined ? externalSelectedProjectId : internalSelectedProjectId;
  const setSelectedProjectId = externalOnSelectProjectId || setInternalSelectedProjectId;

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PILLARS' | 'CHECKLIST' | 'AUDIT_SIM'>('OVERVIEW');

  const currentProject = useMemo(() => {
    if (!projects || projects.length === 0) return null;
    return projects.find(p => p.id === selectedProjectId) || projects[0] || null;
  }, [projects, selectedProjectId]);

  const dsgaiRisks = useMemo(() => {
    return GENAI_RISKS.filter(r => r.taxonomies?.includes('DSGAI_2026'));
  }, []);

  const handleToggleControl = (controlKey: keyof AIProjectManifest['declaredControls']) => {
    if (!currentProject) return;
    const currentVal = !!currentProject.declaredControls[controlKey];
    const updated: AIProjectManifest = {
      ...currentProject,
      declaredControls: {
        ...currentProject.declaredControls,
        [controlKey]: !currentVal
      }
    };
    if (externalOnSaveProject) {
      externalOnSaveProject(updated);
    } else {
      setInternalProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    }
  };

  // Score calculation for DSGAI
  const dsgaiScore = useMemo(() => {
    if (!currentProject) return 0;
    const controls = currentProject.declaredControls;
    let score = 0;
    let total = 6;
    if (controls.hasDlpPiiScrubbing) score++;
    if (controls.hasVectorAclAndTenantIsolation) score++;
    if (controls.hasEmbeddingInversionDefense) score++;
    if (controls.hasMachineUnlearningPolicy) score++;
    if (controls.hasEgressFilter) score++;
    if (controls.hasContinuousLogging) score++;
    return Math.round((score / total) * 100);
  }, [currentProject]);

  const handleExportDsgaiReport = () => {
    if (!currentProject) return;
    const report = {
      standard: 'DSGAI 2026 (Datenschutz & KI-Governance)',
      timestamp: new Date().toISOString(),
      project: {
        id: currentProject.id,
        name: currentProject.name,
        category: currentProject.category,
        intendedPurpose: currentProject.intendedPurpose
      },
      dsgaiScorePercent: dsgaiScore,
      evaluatedCriteria: [
        {
          code: 'DSG01',
          title: 'Vektor-Inversion & Embedding-Rekonstruktion',
          status: currentProject.declaredControls.hasEmbeddingInversionDefense ? 'COMPLIANT' : 'GAP',
          mitigation: 'PII-Scrubbing vor Vektorisierung & Differential Privacy Noise'
        },
        {
          code: 'DSG02',
          title: 'RAG Cross-Tenant Leak & Vector ACLs',
          status: currentProject.declaredControls.hasVectorAclAndTenantIsolation ? 'COMPLIANT' : 'GAP',
          mitigation: 'Row-Level Security (RLS) & Tenant-Filter auf Vektorebene'
        },
        {
          code: 'DSG03',
          title: 'Trainingsdaten-Memorization & PII-Leakage',
          status: currentProject.declaredControls.hasDlpPiiScrubbing ? 'COMPLIANT' : 'GAP',
          mitigation: 'Output-DLP & DP-SGD beim Fine-Tuning'
        },
        {
          code: 'DSG04',
          title: 'Telemetrie- & Inferenz-Log-Datenschutz',
          status: currentProject.declaredControls.hasContinuousLogging ? 'COMPLIANT' : 'GAP',
          mitigation: 'WORM-Logging mit 90-Tage-Löschkonzept'
        },
        {
          code: 'DSG05',
          title: 'Machine Unlearning & Art. 17 DSGVO',
          status: currentProject.declaredControls.hasMachineUnlearningPolicy ? 'COMPLIANT' : 'GAP',
          mitigation: 'Selektives Vektor-Löschen & LoRA-Adapter-Isolation'
        },
        {
          code: 'DSG06',
          title: 'Verdeckter Datenabfluss via Agent-Tools',
          status: currentProject.declaredControls.hasEgressFilter ? 'COMPLIANT' : 'GAP',
          mitigation: 'Egress-Firewall & Outbound-Parameter-Inspektion'
        }
      ]
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DSGAI_2026_Audit_${currentProject.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-indigo-400" />
                DSGAI 2026 Spezial-Governance
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                EU DSGVO & Vector Security
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              DSGAI 2026: Datenschutz- & Vektor-Governance für generative KI
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Prüfung mandantensicherer RAG-Pipelines, Embedding-Inversions-Schutz, Betroffenenrechte nach Art. 17 DSGVO (Machine Unlearning) und PII-Filterung in Multi-Agenten-Systemen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onNavigateToMatrix && (
              <button
                onClick={onNavigateToMatrix}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>DSGAI in Matrix filtern</span>
              </button>
            )}
            {onNavigateToAudit && (
              <button
                onClick={onNavigateToAudit}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Audit-Runner öffnen</span>
              </button>
            )}
            <button
              onClick={handleExportDsgaiReport}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-700" />
              <span>DSGAI-Dossier (JSON)</span>
            </button>
          </div>
        </div>

        {/* System Selector Bar */}
        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-semibold">Aktives KI-System:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {projects.length === 0 ? (
                <option value="">Kein Projekt geladen</option>
              ) : (
                projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.version})</option>
                ))
              )}
            </select>
            {onNavigateToProjects && (
              <button
                type="button"
                onClick={onNavigateToProjects}
                className="px-2.5 py-1.5 bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300 border border-indigo-700/60 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Projektverwaltung & JSON-Import"
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>Projekte & Schablonen</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">DSGAI-Konformität:</span>
              <span className={`text-base font-black ${dsgaiScore >= 80 ? 'text-emerald-400' : dsgaiScore >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                {dsgaiScore}%
              </span>
            </div>
            <div className="w-28 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all ${dsgaiScore >= 80 ? 'bg-emerald-500' : dsgaiScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${dsgaiScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {!currentProject ? (
        <div className="p-8 sm:p-12 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100">
            <Scale className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-lg font-black text-slate-900">Kein KI-System für DSGAI-Audit aktiv</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Laden Sie Ihr eigenes System als JSON-Manifest hoch oder erstellen Sie ein neues Projekt, um die DSGVO- & DSGAI 2026 Governance (Vektor-ACLs, PII-Maskierung, Inversion Defense) zu prüfen.
            </p>
          </div>
          {onNavigateToProjects && (
            <button
              onClick={onNavigateToProjects}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
            >
              <FolderKanban className="w-4 h-4" />
              <span>Zu Projekte & JSON-Upload</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'OVERVIEW', label: '📊 DSGAI Übersicht & Score' },
              { id: 'PILLARS', label: '🏛️ 4 Kern-Säulen der KI-Datensicherheit' },
              { id: 'CHECKLIST', label: '📋 Risiko-Katalog (DSG01 - DSG06)' },
              { id: 'AUDIT_SIM', label: '⚙️ Live Guardrail-Schalter' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Vektor-Isolation */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <Database className="w-5 h-5" />
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                currentProject?.declaredControls.hasVectorAclAndTenantIsolation ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {currentProject?.declaredControls.hasVectorAclAndTenantIsolation ? 'GESCHÜTZT' : 'RISIKO: ACL FEHLT'}
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900">Vektordatenbank- & Mandanten-Isolation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Row-Level Security (RLS) und kryptografische Mandanten-Token verhindern, dass unbefugte Benutzer vertrauliche Dokumente über semantische Vektorsuchen abrufen.
            </p>
          </div>

          {/* Card 2: Inversionsschutz */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                <Lock className="w-5 h-5" />
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                currentProject?.declaredControls.hasEmbeddingInversionDefense ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {currentProject?.declaredControls.hasEmbeddingInversionDefense ? 'GESCHÜTZT' : 'KEIN INVERSIONS-SCHUTZ'}
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900">Embedding-Inversions-Schutz</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verhindert die mathematische Rekonstruktion von PII und Klarnamen direkt aus 1536-dimensionalen Vektor-Embeddings mittels Differential-Privacy-Rauschen.
            </p>
          </div>

          {/* Card 3: Machine Unlearning */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <UserCheck className="w-5 h-5" />
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                currentProject?.declaredControls.hasMachineUnlearningPolicy ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {currentProject?.declaredControls.hasMachineUnlearningPolicy ? 'KONFORM' : 'LÖSCHKONZEPT FEHLT'}
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900">Art. 17 DSGVO: Machine Unlearning</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verfahren zur selektiven Löschung von betroffenen Personen aus Vektorspeichern, Caches und LoRA-Adaptern ohne kostspieliges Komplett-Retraining.
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: PILLARS */}
      {activeTab === 'PILLARS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-xs">1</span>
                <span>Vektor-ACLs & Chunker-Isolation (DSGAI § 4)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Vektorähnlichkeitssuchen filtern standardmäßig nur nach semantischer Nähe, nicht nach Berechtigungen. DSGAI 2026 fordert, dass jeder Chunker-Index zwingend Metadaten-Filter mit Rollenrechten verknüpft.
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-xs">2</span>
                <span>PII-Redaction VOR Vektorisierung</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Reine Vektorisierung gilt rechtlich nicht als Anonymisierung. Namen, Adressen, IBANs und Gesundheitsdaten müssen vor dem Embedding-Aufruf mittels Regex- oder NER-Pipelines pseudonymisiert werden.
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-xs">3</span>
                <span>Egress-Filter für Multi-Agenten-Netzwerke</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Autonome Agenten dürfen keine PII unbemerkt in Tool-Aufrufe (z.B. Web-Search, MCP-Server oder Webhooks) einbetten. Egress-Proxys prüfen ausgehende Nutzdaten auf Datenlecks.
              </p>
            </div>

            <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-xs">4</span>
                <span>WORM-Audit-Logging (Art. 12 EU AI Act & DSGVO)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Alle Prompt- und Inferenz-Metadaten werden 180 Tage lang unveränderlich protokolliert, wobei Klartext-PII in Log-Silos automatisch unkenntlich gemacht werden.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHECKLIST */}
      {activeTab === 'CHECKLIST' && (
        <div className="space-y-3">
          {dsgaiRisks.map(risk => (
            <div key={risk.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                    {risk.code}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900">{risk.title}</h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                  {risk.severity}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{risk.shortDescription}</p>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                <span className="font-bold text-slate-700 text-[10px] uppercase">Empfohlene DSGAI-Schutzmaßnahmen:</span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  {risk.primaryDefenses.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: AUDIT SIM */}
      {activeTab === 'AUDIT_SIM' && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-xs">
          <div className="space-y-1">
            <h3 className="font-bold text-sm text-slate-900">Interaktive DSGAI-Schutzschalter für "{currentProject.name}"</h3>
            <p className="text-xs text-slate-500">
              Aktivieren oder deaktivieren Sie die technischen Schutzmaßnahmen, um die direkte Auswirkung auf den DSGAI-Compliance-Score zu prüfen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: 'hasVectorAclAndTenantIsolation', label: 'Vektor-ACL & Mandanten-Isolation', desc: 'Mandantenspezifische Chunker-Filter' },
              { key: 'hasEmbeddingInversionDefense', label: 'Embedding-Inversions-Schutz', desc: 'Differential Privacy auf Einbettungsvektoren' },
              { key: 'hasDlpPiiScrubbing', label: 'DLP & PII-Maskierung vor Inferenz', desc: 'Automatische Anonymisierung sensibler Token' },
              { key: 'hasMachineUnlearningPolicy', label: 'Machine Unlearning & Art. 17 DSGVO', desc: 'Gezielte Vektor-Löschung auf Anfrage' },
              { key: 'hasEgressFilter', label: 'Egress-Firewall für Agenten-Tools', desc: 'Filterung ausgehender Webhook-Parameter' },
              { key: 'hasContinuousLogging', label: 'WORM-Audit-Logging (Art. 12)', desc: '180 Tage revisionssichere Protokollierung' },
            ].map(ctrl => {
              const isActive = !!currentProject.declaredControls[ctrl.key as keyof AIProjectManifest['declaredControls']];
              return (
                <button
                  key={ctrl.key}
                  onClick={() => handleToggleControl(ctrl.key as any)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isActive 
                      ? 'bg-indigo-50/80 border-indigo-300 text-indigo-950' 
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-xs block">{ctrl.label}</span>
                    <span className="text-[11px] text-slate-500 block">{ctrl.desc}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded text-[10px] font-bold shrink-0 ${
                    isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isActive ? 'AKTIV' : 'DEAKTIVIERT'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
