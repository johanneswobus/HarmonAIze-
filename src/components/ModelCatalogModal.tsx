import React, { useState, useMemo } from 'react';
import { 
  X, 
  Cpu, 
  ShieldCheck, 
  ShieldAlert, 
  Globe, 
  Server, 
  Layers, 
  Plus, 
  Trash2, 
  Search, 
  Download, 
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Zap,
  Tag,
  Building,
  Database
} from 'lucide-react';
import { AiModelAsset, ModelProvider, HostingRegion, AIProjectManifest } from '../types';
import { INITIAL_MODEL_ASSETS } from '../data/modelCatalogData';

interface ModelCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AIProjectManifest | null;
}

export const ModelCatalogModal: React.FC<ModelCatalogModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [models, setModels] = useState<AiModelAsset[]>(() => {
    try {
      const saved = localStorage.getItem('harmonize_model_catalog_v1');
      return saved ? JSON.parse(saved) : INITIAL_MODEL_ASSETS;
    } catch {
      return INITIAL_MODEL_ASSETS;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterProvider, setFilterProvider] = useState<string>('ALL');
  const [filterInUse, setFilterInUse] = useState<string>('ALL');
  const [selectedModel, setSelectedModel] = useState<AiModelAsset | null>(models[0] || null);
  const [isAddingModel, setIsAddingModel] = useState(false);

  // New model state
  const [newModelName, setNewModelName] = useState('');
  const [newProvider, setNewProvider] = useState<ModelProvider>('GOOGLE');
  const [newVersion, setNewVersion] = useState('');
  const [newParameterCount, setNewParameterCount] = useState('');
  const [newHostingRegion, setNewHostingRegion] = useState<HostingRegion>('EU_GERMANY');
  const [newContextWindow, setNewContextWindow] = useState(128000);

  const filteredModels = useMemo(() => {
    return models.filter(m => {
      if (filterProvider !== 'ALL' && m.provider !== filterProvider) return false;
      if (filterInUse === 'IN_USE' && !m.isCurrentlyInUse) return false;
      if (filterInUse === 'INACTIVE' && m.isCurrentlyInUse) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.provider.toLowerCase().includes(q) ||
          m.parameterCount.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [models, filterProvider, filterInUse, searchQuery]);

  if (!isOpen) return null;

  const handleSaveModels = (newModels: AiModelAsset[]) => {
    setModels(newModels);
    try {
      localStorage.setItem('harmonize_model_catalog_v1', JSON.stringify(newModels));
    } catch (e) {
      console.warn('Fehler beim Speichern des Modellkatalogs:', e);
    }
  };

  const handleToggleInUse = (id: string) => {
    const updated = models.map(m => m.id === id ? { ...m, isCurrentlyInUse: !m.isCurrentlyInUse } : m);
    handleSaveModels(updated);
    if (selectedModel?.id === id) {
      setSelectedModel({ ...selectedModel, isCurrentlyInUse: !selectedModel.isCurrentlyInUse });
    }
  };

  const handleDeleteModel = (id: string) => {
    const updated = models.filter(m => m.id !== id);
    handleSaveModels(updated);
    if (selectedModel?.id === id) {
      setSelectedModel(updated[0] || null);
    }
  };

  const handleAddModel = () => {
    if (!newModelName.trim()) return;
    const item: AiModelAsset = {
      id: `model_${Date.now()}`,
      name: newModelName,
      provider: newProvider,
      version: newVersion || '1.0',
      architecture: 'TRANSFORMER_AUTOREGRESSIVE',
      parameterCount: newParameterCount || 'Custom Dense',
      contextWindow: Number(newContextWindow) || 128000,
      hostingRegion: newHostingRegion,
      dataResidencyEuCompliant: newHostingRegion.startsWith('EU_') || newHostingRegion === 'ON_PREMISE_ISOLATED',
      trainingDataCutoff: '2026-01',
      gpaiSystemicRiskClassification: 'STANDARD_GPAI',
      licenseType: newProvider === 'SELF_HOSTED_OPEN_WEIGHTS' ? 'APACHE_2_0' : 'COMMERCIAL_API',
      knownVulnerabilities: ['Reguläre Risikobewertung vor Inbetriebnahme erforderlich'],
      vendorRiskScore: newHostingRegion.startsWith('EU_') ? 92 : 85,
      isCurrentlyInUse: true,
      associatedProjects: currentProject ? [currentProject.id] : []
    };

    const updated = [item, ...models];
    handleSaveModels(updated);
    setSelectedModel(item);
    setIsAddingModel(false);
    setNewModelName('');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(models, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KI_Modell_Inventar_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">KI-Modell-Katalog & Asset-Inventar</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  EU AI Act Art. 51-53 GPAI & AIBOM
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Zentrales Modell-Register für Foundation Models, Weights, Hosting-Standorte, Vendor-Risiko und GPAI-Klassifikationen.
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

        {/* Toolbar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Modell suchen..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-400 w-44"
              />
            </div>

            <select
              value={filterProvider}
              onChange={e => setFilterProvider(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            >
              <option value="ALL">Alle Provider</option>
              <option value="GOOGLE">Google</option>
              <option value="ANTHROPIC">Anthropic</option>
              <option value="OPENAI">OpenAI</option>
              <option value="META">Meta</option>
              <option value="MISTRAL">Mistral</option>
              <option value="COHERE">Cohere</option>
              <option value="SELF_HOSTED_OPEN_WEIGHTS">Self-Hosted / Open Weights</option>
            </select>

            <select
              value={filterInUse}
              onChange={e => setFilterInUse(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            >
              <option value="ALL">Alle Status</option>
              <option value="IN_USE">Aktiv in Produktion</option>
              <option value="INACTIVE">Inaktiv / Evaluierung</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddingModel(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Modell erfassen</span>
            </button>

            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Inventar (.json)</span>
            </button>
          </div>
        </div>

        {/* Add Model Form */}
        {isAddingModel && (
          <div className="p-4 bg-blue-50/80 border-b border-blue-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-blue-950 block">Modellname:</label>
              <input
                type="text"
                value={newModelName}
                onChange={e => setNewModelName(e.target.value)}
                placeholder="z.B. Gemini 2.5 Pro"
                className="w-full px-3 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-blue-950 block">Provider:</label>
              <select
                value={newProvider}
                onChange={e => setNewProvider(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-bold"
              >
                <option value="GOOGLE">Google</option>
                <option value="ANTHROPIC">Anthropic</option>
                <option value="OPENAI">OpenAI</option>
                <option value="META">Meta</option>
                <option value="MISTRAL">Mistral</option>
                <option value="COHERE">Cohere</option>
                <option value="SELF_HOSTED_OPEN_WEIGHTS">Self-Hosted</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-blue-950 block">Hosting-Region:</label>
              <select
                value={newHostingRegion}
                onChange={e => setNewHostingRegion(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-bold"
              >
                <option value="EU_GERMANY">EU (Frankfurt, DE)</option>
                <option value="EU_IRELAND">EU (Dublin, IE)</option>
                <option value="EU_FRANCE">EU (Paris, FR)</option>
                <option value="ON_PREMISE_ISOLATED">On-Premise (Air-Gapped)</option>
                <option value="US_EAST">USA (East)</option>
                <option value="US_WEST">USA (West)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-blue-950 block">Parameter / Version:</label>
              <input
                type="text"
                value={newParameterCount}
                onChange={e => setNewParameterCount(e.target.value)}
                placeholder="z.B. 70B MoE"
                className="w-full px-3 py-1.5 bg-white border border-blue-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                onClick={handleAddModel}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Speichern
              </button>
              <button
                onClick={() => setIsAddingModel(false)}
                className="px-3 py-1.5 bg-white text-slate-600 font-bold text-xs rounded-xl border border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Abbrechen
              </button>
            </div>
          </div>
        )}

        {/* Content: 2-Column Split View */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
          
          {/* Left Column: Model List */}
          <div className="lg:col-span-5 p-4 space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-[66vh]">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
              <span>Modelle im Inventar ({filteredModels.length})</span>
              <span className="text-[10px] text-emerald-600">
                {models.filter(m => m.isCurrentlyInUse).length} Aktiv
              </span>
            </div>

            {filteredModels.map(m => {
              const isSelected = selectedModel?.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedModel(m)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 shadow-xs ring-1 ring-blue-400'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-xs text-slate-900">{m.name}</span>
                        {m.isCurrentlyInUse && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500" title="Aktiv in Produktion" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium block">
                        {m.provider} • {m.parameterCount}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        m.vendorRiskScore >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        Score: {m.vendorRiskScore}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 text-slate-500">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-blue-500" />
                      <span>{m.hostingRegion}</span>
                    </span>
                    <span className="font-mono">{m.contextWindow.toLocaleString()} Tokens</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Model Details & Compliance Card */}
          <div className="lg:col-span-7 p-6 overflow-y-auto max-h-[60vh] lg:max-h-[66vh] bg-white">
            {selectedModel ? (
              <div className="space-y-6">
                
                {/* Detail Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">{selectedModel.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        selectedModel.isCurrentlyInUse 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-slate-100 text-slate-600 border border-slate-300'
                      }`}>
                        {selectedModel.isCurrentlyInUse ? 'Aktiv in Betrieb' : 'Standby / Evaluierung'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Version {selectedModel.version} • Train-Cutoff: {selectedModel.trainingDataCutoff}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleInUse(selectedModel.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        selectedModel.isCurrentlyInUse
                          ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      {selectedModel.isCurrentlyInUse ? 'Deaktivieren' : 'Als Aktiv markieren'}
                    </button>
                    <button
                      onClick={() => handleDeleteModel(selectedModel.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Modell aus Katalog entfernen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Hosting & Residenz</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block">
                      {selectedModel.hostingRegion}
                    </span>
                    <span className={`text-[10px] font-bold mt-0.5 inline-block ${
                      selectedModel.dataResidencyEuCompliant ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {selectedModel.dataResidencyEuCompliant ? '✓ DSGVO Konform' : '⚠ US Data Center'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Kontextfenster</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block font-mono">
                      {selectedModel.contextWindow.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500">Tokens</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">GPAI Klassifikation</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block">
                      {selectedModel.gpaiSystemicRiskClassification === 'SYSTEMIC_HIGH' ? 'Art. 51 Systemisch' : 'Standard GPAI'}
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold">EU AI Act</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Lizenztyp</span>
                    <span className="text-xs font-extrabold text-slate-800 mt-1 block">
                      {selectedModel.licenseType}
                    </span>
                    <span className="text-[10px] text-slate-500">Kommerziell nutzbar</span>
                  </div>
                </div>

                {/* Vendor Risk & Security Evaluation */}
                <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="font-extrabold text-xs tracking-tight">Vendor & Cybersicherheits-Scoring</span>
                    </div>
                    <span className="text-xs font-black text-emerald-400">
                      {selectedModel.vendorRiskScore} / 100 Punkte
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{ width: `${selectedModel.vendorRiskScore}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Evaluierung basiert auf Drittstaaten-Datentransfer (Schrems II), Model Cards Transparenz und dokumentierten Adversarial Red-Teaming Reports.
                  </p>
                </div>

                {/* Known Vulnerabilities & Jailbreak Guardrails */}
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-slate-900 block">
                    Dokumentierte Schwachstellen & Guardrail-Anforderungen:
                  </span>
                  <div className="space-y-1.5">
                    {selectedModel.knownVulnerabilities.map((v, i) => (
                      <div key={i} className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">
                Wählen Sie ein Modell aus der linken Liste aus.
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {models.length} Modelle im Asset-Inventar hinterlegt • AIBOM Export kompatibel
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
