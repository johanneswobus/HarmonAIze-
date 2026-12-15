import React, { useState, useMemo } from 'react';
import { 
  X, 
  Check, 
  HelpCircle, 
  FileText, 
  Upload, 
  Download, 
  Cpu, 
  Shield, 
  AlertTriangle, 
  Layers, 
  Info,
  Sparkles,
  Zap,
  Eye
} from 'lucide-react';
import { AIProjectManifest, SystemCategory } from '../types';
import { SAMPLE_PROJECTS } from '../data/sampleProjects';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (manifest: AIProjectManifest) => void;
  initialData?: AIProjectManifest | null;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [activeTab, setActiveTab] = useState<'WIZARD' | 'JSON_IMPORT'>('WIZARD');
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Formular-State
  const [name, setName] = useState(initialData?.name || '');
  const [version, setVersion] = useState(initialData?.version || '1.0.0');
  const [tagline, setTagline] = useState(initialData?.tagline || '');
  const [category, setCategory] = useState<SystemCategory>(initialData?.category || 'GENERATIVE_LLM_RAG');
  const [intendedPurpose, setIntendedPurpose] = useState(initialData?.intendedPurpose || '');
  const [operationalDomain, setOperationalDomain] = useState(initialData?.operationalDomain || '');
  const [deploymentModel, setDeploymentModel] = useState<'ON_PREMISE' | 'EDGE_DEVICE' | 'CLOUD_SAAS' | 'HYBRID' | 'HYBRID_CONTAINER'>(
    initialData?.deploymentModel || 'CLOUD_SAAS'
  );

  // Technische Specs
  const [modelArchitecture, setModelArchitecture] = useState(initialData?.technicalSpecs.modelArchitecture || '');
  const [inputModalityText, setInputModalityText] = useState(
    initialData?.technicalSpecs.inputModality?.join(', ') || 'Text-Prompts, Dokumente'
  );
  const [outputType, setOutputType] = useState(initialData?.technicalSpecs.outputType || '');
  const [isBiometricProcessing, setIsBiometricProcessing] = useState(
    initialData?.technicalSpecs.isBiometricProcessing || false
  );
  const [hasRemoteIdentification, setHasRemoteIdentification] = useState(
    initialData?.technicalSpecs.hasRemoteIdentification || false
  );
  const [processesSensitiveData, setProcessesSensitiveData] = useState(
    initialData?.technicalSpecs.processesSensitiveData || false
  );
  const [syntheticMediaInvolved, setSyntheticMediaInvolved] = useState(
    initialData?.technicalSpecs.syntheticMediaInvolved || false
  );

  // Deklarierte Schutzmaßnahmen
  const [hasHumanInTheLoop, setHasHumanInTheLoop] = useState(
    initialData?.declaredControls.hasHumanInTheLoop ?? true
  );
  const [humanOversightMechanism, setHumanOversightMechanism] = useState(
    initialData?.declaredControls.humanOversightMechanism || ''
  );
  const [hasContinuousLogging, setHasContinuousLogging] = useState(
    initialData?.declaredControls.hasContinuousLogging ?? true
  );
  const [loggingRetentionDays, setLoggingRetentionDays] = useState(
    initialData?.declaredControls.loggingRetentionDays ?? 180
  );
  const [hasAdversarialDefense, setHasAdversarialDefense] = useState(
    initialData?.declaredControls.hasAdversarialDefense ?? false
  );
  const [adversarialTechniques, setAdversarialTechniques] = useState(
    initialData?.declaredControls.adversarialTechniques || ''
  );
  const [hasBiasTesting, setHasBiasTesting] = useState(
    initialData?.declaredControls.hasBiasTesting ?? false
  );
  const [biasMetricsReported, setBiasMetricsReported] = useState(
    initialData?.declaredControls.biasMetricsReported || ''
  );
  const [hasC2PASupport, setHasC2PASupport] = useState(
    initialData?.declaredControls.hasC2PASupport ?? false
  );
  const [hasEmergencyStop, setHasEmergencyStop] = useState(
    initialData?.declaredControls.hasEmergencyStop ?? true
  );
  const [hasDlpPiiScrubbing, setHasDlpPiiScrubbing] = useState(
    initialData?.declaredControls.hasDlpPiiScrubbing ?? true
  );

  // Grenzen & Risiken
  const [knownLimitationsText, setKnownLimitationsText] = useState(
    initialData?.knownLimitations?.join('\n') || ''
  );
  const [falsePositiveImpact, setFalsePositiveImpact] = useState(
    initialData?.falsePositiveImpact || ''
  );

  // JSON Import State
  const [rawJson, setRawJson] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Live Audit-Feld-Inspector & Vollständigkeitsanalyse für JSON
  const jsonAnalysis = useMemo(() => {
    if (!rawJson.trim()) {
      return null;
    }
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object') return null;

      const tech = parsed.technicalSpecs || {};
      const ctrl = parsed.declaredControls || {};

      // 1. Basis-Identität
      const identityFields = [
        { field: 'name', label: 'System-Name', present: Boolean(parsed.name), auditStandard: 'EU AI Act Art. 6 / AIBOM' },
        { field: 'category', label: 'Kategorie (SystemCategory)', present: Boolean(parsed.category), auditStandard: 'Risiko-Klassifikation' },
        { field: 'intendedPurpose', label: 'Verwendungszweck (Intended Purpose)', present: Boolean(parsed.intendedPurpose), auditStandard: 'EU AI Act Art. 13' },
        { field: 'deploymentModel', label: 'Deployment-Modell', present: Boolean(parsed.deploymentModel), auditStandard: 'ISO 42001 A.6' },
      ];

      // 2. Technische Spezifikationen & 2026 Sensorik
      const technicalFields = [
        { field: 'technicalSpecs.modelArchitecture', label: 'Modellarchitektur', present: Boolean(tech.modelArchitecture), auditStandard: 'AIBOM / Anhang IV' },
        { field: 'technicalSpecs.isBiometricProcessing', label: 'Biometrische Verarbeitung', present: tech.isBiometricProcessing !== undefined, auditStandard: 'EU AI Act Art. 6 / Anhang III' },
        { field: 'technicalSpecs.processesSensitiveData', label: 'Sensible Daten (Art. 9 DSGVO)', present: tech.processesSensitiveData !== undefined, auditStandard: 'DSGVO / DSGAI § 2' },
        { field: 'technicalSpecs.usesMcpServers', label: 'MCP-Server & Tool-Protokoll', present: tech.usesMcpServers !== undefined, isAgentic2026: true, auditStandard: 'Agentic AI ASI-05' },
        { field: 'technicalSpecs.usesVectorDatabase', label: 'Vektordatenbank / RAG', present: (tech.usesVectorDatabase !== undefined || tech.usesRagVectorDb !== undefined), isDsgai2026: true, auditStandard: 'DSGAI § 4' },
        { field: 'technicalSpecs.sensorsUsed', label: 'Hardware- & Kamerasensoren', present: Array.isArray(tech.sensorsUsed), auditStandard: 'ISO/IEC 30107-3' },
      ];

      // 3. Sicherheits- & Guardrail-Kontrollen
      const controlFields = [
        { field: 'declaredControls.hasHumanInTheLoop', label: 'Human-in-the-Loop', present: ctrl.hasHumanInTheLoop !== undefined, auditStandard: 'EU AI Act Art. 14' },
        { field: 'declaredControls.hasContinuousLogging', label: 'WORM-Audit-Logging', present: ctrl.hasContinuousLogging !== undefined, auditStandard: 'EU AI Act Art. 12' },
        { field: 'declaredControls.hasEmergencyStop', label: 'Emergency Killswitch', present: ctrl.hasEmergencyStop !== undefined, auditStandard: 'EU AI Act Art. 14 Abs. 4' },
        { field: 'declaredControls.hasDlpPiiScrubbing', label: 'DLP & PII-Maskierung', present: ctrl.hasDlpPiiScrubbing !== undefined, isDsgai2026: true, auditStandard: 'DSGVO Art. 32 / DSGAI' },
        { field: 'declaredControls.hasSandboxedTools', label: 'MicroVM / Tool-Sandbox', present: ctrl.hasSandboxedTools !== undefined, isAgentic2026: true, auditStandard: 'Agentic AI ASI-04' },
        { field: 'declaredControls.hasMultiAgentZeroTrust', label: 'Multi-Agent Zero-Trust', present: ctrl.hasMultiAgentZeroTrust !== undefined, isAgentic2026: true, auditStandard: 'Agentic AI ASI-02' },
        { field: 'declaredControls.hasVectorAclAndTenantIsolation', label: 'Vektor-ACL & Mandantentrennung', present: ctrl.hasVectorAclAndTenantIsolation !== undefined, isDsgai2026: true, auditStandard: 'DSGAI § 4 / RAG ACL' },
        { field: 'declaredControls.hasEmbeddingInversionDefense', label: 'Embedding-Inversionsschutz', present: ctrl.hasEmbeddingInversionDefense !== undefined, isDsgai2026: true, auditStandard: 'DSGAI § 3' },
        { field: 'declaredControls.hasMachineUnlearningPolicy', label: 'Machine Unlearning (Art. 17)', present: ctrl.hasMachineUnlearningPolicy !== undefined, isDsgai2026: true, auditStandard: 'DSGAI § 5' },
      ];

      const allFields = [...identityFields, ...technicalFields, ...controlFields];
      const presentCount = allFields.filter(f => f.present).length;
      const totalCount = allFields.length;
      const readinessPercent = Math.round((presentCount / totalCount) * 100);

      const missingAgentic = technicalFields.concat(controlFields).filter(f => (f as any).isAgentic2026 && !f.present);
      const missingDsgai = technicalFields.concat(controlFields).filter(f => (f as any).isDsgai2026 && !f.present);

      return {
        isValidJson: true,
        readinessPercent,
        presentCount,
        totalCount,
        identityFields,
        technicalFields,
        controlFields,
        missingAgentic,
        missingDsgai,
        parsed
      };
    } catch {
      return {
        isValidJson: false,
        readinessPercent: 0,
        presentCount: 0,
        totalCount: 19,
        identityFields: [],
        technicalFields: [],
        controlFields: [],
        missingAgentic: [],
        missingDsgai: [],
        parsed: null
      };
    }
  }, [rawJson]);

  // Automatische Anreicherung fehlender 2026 Felder
  const handleAutoEnrichMissing2026Fields = () => {
    try {
      const parsed = JSON.parse(rawJson);
      const enriched = {
        ...parsed,
        technicalSpecs: {
          ...parsed.technicalSpecs,
          usesMcpServers: parsed.technicalSpecs?.usesMcpServers ?? false,
          usesVectorDatabase: parsed.technicalSpecs?.usesVectorDatabase ?? true,
          usesAutonomousTools: parsed.technicalSpecs?.usesAutonomousTools ?? false,
          isMultiAgentSystem: parsed.technicalSpecs?.isMultiAgentSystem ?? false,
          sensorsUsed: parsed.technicalSpecs?.sensorsUsed || ["Optische Kamera (RGB)"]
        },
        declaredControls: {
          ...parsed.declaredControls,
          hasSandboxedTools: parsed.declaredControls?.hasSandboxedTools ?? true,
          hasMultiAgentZeroTrust: parsed.declaredControls?.hasMultiAgentZeroTrust ?? true,
          hasImmutableRootGoal: parsed.declaredControls?.hasImmutableRootGoal ?? true,
          hasVectorAclAndTenantIsolation: parsed.declaredControls?.hasVectorAclAndTenantIsolation ?? true,
          hasEmbeddingInversionDefense: parsed.declaredControls?.hasEmbeddingInversionDefense ?? true,
          hasMachineUnlearningPolicy: parsed.declaredControls?.hasMachineUnlearningPolicy ?? true,
          hasEgressFilter: parsed.declaredControls?.hasEgressFilter ?? true
        }
      };
      setRawJson(JSON.stringify(enriched, null, 2));
      setJsonError(null);
    } catch {
      alert('Bitte geben Sie zuerst ein gültiges JSON-Grundgerüst ein.');
    }
  };

  const applyProjectData = React.useCallback((p: AIProjectManifest) => {
    setName(p.name);
    setVersion(p.version);
    setTagline(p.tagline);
    setCategory(p.category);
    setIntendedPurpose(p.intendedPurpose);
    setOperationalDomain(p.operationalDomain);
    setDeploymentModel(p.deploymentModel);
    setModelArchitecture(p.technicalSpecs?.modelArchitecture || '');
    setInputModalityText(p.technicalSpecs?.inputModality?.join(', ') || '');
    setOutputType(p.technicalSpecs?.outputType || '');
    setIsBiometricProcessing(p.technicalSpecs?.isBiometricProcessing ?? false);
    setHasRemoteIdentification(p.technicalSpecs?.hasRemoteIdentification ?? false);
    setProcessesSensitiveData(p.technicalSpecs?.processesSensitiveData ?? false);
    setSyntheticMediaInvolved(p.technicalSpecs?.syntheticMediaInvolved ?? false);
    setHasHumanInTheLoop(p.declaredControls?.hasHumanInTheLoop ?? false);
    setHumanOversightMechanism(p.declaredControls?.humanOversightMechanism || '');
    setHasContinuousLogging(p.declaredControls?.hasContinuousLogging ?? false);
    setLoggingRetentionDays(p.declaredControls?.loggingRetentionDays || 0);
    setHasAdversarialDefense(p.declaredControls?.hasAdversarialDefense ?? false);
    setAdversarialTechniques(p.declaredControls?.adversarialTechniques || '');
    setHasBiasTesting(p.declaredControls?.hasBiasTesting ?? false);
    setBiasMetricsReported(p.declaredControls?.biasMetricsReported || '');
    setHasC2PASupport(p.declaredControls?.hasC2PASupport ?? false);
    setHasEmergencyStop(p.declaredControls?.hasEmergencyStop ?? false);
    setHasDlpPiiScrubbing(p.declaredControls?.hasDlpPiiScrubbing ?? false);
    setKnownLimitationsText(p.knownLimitations?.join('\n') || '');
    setFalsePositiveImpact(p.falsePositiveImpact || '');
  }, []);

  // Schablone als Vorlage laden
  const handleLoadTemplate = React.useCallback((templateKey: 'LIPPENLESER' | 'DEEPFAKE' | 'RAG_BOT' | 'BLANK') => {
    if (templateKey === 'LIPPENLESER') {
      const p = SAMPLE_PROJECTS[0];
      applyProjectData(p);
    } else if (templateKey === 'DEEPFAKE') {
      const p = SAMPLE_PROJECTS[1];
      applyProjectData(p);
    } else if (templateKey === 'RAG_BOT') {
      applyProjectData({
        schemaVersion: '1.0.0-aibom-eu-annex4',
        id: `proj-rag-${Date.now()}`,
        name: 'Enterprise Kundenservice Copilot',
        version: '1.0.0',
        tagline: 'RAG-gestützter Support-Assistent für interne Wissensdatenbanken',
        category: 'GENERATIVE_LLM_RAG',
        intendedPurpose: 'Beantwortung von Kundenanfragen anhand autorisierter Unternehmens-PDFs und Richtlinien.',
        operationalDomain: 'Kundenservice & First-Level-Support',
        deploymentModel: 'CLOUD_SAAS',
        technicalSpecs: {
          modelArchitecture: 'Llama-3 70B Quantized mit Vector Search (Milvus)',
          inputModality: ['Text-Prompts', 'PDF-Handbücher'],
          outputType: 'Generierte Textantworten mit Quellenangabe',
          isBiometricProcessing: false,
          hasRemoteIdentification: false,
          processesSensitiveData: false,
          syntheticMediaInvolved: false
        },
        declaredControls: {
          hasHumanInTheLoop: true,
          humanOversightMechanism: 'Support-Mitarbeiter gibt generierte E-Mail-Antwort vor Versand frei',
          hasContinuousLogging: true,
          loggingRetentionDays: 180,
          hasAdversarialDefense: true,
          adversarialTechniques: 'System-Prompt-Guardrails und Regex-Filter gegen Prompt Injection',
          hasBiasTesting: true,
          biasMetricsReported: 'Evaluierung auf Tonalität und Neutralität in 100 Testfällen',
          hasC2PASupport: false,
          hasEmergencyStop: true,
          hasDlpPiiScrubbing: true
        },
        knownLimitations: ['Kann keine Sachverhalte außerhalb der hinterlegten Dokumente beantworten'],
        falsePositiveImpact: 'Falsche Auskunft über Rückgabebedingungen; wird durch menschliche Freigabe abgefangen'
      });
    } else {
      // Leere Schablone
      setName('');
      setVersion('1.0.0');
      setTagline('');
      setCategory('GENERATIVE_LLM_RAG');
      setIntendedPurpose('');
      setOperationalDomain('');
      setModelArchitecture('');
      setInputModalityText('');
      setOutputType('');
      setIsBiometricProcessing(false);
      setHasRemoteIdentification(false);
      setProcessesSensitiveData(false);
      setSyntheticMediaInvolved(false);
      setHasHumanInTheLoop(false);
      setHumanOversightMechanism('');
      setHasContinuousLogging(false);
      setLoggingRetentionDays(0);
      setHasAdversarialDefense(false);
      setAdversarialTechniques('');
      setHasBiasTesting(false);
      setBiasMetricsReported('');
      setHasC2PASupport(false);
      setHasEmergencyStop(false);
      setHasDlpPiiScrubbing(false);
      setKnownLimitationsText('');
      setFalsePositiveImpact('');
    }
  }, [applyProjectData]);

  // Sync state with initialData whenever modal opens
  React.useEffect(() => {
    if (isOpen) {
      if (initialData) {
        applyProjectData(initialData);
      } else {
        handleLoadTemplate('BLANK');
      }
      setCurrentStep(1);
    }
  }, [isOpen, initialData, applyProjectData, handleLoadTemplate]);

  if (!isOpen) return null;

  // Erzeuge valides Manifest aus den Formulardaten
  const buildManifestFromForm = (): AIProjectManifest => {
    const projId = initialData?.id || `proj-${name.toLowerCase().replace(/[^a-z0-9]/g, '-') || Date.now()}`;
    return {
      schemaVersion: '1.0.0-aibom-eu-annex4',
      id: projId,
      name: name.trim() || 'Unbenanntes KI-System',
      version: version.trim() || '1.0.0',
      tagline: tagline.trim() || 'System ohne Kurzbeschreibung',
      category,
      intendedPurpose: intendedPurpose.trim() || 'Kein spezifischer Zweck deklariert.',
      operationalDomain: operationalDomain.trim() || 'Allgemeine Anwendung',
      deploymentModel,
      technicalSpecs: {
        modelArchitecture: modelArchitecture.trim() || 'Standardarchitektur',
        inputModality: inputModalityText.split(',').map(s => s.trim()).filter(Boolean),
        outputType: outputType.trim() || 'Generierte Ausgabe',
        isBiometricProcessing,
        hasRemoteIdentification,
        processesSensitiveData,
        syntheticMediaInvolved
      },
      declaredControls: {
        hasHumanInTheLoop,
        humanOversightMechanism: humanOversightMechanism.trim() || undefined,
        hasContinuousLogging,
        loggingRetentionDays: Number(loggingRetentionDays) || 0,
        hasAdversarialDefense,
        adversarialTechniques: adversarialTechniques.trim() || undefined,
        hasBiasTesting,
        biasMetricsReported: biasMetricsReported.trim() || undefined,
        hasC2PASupport,
        hasEmergencyStop,
        hasDlpPiiScrubbing
      },
      knownLimitations: knownLimitationsText.split('\n').map(s => s.trim()).filter(Boolean),
      falsePositiveImpact: falsePositiveImpact.trim() || 'Keine Auswirkung deklariert.'
    };
  };

  const handleSaveWizard = () => {
    if (!name.trim()) {
      alert('Bitte geben Sie dem Projekt mindestens einen Namen.');
      setCurrentStep(1);
      return;
    }
    const manifest = buildManifestFromForm();
    onSave(manifest);
    onClose();
  };

  const handleDownloadTemplateJson = () => {
    const manifest = buildManifestFromForm();
    const dataStr = JSON.stringify(manifest, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KI_Projekt_Schablone_${manifest.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveRawJson = () => {
    try {
      setJsonError(null);
      const parsed = JSON.parse(rawJson);
      if (!parsed.name || !parsed.technicalSpecs) {
        setJsonError('Das JSON muss mindestens die Felder "name" und "technicalSpecs" enthalten.');
        return;
      }
      if (!parsed.id) {
        parsed.id = `proj-${Date.now()}`;
      }
      if (!parsed.schemaVersion) {
        parsed.schemaVersion = '1.0.0-aibom-eu-annex4';
      }
      onSave(parsed);
      onClose();
    } catch (err: any) {
      setJsonError(`Ungültiges JSON-Format: ${err.message}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        setRawJson(content);
        setActiveTab('JSON_IMPORT');
      } catch (err) {
        alert('Konnte Datei nicht lesen.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full flex flex-col max-h-[92vh] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                KI-Projekt erfassen & beschreiben (Industriestandard-Schablone)
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Geführte Eingabemaske nach <strong>EU AI Act (Anhang IV)</strong>, <strong>ISO/IEC 42001</strong> & <strong>AIBOM (CycloneDX)</strong>. 
              Verständlich für Entwickler, Laien und Datenschutzbeauftragte.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab-Leiste: Assistent vs. JSON-Import & Schablonen-Auswahl */}
        <div className="px-6 py-2.5 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('WIZARD')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === 'WIZARD'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Geführte Schablone (Schritt-für-Schritt)
            </button>
            <button
              onClick={() => setActiveTab('JSON_IMPORT')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === 'JSON_IMPORT'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              JSON einkippen / Datei-Upload
            </button>
          </div>

          {/* Vorlagen-Schnell-Lader */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 mr-1">Beispiel laden:</span>
            <button
              onClick={() => handleLoadTemplate('LIPPENLESER')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              title="Lippenleser-Projektvorlage laden"
            >
              Lippenleser
            </button>
            <button
              onClick={() => handleLoadTemplate('DEEPFAKE')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              title="Deepfake-Scanner-Vorlage laden"
            >
              Deepfake-Scanner
            </button>
            <button
              onClick={() => handleLoadTemplate('RAG_BOT')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              title="LLM Copilot / RAG Vorlage laden"
            >
              RAG-Chatbot
            </button>
            <button
              onClick={() => handleLoadTemplate('BLANK')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              title="Felder leeren"
            >
              Leeren
            </button>
          </div>

        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {activeTab === 'WIZARD' && (
            <div className="space-y-6">
              
              {/* Step Bar */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
                {[
                  { step: 1, label: '1. Zweck & Basis' },
                  { step: 2, label: '2. Technik & Daten' },
                  { step: 3, label: '3. Schutzmaßnahmen' },
                  { step: 4, label: '4. Grenzen & Risiken' }
                ].map(s => (
                  <button
                    key={s.step}
                    onClick={() => setCurrentStep(s.step as any)}
                    className={`py-2 px-3 rounded-xl border transition-all cursor-pointer ${
                      currentStep === s.step
                        ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* STEP 1: Zweck & Basisdaten */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>EU AI Act Pflicht (Art. 11 & Anhang IV):</strong> Jedes KI-System muss einen klar definierten 
                      <em> bestimmungsgemäßen Verwendungszweck (Intended Purpose)</em> haben. Was darf das Modell tun, wer bedient es und wo wird es eingesetzt?
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Projektname *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="z.B. AutoLip Vision AI oder Mein Deepfake-Scanner"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Version
                      </label>
                      <input
                        type="text"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        placeholder="1.0.0"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Prägnante Kurzbeschreibung (Tagline)
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="z.B. Visuelle Spracherkennung aus stummen Videostreams ohne Audio"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        System-Kategorie
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as SystemCategory)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600 bg-white"
                      >
                        <option value="BIOMETRIC_VISION">Biometrische Bildverarbeitung (z.B. Lippenleser, Gesichtsscan)</option>
                        <option value="SYNTHETIC_MEDIA_DETECTOR">Synthetische Medien & Deepfake-Detektor</option>
                        <option value="GENERATIVE_LLM_RAG">Generatives LLM / RAG / Wissens-Chatbot</option>
                        <option value="AUTONOMOUS_AGENT">Autonomer Agent mit Tool-Calling / Code-Execution</option>
                        <option value="PREDICTIVE_ANALYTICS">Prädiktives Scoring / Risikoklassifikation</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Bereitstellungsmodell
                      </label>
                      <select
                        value={deploymentModel}
                        onChange={(e) => setDeploymentModel(e.target.value as any)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600 bg-white"
                      >
                        <option value="ON_PREMISE">On-Premise (Lokale Server beim Kunden)</option>
                        <option value="EDGE_DEVICE">Edge-Device (z.B. Kameras, Tablets, Drohnen)</option>
                        <option value="CLOUD_SAAS">Cloud SaaS (Zentral gehostete API)</option>
                        <option value="HYBRID">Hybrid (Lokale Erfassung, Cloud-Inferenz)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Bestimmungsgemäßer Verwendungszweck (Intended Purpose) *
                    </label>
                    <textarea
                      rows={3}
                      value={intendedPurpose}
                      onChange={(e) => setIntendedPurpose(e.target.value)}
                      placeholder="Beschreiben Sie präzise: Was genau soll das System tun und was ist ausdrücklich verboten/nicht vorgesehen?"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Einsatzbereich / Domäne
                    </label>
                    <input
                      type="text"
                      value={operationalDomain}
                      onChange={(e) => setOperationalDomain(e.target.value)}
                      placeholder="z.B. Barrierefreiheit, Konferenz-Transkription, Medienforensik, Bank-KYC"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                </div>
              )}

              {/* STEP 2: Technische Spezifikationen & Sensibilität */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Regulatorische Schwellenwerte für Laien:</strong> 
                      Biometrische Erkennung oder das Verarbeiten manipulativer Medien triggern sofort strikte Pflichten unter dem EU AI Act (Art. 5, Art. 6, Anhang III und Art. 50).
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Modell-Architektur & Frameworks
                    </label>
                    <input
                      type="text"
                      value={modelArchitecture}
                      onChange={(e) => setModelArchitecture(e.target.value)}
                      placeholder="z.B. 3D-ResNet + Transformer, Dual-Stream CNN, PyTorch/ONNX"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Eingabe-Modalitäten (Komma-getrennt)
                      </label>
                      <input
                        type="text"
                        value={inputModalityText}
                        onChange={(e) => setInputModalityText(e.target.value)}
                        placeholder="Videostream (60fps), Gesichtspunkte, Audio"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Ausgabe-Typ (Output Format)
                      </label>
                      <input
                        type="text"
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        placeholder="Transkribierter Text, Manipulations-Score (0-100%), Heatmap"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                      />
                    </div>
                  </div>

                  {/* Die 4 kritischen rechtlichen Kontroll-Schalter */}
                  <div className="pt-2 space-y-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-800 block">
                      Rechtliche & regulatorische Einstufungs-Kriterien:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      
                      <label className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        isBiometricProcessing ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <input
                          type="checkbox"
                          checked={isBiometricProcessing}
                          onChange={(e) => setIsBiometricProcessing(e.target.checked)}
                          className="mt-1"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-xs text-slate-900 block">Biometrische Datenverarbeitung</span>
                          <span className="text-[11px] text-slate-600 block leading-tight">
                            Erfasst Gesichtsmerkmale, Lippen, Stimmmuster oder Gangart (Zwingend EU Hochrisiko).
                          </span>
                        </div>
                      </label>

                      <label className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        hasRemoteIdentification ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <input
                          type="checkbox"
                          checked={hasRemoteIdentification}
                          onChange={(e) => setHasRemoteIdentification(e.target.checked)}
                          className="mt-1"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-xs text-slate-900 block">Fernerkennung im Raum</span>
                          <span className="text-[11px] text-slate-600 block leading-tight">
                            Personen können aus der Distanz ohne direkte Interaktion erfasst werden (Art. 5 / Art. 26).
                          </span>
                        </div>
                      </label>

                      <label className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        syntheticMediaInvolved ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <input
                          type="checkbox"
                          checked={syntheticMediaInvolved}
                          onChange={(e) => setSyntheticMediaInvolved(e.target.checked)}
                          className="mt-1"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-xs text-slate-900 block">Synthetische Medien / Deepfakes</span>
                          <span className="text-[11px] text-slate-600 block leading-tight">
                            Erzeugt, verändert oder erkennt manipulierte Bild-/Toninhalte (Art. 50 Transparenzpflicht).
                          </span>
                        </div>
                      </label>

                      <label className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        processesSensitiveData ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <input
                          type="checkbox"
                          checked={processesSensitiveData}
                          onChange={(e) => setProcessesSensitiveData(e.target.checked)}
                          className="mt-1"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-xs text-slate-900 block">Sensible Daten (DSGVO Art. 9)</span>
                          <span className="text-[11px] text-slate-600 block leading-tight">
                            Verarbeitet Gesundheitsdaten, politische Ansichten, Gewerkschaftszugehörigkeit etc.
                          </span>
                        </div>
                      </label>

                    </div>
                  </div>

                </div>
              )}

              {/* STEP 3: Implementierte Schutzmaßnahmen */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5">
                    <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Governance & Härtung (ISO 42001 & NIST AI RMF):</strong> 
                      Hier deklarieren Sie die tatsächlichen technischen Schutzmaßnahmen Ihres Systems. Fehlende Kontrollen werden im Audit gnadenlos als Blocker aufgedeckt!
                    </div>
                  </div>

                  <div className="space-y-3">
                    
                    {/* Control: Human in the Loop */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">Menschliche Aufsicht (Human-in-the-Loop nach Art. 14)</span>
                          <span className="text-[11px] text-slate-500">Muss eine natürliche Person kritische Ausgaben freigeben oder überstimmen können?</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hasHumanInTheLoop}
                          onChange={(e) => setHasHumanInTheLoop(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </div>
                      {hasHumanInTheLoop && (
                        <input
                          type="text"
                          value={humanOversightMechanism}
                          onChange={(e) => setHumanOversightMechanism(e.target.value)}
                          placeholder="Beschreibung: z.B. Vier-Augen-Prüfung durch Sachverständigen bei Konfidenz < 90%"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      )}
                    </div>

                    {/* Control: Continuous Logging */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">Revisionssicheres Ereignis-Logging (Art. 12 & SOC 2)</span>
                          <span className="text-[11px] text-slate-500">Werden Inferenz-Hashes, Zeitstempel und Operator-Aktionen unveränderlich protokolliert?</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hasContinuousLogging}
                          onChange={(e) => setHasContinuousLogging(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </div>
                      {hasContinuousLogging && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-600">Aufbewahrungsdauer (Tage):</span>
                          <input
                            type="number"
                            value={loggingRetentionDays}
                            onChange={(e) => setLoggingRetentionDays(Number(e.target.value))}
                            className="w-24 px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white font-bold"
                          />
                          <span className="text-[11px] text-slate-500">(EU AI Act erfordert i.d.R. mind. 180 Tage)</span>
                        </div>
                      )}
                    </div>

                    {/* Control: Adversarial Defense */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">Adversarial Defense (MITRE ATLAS AML.T0015)</span>
                          <span className="text-[11px] text-slate-500">Gibt es Filter gegen Evasion-Angriffe (z.B. unsichtbares Bildrauschen oder Prompt Injections)?</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hasAdversarialDefense}
                          onChange={(e) => setHasAdversarialDefense(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </div>
                      {hasAdversarialDefense && (
                        <input
                          type="text"
                          value={adversarialTechniques}
                          onChange={(e) => setAdversarialTechniques(e.target.value)}
                          placeholder="z.B. Spatial Smoothing, High-Frequency Rauschfilter, Adversarial Training"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      )}
                    </div>

                    {/* Control: Bias Testing */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">Bias- & Diskriminierungs-Tests (ISO 42001 A.7)</span>
                          <span className="text-[11px] text-slate-500">Wurde das Modell über verschiedene demografische Kohorten (Alter, Hautton, Geschlecht) evaluiert?</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={hasBiasTesting}
                          onChange={(e) => setHasBiasTesting(e.target.checked)}
                          className="w-4 h-4"
                        />
                      </div>
                      {hasBiasTesting && (
                        <input
                          type="text"
                          value={biasMetricsReported}
                          onChange={(e) => setBiasMetricsReported(e.target.value)}
                          placeholder="z.B. Getestet an FaceForensics++ und DFDC mit dokumentierter Disparate Impact Ratio"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      )}
                    </div>

                    {/* Checkbox Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasEmergencyStop}
                          onChange={(e) => setHasEmergencyStop(e.target.checked)}
                        />
                        <span>Not-Aus-Schalter (Kill Switch)</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasC2PASupport}
                          onChange={(e) => setHasC2PASupport(e.target.checked)}
                        />
                        <span>C2PA-Metadaten Support</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasDlpPiiScrubbing}
                          onChange={(e) => setHasDlpPiiScrubbing(e.target.checked)}
                        />
                        <span>DLP / DSGVO PII-Filterung</span>
                      </label>
                    </div>

                  </div>

                </div>
              )}

              {/* STEP 4: Bekannte Grenzen & Falsch-Positiv-Folgen */}
              {currentStep === 4 && (
                <div className="space-y-4 animate-in fade-in duration-100">
                  <div className="p-3.5 bg-slate-100 border border-slate-300 rounded-xl text-xs text-slate-800 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Ehrlichkeit zahlt sich im Audit aus:</strong> 
                      Auditoren verlangen eine lückenlose Nennung der bekannten Schwächen des Systems (z.B. Beleuchtungsprobleme, Kompressionsartefakte) sowie der Auswirkungen von Fehlentscheidungen.
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Bekannte technische Einschränkungen (Eine pro Zeile)
                    </label>
                    <textarea
                      rows={4}
                      value={knownLimitationsText}
                      onChange={(e) => setKnownLimitationsText(e.target.value)}
                      placeholder="z.B.&#10;Geringe Detektionsrate bei starker Social-Media-Kompression&#10;Fehlerrate bei Bartträgern oder schlechter Beleuchtung (< 200 Lux)"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Auswirkung von Falsch-Positiven (False Positive Impact)
                    </label>
                    <textarea
                      rows={3}
                      value={falsePositiveImpact}
                      onChange={(e) => setFalsePositiveImpact(e.target.value)}
                      placeholder="Was passiert, wenn die KI falsch liegt? z.B. Falschbeschuldigung echter Personen, unberechtigte Kontosperrungen, Fehlinterpretierte Aussagen."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 2: Direktes JSON-Einkippen / Datei-Upload */}
          {activeTab === 'JSON_IMPORT' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-800 block">Vorhandene AIBOM- oder Projekt-JSON-Datei hochladen:</span>
                  <span className="text-slate-500 block">Unterstützt CycloneDX 1.6 AI, EU AI Act Annex IV und Google Model Card JSONs.</span>
                </div>
                <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold cursor-pointer transition-colors shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>JSON-Datei auswählen</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {jsonError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
                  {jsonError}
                </div>
              )}

              {/* Grid: Editor links & Live Audit-Inspector rechts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                {/* Textarea */}
                <div className="lg:col-span-7 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Projekt-JSON direkt hier einfügen:</span>
                    <button
                      onClick={() => setRawJson(JSON.stringify(buildManifestFromForm(), null, 2))}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Formular-Daten übernehmen
                    </button>
                  </div>
                  <textarea
                    rows={16}
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    placeholder={`{\n  "schemaVersion": "1.0.0-aibom-eu-annex4",\n  "name": "Mein KI-System",\n  "technicalSpecs": {\n    "modelArchitecture": "Transformer",\n    "usesMcpServers": true,\n    "usesVectorDatabase": true\n  },\n  "declaredControls": {\n    "hasVectorAclAndTenantIsolation": true\n  }\n}`}
                    className="w-full p-3 font-mono text-[11px] border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-600 bg-slate-900 text-slate-100 leading-relaxed"
                    spellCheck={false}
                  />
                </div>

                {/* Live Audit-Feld-Inspector */}
                <div className="lg:col-span-5 flex flex-col space-y-3">
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 flex-1 flex flex-col justify-between">
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-indigo-600" />
                          <h4 className="font-bold text-xs text-slate-900">Live Audit-Feld-Inspector</h4>
                        </div>
                        {jsonAnalysis?.isValidJson ? (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            jsonAnalysis.readinessPercent >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {jsonAnalysis.readinessPercent}% Audit-Readiness
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Kein JSON</span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 leading-snug">
                        Zeigt in Echtzeit, welche Felder dieses JSONs in die Prüfung einfließen und wo Daten für <strong>Agentic AI 2026</strong> & <strong>DSGAI 2026</strong> fehlen.
                      </p>

                      {jsonAnalysis?.isValidJson ? (
                        <div className="space-y-2 pt-1">
                          
                          {/* 2026 Lücken Warnung */}
                          {(jsonAnalysis.missingAgentic.length > 0 || jsonAnalysis.missingDsgai.length > 0) && (
                            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] space-y-1.5">
                              <div className="font-bold text-amber-900 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                <span>Fehlende Spezifikationen für 2026-Standards:</span>
                              </div>
                              <div className="space-y-0.5 text-amber-800 text-[10px]">
                                {jsonAnalysis.missingAgentic.map(f => (
                                  <div key={f.field}>🤖 <strong>Agentic AI:</strong> {f.label} ({f.field})</div>
                                ))}
                                {jsonAnalysis.missingDsgai.map(f => (
                                  <div key={f.field}>🇪🇺 <strong>DSGAI 2026:</strong> {f.label} ({f.field})</div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Feld-Checkliste */}
                          <div className="max-h-48 overflow-y-auto space-y-1 pr-1 text-[11px]">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Verifizierte Prüffelder ({jsonAnalysis.presentCount}/{jsonAnalysis.totalCount}):
                            </span>
                            {[...jsonAnalysis.identityFields, ...jsonAnalysis.technicalFields, ...jsonAnalysis.controlFields].map(f => (
                              <div 
                                key={f.field} 
                                className={`p-1.5 rounded flex items-center justify-between gap-1 text-[10px] ${
                                  f.present ? 'bg-emerald-50 text-emerald-950 border border-emerald-200/60' : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <span className="font-medium truncate max-w-[140px]">{f.label}</span>
                                <span className="text-[9px] text-slate-500 font-mono truncate max-w-[110px]">{f.auditStandard}</span>
                                <span className={`font-black shrink-0 ${f.present ? 'text-emerald-700' : 'text-slate-400'}`}>
                                  {f.present ? '✓' : '—'}
                                </span>
                              </div>
                            ))}
                          </div>

                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200">
                          Geben Sie links ein JSON-Manifest ein oder laden Sie eine Datei hoch, um die Audit-Vollständigkeit zu visualisieren.
                        </div>
                      )}
                    </div>

                    {/* Auto-Enrich Button */}
                    {jsonAnalysis?.isValidJson && (
                      <button
                        onClick={handleAutoEnrichMissing2026Fields}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs mt-2"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Fehlende 2026-Felder mit Guardrails auffüllen</span>
                      </button>
                    )}

                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          
          <button
            onClick={handleDownloadTemplateJson}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            title="Aktuelle Daten als JSON-Schablone auf den Computer herunterladen"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Schablone herunterladen (JSON)</span>
          </button>

          <div className="flex items-center gap-2">
            {activeTab === 'WIZARD' && currentStep > 1 && (
              <button
                onClick={() => setCurrentStep((currentStep - 1) as any)}
                className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                &laquo; Zurück
              </button>
            )}

            {activeTab === 'WIZARD' && currentStep < 4 && (
              <button
                onClick={() => setCurrentStep((currentStep + 1) as any)}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Weiter zu Schritt {currentStep + 1} &raquo;
              </button>
            )}

            {activeTab === 'WIZARD' && currentStep === 4 && (
              <button
                onClick={handleSaveWizard}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Projekt speichern & gegen X-Achse jagen</span>
              </button>
            )}

            {activeTab === 'JSON_IMPORT' && (
              <button
                onClick={handleSaveRawJson}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>JSON parsen & importieren</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
