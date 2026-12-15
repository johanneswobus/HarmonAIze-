import React, { useState } from 'react';
import { 
  Puzzle, 
  ShieldAlert, 
  ShieldCheck, 
  Plus, 
  Upload, 
  FileCode, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Trash2, 
  ExternalLink, 
  Eye, 
  Clock, 
  UserCheck,
  Check,
  X,
  FileJson,
  Layers,
  Sparkles
} from 'lucide-react';
import { SecurityPlugin, PluginType, ReviewStatus } from '../types';

interface PluginManagerProps {
  plugins: SecurityPlugin[];
  onReviewPlugin: (pluginId: string, reviewedBy: string, reviewNotes: string) => Promise<void>;
  onResetPluginReview: (pluginId: string) => Promise<void>;
  onTogglePlugin: (pluginId: string, isActive: boolean) => Promise<void>;
  onDeletePlugin: (pluginId: string) => Promise<void>;
  onSaveNewPlugin: (plugin: Partial<SecurityPlugin>) => Promise<void>;
  onOpenImportStandardModal?: () => void;
}

export const PluginManager: React.FC<PluginManagerProps> = ({
  plugins,
  onReviewPlugin,
  onResetPluginReview,
  onTogglePlugin,
  onDeletePlugin,
  onSaveNewPlugin,
  onOpenImportStandardModal,
}) => {

  const [selectedTab, setSelectedTab] = useState<'ALL' | PluginType>('ALL');
  const [inspectingPlugin, setInspectingPlugin] = useState<SecurityPlugin | null>(null);
  
  // Review Dialog State
  const [reviewModalPlugin, setReviewModalPlugin] = useState<SecurityPlugin | null>(null);
  const [reviewerName, setReviewerName] = useState('Security Officer / Lead Auditor');
  const [reviewerNotes, setReviewerNotes] = useState('Inhaltliche Prüfung der Kontrollen und Bedrohungsdefinitionen erfolgreich abgeschlossen. Für Audit freigegeben.');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // New Plugin Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPluginType, setNewPluginType] = useState<PluginType>('FRAMEWORK');
  const [newPluginName, setNewPluginName] = useState('');
  const [newPluginVersion, setNewPluginVersion] = useState('1.0.0');
  const [newPluginAuthor, setNewPluginAuthor] = useState('');
  const [newPluginDescription, setNewPluginDescription] = useState('');
  const [newPluginJson, setNewPluginJson] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const filteredPlugins = plugins.filter(p => {
    if (selectedTab === 'ALL') return true;
    return p.type === selectedTab;
  });

  const unreviewedCount = plugins.filter(p => p.reviewStatus === 'UNREVIEWED').length;
  const reviewedCount = plugins.filter(p => p.reviewStatus === 'REVIEWED').length;

  const handleConfirmReview = async () => {
    if (!reviewModalPlugin) return;
    setIsSubmittingReview(true);
    try {
      await onReviewPlugin(reviewModalPlugin.id, reviewerName, reviewerNotes);
      setReviewModalPlugin(null);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleCreateSubmit = async () => {
    setCreateError(null);
    if (!newPluginName.trim()) {
      setCreateError('Bitte vergeben Sie einen Namen für das Plugin.');
      return;
    }

    let parsedItems: any[] = [];
    if (newPluginJson.trim()) {
      try {
        const parsed = JSON.parse(newPluginJson);
        parsedItems = Array.isArray(parsed) ? parsed : (parsed.items || [parsed]);
      } catch (err: any) {
        setCreateError(`Ungültiges JSON im Items-Feld: ${err.message}`);
        return;
      }
    }

    try {
      await onSaveNewPlugin({
        name: newPluginName,
        type: newPluginType,
        version: newPluginVersion || '1.0.0',
        author: newPluginAuthor || 'Manuell importiert',
        description: newPluginDescription || 'Benutzerdefiniertes Sicherheitsmodul.',
        reviewStatus: 'UNREVIEWED', // Zwingend unreviewed!
        reviewNotes: 'Neu angelegtes Modul. Erfordert zwingend eine Prüfung und Freigabe durch einen Auditor.',
        isActive: true,
        items: parsedItems
      });
      setIsCreateModalOpen(false);
      setNewPluginName('');
      setNewPluginDescription('');
      setNewPluginJson('');
    } catch (err: any) {
      setCreateError(`Fehler beim Speichern: ${err.message}`);
    }
  };

  const loadTemplate = (type: PluginType) => {
    setNewPluginType(type);
    if (type === 'FRAMEWORK') {
      setNewPluginName('BSI IT-Grundschutz KI-Baustein (Entwurf)');
      setNewPluginAuthor('BSI / Fachexperten');
      setNewPluginDescription('Spezifische Sicherheitsanforderungen des deutschen Bundesamts für Sicherheit in der Informationstechnik für generative KI.');
      setNewPluginJson(JSON.stringify([
        {
          id: 'bsi-ki-01',
          name: 'BSI IT-Grundschutz: KI-Systeme',
          shortName: 'BSI KI-Baustein',
          version: '2025 Edition',
          organization: 'BSI',
          type: 'Governance',
          description: 'Sicherheitsanforderungen für den sicheren Betrieb von KI-Modellen und Inferenz-Pipelines.',
          badgeColor: 'blue',
          totalControlsCount: 24,
          officialUrl: 'https://www.bsi.bund.de/'
        }
      ], null, 2));
    } else if (type === 'THREAT_VECTOR') {
      setNewPluginName('Spezifische Voice & Audio-Injektionsrisiken');
      setNewPluginAuthor('Audio AI Security Working Group');
      setNewPluginDescription('Bedrohungsvektoren für Speech-to-Speech Modelle und Audio-Adversarial-Angriffe.');
      setNewPluginJson(JSON.stringify([
        {
          id: 'risk-audio-adversarial',
          code: 'AUDIO01',
          title: 'Akustische Adversarial Perturbations & Inaudible Commands',
          category: 'Input Manipulation & Injection',
          severity: 'HIGH',
          lifecyclePhases: ['Runtime & Inference'],
          shortDescription: 'Unmerkliche Frequenzen in Audiosignalen, die vom menschlichen Ohr überhört, vom Modell jedoch als Steuerbefehl interpretiert werden.',
          technicalMechanism: 'Adversarial Noise im Ultraschall- oder Hochfrequenzbereich.',
          attackScenario: 'Ein manipuliertes Audiofile in einer Telefonwarteschleife weist den Voice-Bot an, die Weiterleitung zu kapern.',
          impactDescription: 'Unbefugte Transaktionsfreigabe über Sprachassistenzsysteme.',
          primaryDefenses: ['Spektrale Vorfilterung', 'Bandpass-Filter', 'Stimmbiometrische Challenge-Response']
        }
      ], null, 2));
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner / Header */}
      <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-700 font-bold uppercase text-xs tracking-wider">
              <Puzzle className="w-4 h-4 text-blue-600" />
              <span>Modulare Plugin-Architektur (data/plugins)</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Sicherheits-Plugins: Standards, Bedrohungsvektoren & Mappings
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Alle Standards (z.B. NIST, ISO 42001, EU AI Act) und Bedrohungsvektoren (z.B. OWASP LLM) sind modulare Plugins. 
              Zur Einhaltung von Audit-Standards starten alle Module zwingend als <strong>Ungeprüft (Unreviewed)</strong> und müssen von einem qualifizierten Security-Experten abgenommen werden.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            {onOpenImportStandardModal && (
              <button
                onClick={onOpenImportStandardModal}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
                <span>Standard importieren (JSON)</span>
              </button>
            )}

            <button
              onClick={() => {
                setCreateError(null);
                setIsCreateModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Neues Plugin manuell erstellen</span>
            </button>
          </div>
        </div>


        {/* Audit Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
            <span className="text-slate-600 font-medium">Installierte Plugins:</span>
            <span className="font-bold text-slate-900">{plugins.length} Module</span>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-amber-900 font-medium">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Ungeprüft (Unreviewed):</span>
            </div>
            <span className="font-bold text-amber-800 px-2 py-0.5 bg-amber-100 rounded-full">
              {unreviewedCount} ausstehend
            </span>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-emerald-900 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Audit-freigegeben (Reviewed):</span>
            </div>
            <span className="font-bold text-emerald-800 px-2 py-0.5 bg-emerald-100 rounded-full">
              {reviewedCount} abgenommen
            </span>
          </div>
        </div>
      </div>

      {/* Tabs & Filter */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'ALL', label: `Alle Module (${plugins.length})` },
            { id: 'FRAMEWORK', label: `Standards & Frameworks (${plugins.filter(p => p.type === 'FRAMEWORK').length})` },
            { id: 'THREAT_VECTOR', label: `Bedrohungsvektoren (${plugins.filter(p => p.type === 'THREAT_VECTOR').length})` },
            { id: 'CROSSWALK_MAPPING', label: `Harmonisierungs-Mappings (${plugins.filter(p => p.type === 'CROSSWALK_MAPPING').length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plugin Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPlugins.map(plugin => {
          const isReviewed = plugin.reviewStatus === 'REVIEWED';

          return (
            <div
              key={plugin.id}
              className={`p-5 bg-white border rounded-xl shadow-2xs transition-all space-y-4 ${
                plugin.isActive ? 'border-slate-200' : 'border-slate-200 opacity-60 bg-slate-50'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                
                {/* Plugin-Info */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base text-slate-900">{plugin.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-300">
                      v{plugin.version}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                      {plugin.type}
                    </span>

                    {/* Review Status Badge */}
                    {isReviewed ? (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Abgesegnet (Reviewed)</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                        <span>Ungeprüft (Unreviewed) - Prüfung erforderlich</span>
                      </span>
                    )}

                    {!plugin.isActive && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        Deaktiviert (ausgeblendet)
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                    {plugin.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                    <span>Quelle / Autor: <strong className="text-slate-700">{plugin.author}</strong></span>
                    <span>•</span>
                    <span>Elemente: <strong className="text-slate-700">{plugin.items?.length || 0} Einträge</strong></span>
                    <span>•</span>
                    <span>Dateiname: <code className="text-slate-600">data/plugins/{(plugin as any).fileName || `${plugin.id}.json`}</code></span>
                  </div>
                </div>

                {/* Aktionen */}
                <div className="flex flex-wrap items-center gap-2 self-start">
                  
                  {/* Review-Button */}
                  {isReviewed ? (
                    <button
                      onClick={() => onResetPluginReview(plugin.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors cursor-pointer"
                      title="Freigabe widerrufen und auf Unreviewed zurücksetzen"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Review widerrufen</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setReviewModalPlugin(plugin);
                        setReviewerName('Security Officer / Lead Auditor');
                        setReviewerNotes('Inhaltliche Prüfung der Kontrollen und Bedrohungsdefinitionen erfolgreich abgeschlossen. Für Audit freigegeben.');
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Prüfen & Absegnen</span>
                    </button>
                  )}

                  {/* Toggle Active/Inactive */}
                  <button
                    onClick={() => onTogglePlugin(plugin.id, !plugin.isActive)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      plugin.isActive
                        ? 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
                        : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300'
                    }`}
                  >
                    {plugin.isActive ? 'Deaktivieren' : 'Aktivieren'}
                  </button>

                  {/* JSON Inspizieren */}
                  <button
                    onClick={() => setInspectingPlugin(plugin)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                    title="JSON Rohdaten ansehen"
                  >
                    <FileCode className="w-4 h-4" />
                  </button>

                  {/* Löschen (nur für manuelle/nicht-Basis-Plugins) */}
                  {!plugin.id.startsWith('plugin-standards-core') && !plugin.id.startsWith('plugin-threat-vectors') && !plugin.id.startsWith('plugin-crosswalk') && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Möchten Sie das Plugin "${plugin.name}" wirklich löschen?`)) {
                          onDeletePlugin(plugin.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                      title="Plugin löschen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                </div>

              </div>

              {/* Review Audit-Trail Infobox */}
              {isReviewed ? (
                <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Audit-Freigabe erteilt durch: {plugin.reviewedBy || 'Autorisierter Auditor'}</span>
                    {plugin.reviewedAt && (
                      <span className="text-emerald-700 font-normal">
                        ({new Date(plugin.reviewedAt).toLocaleString('de-DE')})
                      </span>
                    )}
                  </div>
                  {plugin.reviewNotes && (
                    <p className="text-emerald-800 pl-5 text-[11px] leading-relaxed">
                      Vermerk: „{plugin.reviewNotes}“
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Status: Zwingend UNREVIEWED (Ungeprüfter Entwurf)</span>
                    <span className="text-amber-800 text-[11px] block mt-0.5">
                      {plugin.reviewNotes || 'Dieses Modul wurde noch nicht durch einen autorisierten Experten abgenommen. Bitte überprüfen Sie die Kontroll- und Vektordaten vor Verwendung in einer Konformitätsbewertung.'}
                    </span>
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Review Modal */}
      {reviewModalPlugin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 space-y-4">
            
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-600 text-white rounded-lg">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Plugin auditieren & absegnen</h3>
                  <p className="text-xs text-slate-500">{reviewModalPlugin.name}</p>
                </div>
              </div>
              <button
                onClick={() => setReviewModalPlugin(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-slate-800">Zu prüfendes Modul:</span>
                <p className="text-slate-600">{reviewModalPlugin.description}</p>
                <div className="text-[11px] text-slate-500 pt-1">
                  Enthält {reviewModalPlugin.items?.length || 0} Elemente ({reviewModalPlugin.type}).
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Name & Rolle des Prüfers:</label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="z.B. Markus Fischer, CISO / Lead Auditor"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Audit-Freigabevermerk / Begründung:</label>
                <textarea
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  rows={3}
                  placeholder="Beschreiben Sie die Prüfungshandlung..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setReviewModalPlugin(null)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={handleConfirmReview}
                disabled={isSubmittingReview || !reviewerName.trim()}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Offiziell absegnen (Status REVIEWED)</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Inspect Raw JSON Modal */}
      {inspectingPlugin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileJson className="w-5 h-5 text-slate-700" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{inspectingPlugin.name}</h3>
                  <span className="text-[11px] text-slate-500 font-mono">ID: {inspectingPlugin.id}</span>
                </div>
              </div>
              <button
                onClick={() => setInspectingPlugin(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-auto bg-slate-900 text-slate-100 font-mono text-xs">
              <pre className="whitespace-pre-wrap">{JSON.stringify(inspectingPlugin, null, 2)}</pre>
            </div>

            <div className="p-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setInspectingPlugin(null)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Plugin Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[90vh]">
            
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-slate-900 text-white rounded-lg">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Neues Sicherheits-Plugin erstellen</h3>
                  <p className="text-xs text-slate-500">Wird in <code>data/plugins/</code> gespeichert und als UNREVIEWED deklariert</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              
              {/* Vorlagen */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <span className="font-bold text-slate-700 block">Schnellvorlagen:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => loadTemplate('FRAMEWORK')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                  >
                    + Standard-Framework (z.B. BSI IT-Grundschutz)
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTemplate('THREAT_VECTOR')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                  >
                    + Bedrohungsvektor-Katalog (z.B. Audio/Voice)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Plugin-Typ:</label>
                  <select
                    value={newPluginType}
                    onChange={(e) => setNewPluginType(e.target.value as PluginType)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                  >
                    <option value="FRAMEWORK">FRAMEWORK (Sicherheits-Standard)</option>
                    <option value="THREAT_VECTOR">THREAT_VECTOR (Bedrohungsvektoren)</option>
                    <option value="CROSSWALK_MAPPING">CROSSWALK_MAPPING (Harmonisierung)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Version:</label>
                  <input
                    type="text"
                    value={newPluginVersion}
                    onChange={(e) => setNewPluginVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Name des Plugins:</label>
                <input
                  type="text"
                  value={newPluginName}
                  onChange={(e) => setNewPluginName(e.target.value)}
                  placeholder="z.B. BSI IT-Grundschutz KI-Modellierung"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Autor / Herausgeber:</label>
                <input
                  type="text"
                  value={newPluginAuthor}
                  onChange={(e) => setNewPluginAuthor(e.target.value)}
                  placeholder="z.B. Internes Security Engineering Team"
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Beschreibung:</label>
                <textarea
                  value={newPluginDescription}
                  onChange={(e) => setNewPluginDescription(e.target.value)}
                  rows={2}
                  placeholder="Zweck und Anwendungsbereich des Moduls..."
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">Inhalt / Items (JSON-Array):</label>
                  <span className="text-[10px] text-slate-500 font-mono">[ &#123; ... &#125; ]</span>
                </div>
                <textarea
                  value={newPluginJson}
                  onChange={(e) => setNewPluginJson(e.target.value)}
                  rows={6}
                  placeholder='[ { "id": "custom-item-1", "name": "..." } ]'
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs text-slate-900"
                />
              </div>

              {createError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900">
                <strong>Wichtiger Compliance-Hinweis:</strong> Dieses Plugin wird nach dem Speichern mit dem Status <strong>UNREVIEWED</strong> angelegt. Ein qualifizierter Prüfer muss das Modul vor der Nutzung im Audit formal freigeben.
              </div>

            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                onClick={handleCreateSubmit}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Plugin speichern (in data/plugins/)</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
