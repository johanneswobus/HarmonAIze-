import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  FolderSearch, 
  Cpu, 
  Terminal, 
  CheckCircle2, 
  XCircle,
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck,
  Award,
  FileCode2, 
  RefreshCw, 
  Sparkles, 
  Settings2, 
  Play, 
  FileText, 
  FolderUp, 
  Eye, 
  ExternalLink, 
  Layers, 
  Code2, 
  Check, 
  ChevronRight, 
  ChevronDown, 
  Zap, 
  Lock, 
  Download, 
  Plus, 
  X, 
  Server, 
  HelpCircle,
  Copy,
  FolderKanban,
  ArrowRight,
  ArrowUpRight,
  Flame,
  Activity,
  Wifi,
  WifiOff,
  Radio,
  Printer,
  FileSignature,
  Table,
  Globe2,
  Skull,
  Sliders,
  Filter,
  CheckSquare,
  Square,
  Search,
  Info,
  Trash2,
  Upload,
  FileJson,
  Boxes,
  Pause,
  PlayCircle,
  StopCircle
} from 'lucide-react';
import { 
  AIProjectManifest, 
  Framework, 
  CodeFileInfo, 
  CodeAuditFinding, 
  CodeAuditRunResult, 
  LmStudioConfig,
  AuditTrailEvent,
  ProjectAuditReport,
  StandardAuditFinding,
  AuditScenarioRule,
  AuditScenarioCategoryKey
} from '../types';
import { AuditPdfReportModal } from './AuditPdfReportModal';
import { 
  shouldProcessFile, 
  scoreFileForAudit, 
  checkLmStudioConnection, 
  probeLmStudioSharpness,
  runLocalHeuristicAudit, 
  runLmStudioCodeAudit,
  CODER_INSTRUCT_PRESETS,
  isCoderInstructModel,
  generateComprehensiveAuditReportMarkdown,
  DEFAULT_AUDIT_SCENARIOS
} from '../utils/codeAuditEngine';
import { AUDIT_PROMPT_TEMPLATES, AuditPromptTemplate } from '../data/auditPrompts';
import { getRemediationGuide } from '../data/auditRemediations';
import { getFrameworkMapping } from '../utils/frameworkMapping';
import { CodeDiffViewer } from './CodeDiffViewer';
import { AuditHeatmap } from './AuditHeatmap';

interface CodebaseAuditViewProps {
  frameworks: Framework[];
  activeProject?: AIProjectManifest | null;
  onSaveProject: (project: AIProjectManifest) => void;
  onNavigateToAudit?: (projectId: string) => void;
  onNavigateToProjects?: () => void;
  onAddLogEvent?: (event: Omit<AuditTrailEvent, 'id' | 'timestamp' | 'integrityHash'>) => void;
}

// Beispiel-Codebase für Sofort-Tests ohne lokalen Ordner
const SAMPLE_FILES: CodeFileInfo[] = [
  {
    path: 'src/services/agent_runner.py',
    name: 'agent_runner.py',
    extension: 'py',
    sizeBytes: 1840,
    linesCount: 52,
    language: 'python',
    relevanceScore: 95,
    aiKeywordsFound: ['langchain', 'eval(', 'subprocess.', 'mcp-server'],
    content: `import os
import subprocess
from langchain.agents import initialize_agent, Tool
from langchain.chat_models import ChatOpenAI

# Tool mit potenziell riskantem System-Befehl
def execute_system_script(cmd: str) -> str:
    # ACHTUNG: Ausführung ohne Sandbox-Kapselung
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return result.stdout

tools = [
    Tool(
        name="SystemExecutor",
        func=execute_system_script,
        description="Führt administrative Befehle aus"
    )
]

llm = ChatOpenAI(temperature=0.7, model="gpt-4")
agent = initialize_agent(tools, llm, agent="zero-shot-react-description")

def handle_user_prompt(prompt: str):
    # Keine Input-Sanitierung oder Guardrails vorhanden
    return agent.run(prompt)`
  },
  {
    path: 'src/security/sanitizer.ts',
    name: 'sanitizer.ts',
    extension: 'ts',
    sizeBytes: 1420,
    linesCount: 42,
    language: 'typescript',
    relevanceScore: 80,
    aiKeywordsFound: ['sanitize', 'presidio', 'dlp', 'audit_log'],
    content: `import { logger } from './logger';

export interface PromptScanResult {
  isSafe: boolean;
  sanitizedPrompt: string;
  piiDetected: string[];
}

export function scanAndMaskPrompt(rawInput: string): PromptScanResult {
  // PII Maskierung & DLP
  const piiRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}/g;
  const masked = rawInput.replace(piiRegex, '[MASKED_EMAIL]');
  
  logger.info('Eingabe geprüft und PII maskiert', {
    length: rawInput.length,
    timestamp: new Date().toISOString()
  });

  return {
    isSafe: true,
    sanitizedPrompt: masked,
    piiDetected: rawInput.match(piiRegex) || []
  };
}`
  },
  {
    path: 'src/security/logger.ts',
    name: 'logger.ts',
    extension: 'ts',
    sizeBytes: 980,
    linesCount: 30,
    language: 'typescript',
    relevanceScore: 75,
    aiKeywordsFound: ['audit_log', 'retention_days'],
    content: `// Revisionssicheres Audit-Logging
export const logger = {
  info: (msg: string, meta?: any) => {
    console.log(JSON.stringify({ level: 'INFO', msg, meta, time: new Date().toISOString() }));
  },
  audit: (event: string, details: any) => {
    // WORM-konforme Protokollierung für EU AI Act Art. 12
    console.log(JSON.stringify({ type: 'AUDIT_TRAIL', event, details, retentionDays: 180 }));
  }
};`
  },
  {
    path: 'src/models/train_pipeline.py',
    name: 'train_pipeline.py',
    extension: 'py',
    sizeBytes: 2450,
    linesCount: 68,
    language: 'python',
    relevanceScore: 98,
    aiKeywordsFound: ['torch.load', 'from_pretrained', 'trainer.train', 'loraconfig'],
    content: `import torch
import pickle
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from peft import LoraConfig, get_peft_model

# UNSICHER: Ungepinnter Download ohne Commit-Hash
model_name = "mistralai/Mistral-7B-v0.1"
tokenizer = AutoTokenizer.from_pretrained(model_name)
base_model = AutoModelForSequenceClassification.from_pretrained(model_name)

# KRITISCHE SCHWACHSTELLE: Unsichere Pickle-Gewichte ohne weights_only
def load_custom_weights(weights_path: str):
    # CWE-502 / Supply-Chain Exploit Risiko!
    weights = torch.load(weights_path)
    base_model.load_state_dict(weights)
    return weights

# FEHLENDER SPLIT: Trainiert direkt auf dem gesamten Datensatz
def run_training_loop(raw_dataset, epochs=5):
    # ACHTUNG: Kein train_test_split, kein Validation-Loss, kein Early-Stopping!
    optimizer = torch.optim.AdamW(base_model.parameters(), lr=5e-5)
    
    for epoch in range(epochs):
        for batch in raw_dataset:
            outputs = base_model(**batch)
            loss = outputs.loss
            loss.backward()
            optimizer.step()
            optimizer.zero_grad()
            
    # Speichern ohne Safetensors
    torch.save(base_model.state_dict(), "output/model.pt")`
  },
  {
    path: 'src/analytics/telemetry_privacy_leak.ts',
    name: 'telemetry_privacy_leak.ts',
    extension: 'ts',
    sizeBytes: 1950,
    linesCount: 55,
    language: 'typescript',
    relevanceScore: 92,
    aiKeywordsFound: ['posthog', 'mixpanel', 'api.openai.com', 'credit_score', 'biometric'],
    content: `// DSGVO & TDDDG Forensic Testfile
import axios from 'axios';

// PostHog Tracking ohne Consent-Check (§ 25 TDDDG Verstoß)
export function trackUserPromptInteraction(userId: string, userEmail: string, fullPromptText: string) {
  // @ts-ignore
  posthog.capture('user_prompt_submitted', {
    userId,
    userEmail,
    rawPrompt: fullPromptText,
    timestamp: Date.now()
  });
}

// Unverschlüsselte US-Cloud Übermittlung ohne EU-Proxy (Schrems II)
export async function directInferenceCall(userDiagnosis: string, patientName: string) {
  // Art. 9 DSGVO sensible Gesundheitsdaten ohne Consent-Gate!
  const response = await axios.post('https://api.openai.com/v1/chat/completions', {
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'Analysiere diese Patientenakte und berechne den credit_score sowie Risikofaktor.' },
      { role: 'user', content: 'Patient: ' + patientName + ', Diagnose: ' + userDiagnosis }
    ]
  });
  return response.data;
}`
  }
];

export const CodebaseAuditView: React.FC<CodebaseAuditViewProps> = ({
  frameworks,
  activeProject,
  onSaveProject,
  onNavigateToAudit,
  onNavigateToProjects,
  onAddLogEvent
}) => {
  // LM Studio Verbindungs-Status & Persistenz
  const [lmConfig, setLmConfig] = useState<LmStudioConfig>(() => {
    try {
      const saved = localStorage.getItem('audit_lmstudio_config');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      endpoint: 'http://localhost:1234/v1',
      modelId: 'qwen2.5-coder-14b-instruct',
      temperature: 0.1,
      maxTokens: 1500,
      contextBudget: 8192,
      systemPersona: 'LEAD_AUDITOR'
    };
  });

  const [connectionStatus, setConnectionStatus] = useState<{
    isChecking: boolean;
    isOnline: boolean;
    pingMs: number;
    availableModels: string[];
    error?: string;
  }>({
    isChecking: false,
    isOnline: false,
    pingMs: 0,
    availableModels: []
  });

  // Schärfe-Test State (Live Inference Probe)
  const [isProbingSharpness, setIsProbingSharpness] = useState(false);
  const [sharpnessResult, setSharpnessResult] = useState<{
    testedAt: string;
    isSharp: boolean;
    model: string;
    latencyMs: number;
    responsePreview: string;
    tokensGenerated?: number;
    tokensPerSecond?: number;
    error?: string;
  } | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showCorsHelp, setShowCorsHelp] = useState(false);

  // Speichere LM-Studio Config in LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('audit_lmstudio_config', JSON.stringify(lmConfig));
    } catch {}
  }, [lmConfig]);

  // 24 Prüfszenarien & Gnadenloser Savant-Inquisitor Modus
  const [scenarios, setScenarios] = useState<AuditScenarioRule[]>(() => {
    try {
      const saved = localStorage.getItem('audit_active_scenarios_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return DEFAULT_AUDIT_SCENARIOS.map(def => {
            const match = parsed.find((p: any) => p.id === def.id);
            return match ? { ...def, isEnabled: match.isEnabled } : def;
          });
        }
      }
    } catch {}
    return DEFAULT_AUDIT_SCENARIOS;
  });

  const [auditorIntensityMode, setAuditorIntensityMode] = useState<'SAVANT_INQUISITOR' | 'STRICT_PROFESSIONAL'>(() => {
    try {
      const saved = localStorage.getItem('audit_persona_mode');
      if (saved === 'STRICT_PROFESSIONAL' || saved === 'SAVANT_INQUISITOR') return saved;
    } catch {}
    return 'SAVANT_INQUISITOR';
  });

  const [isScenariosPanelOpen, setIsScenariosPanelOpen] = useState(false);
  const [scenarioCategoryFilter, setScenarioCategoryFilter] = useState<string>('ALL');
  const [scenarioSearch, setScenarioSearch] = useState('');
  const [expandedScenarioId, setExpandedScenarioId] = useState<string | null>(null);

  // Prüf-Prompts Drawer State (Ausgelagert in /src/data/auditPrompts.ts)
  const [isPromptsDrawerOpen, setIsPromptsDrawerOpen] = useState(false);
  const [promptCategoryFilter, setPromptCategoryFilter] = useState<string>('ALL');
  const [promptSearch, setPromptSearch] = useState('');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  // Fortschrittsbalken, Pause / Resume State
  const [auditProgressPercent, setAuditProgressPercent] = useState<number>(0);
  const [auditProgressCurrentFile, setAuditProgressCurrentFile] = useState<string>('');
  const [auditProgressCurrentStep, setAuditProgressCurrentStep] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [isAuditPaused, setIsAuditPaused] = useState<boolean>(false);
  const [auditBlockersFoundLive, setAuditBlockersFoundLive] = useState<number>(0);
  const [auditWarningsFoundLive, setAuditWarningsFoundLive] = useState<number>(0);

  // Pausierter State Typ
  interface PausedAuditSession {
    folderName: string;
    nextFileIndex: number;
    totalFiles: number;
    accumulatedFindings: CodeAuditFinding[];
    logStream: string[];
    hasHumanInTheLoop: boolean;
    hasContinuousLogging: boolean;
    hasEmergencyStop: boolean;
    hasDlpPiiScrubbing: boolean;
    hasSandboxedTools: boolean;
    hasMultiAgentZeroTrust: boolean;
    hasVectorAcl: boolean;
    usesAutonomousTools: boolean;
    usesMcpServers: boolean;
    hasAdversarialDefense: boolean;
    hasBiasTesting: boolean;
    hasC2PASupport: boolean;
    timestamp: string;
  }

  const [pausedAuditSession, setPausedAuditSession] = useState<PausedAuditSession | null>(() => {
    try {
      const saved = localStorage.getItem('code_audit_paused_session');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const isPausedRef = useRef<boolean>(false);
  const isCancelledRef = useRef<boolean>(false);

  // Helper zum Kopieren einzelner Prompts
  const handleCopyPromptText = (prompt: AuditPromptTemplate) => {
    navigator.clipboard.writeText(prompt.promptText);
    setCopiedPromptId(prompt.id);
    setTimeout(() => setCopiedPromptId(null), 2500);
  };

  // Helper zum Kopieren aller Prompts
  const handleCopyAllPrompts = () => {
    const all = AUDIT_PROMPT_TEMPLATES.map(p => `=== ${p.title} (${p.category}) ===\nModell: ${p.modelTarget}\nBeschreibung: ${p.description}\n\n${p.promptText}\n\n`).join('\n---\n\n');
    navigator.clipboard.writeText(all);
    setCopiedPromptId('ALL_PROMPTS');
    setTimeout(() => setCopiedPromptId(null), 2500);
  };

  // Speichere Szenarien & Persona in LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('audit_active_scenarios_v2', JSON.stringify(scenarios));
    } catch {}
  }, [scenarios]);

  useEffect(() => {
    try {
      localStorage.setItem('audit_persona_mode', auditorIntensityMode);
    } catch {}
  }, [auditorIntensityMode]);

  // Szenarien-Handler
  const handleToggleScenario = (id: string) => {
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, isEnabled: !s.isEnabled } : s));
  };

  const handleToggleCategory = (categoryKey: AuditScenarioCategoryKey, enableAll: boolean) => {
    setScenarios(prev => prev.map(s => s.categoryKey === categoryKey ? { ...s, isEnabled: enableAll } : s));
  };

  const handleApplyPreset = (preset: 'ALL_ON' | 'ALL_OFF' | 'EU_AI_ACT' | 'DSGVO' | 'OWASP' | 'APPSEC' | 'AGENTIC' | 'MLOPS' | 'NIS2' | 'EXPLOITS') => {
    setScenarios(prev => prev.map(s => {
      if (preset === 'ALL_ON') return { ...s, isEnabled: true };
      if (preset === 'ALL_OFF') return { ...s, isEnabled: false };
      if (preset === 'EU_AI_ACT') return { ...s, isEnabled: s.categoryKey === 'EU_AI_ACT_GOVERNANCE' };
      if (preset === 'DSGVO') return { ...s, isEnabled: s.categoryKey === 'DSGVO_PRIVACY_FORENSICS' };
      if (preset === 'OWASP') return { ...s, isEnabled: s.categoryKey === 'OWASP_LLM_CYBERSECURITY' };
      if (preset === 'APPSEC') return { ...s, isEnabled: s.categoryKey === 'APPSEC_SAST_VULNERABILITIES' };
      if (preset === 'AGENTIC') return { ...s, isEnabled: s.categoryKey === 'AGENTIC_RESILIENCE_FAILURES' };
      if (preset === 'MLOPS') return { ...s, isEnabled: s.categoryKey === 'MLOPS_MODEL_TRAINING_FORENSICS' };
      if (preset === 'NIS2') return { ...s, isEnabled: s.categoryKey === 'NIS2_CRA_SUPPLY_CHAIN' };
      if (preset === 'EXPLOITS') return { ...s, isEnabled: s.categoryKey === 'ADVANCED_AI_EXPLOITS_FORENSICS' };
      return s;
    }));
  };

  // Dateien & Ordner State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const [folderName, setFolderName] = useState<string>('Mein-KI-Projekt');
  const [files, setFiles] = useState<CodeFileInfo[]>([]); // Default: 0 Dummydaten (Clean State)
  const [selectedFileForPreview, setSelectedFileForPreview] = useState<CodeFileInfo | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [fileFilter, setFileFilter] = useState('');

  // Helper: Workspace komplett leeren (Dummydaten ausschalten)
  const handleClearWorkspace = () => {
    setFiles([]);
    setSelectedFileForPreview(null);
    setAuditResult(null);
    setSelectedFinding(null);
  };

  // Helper: Demo-Codebase laden (Inkl. Agent & PyTorch)
  const handleLoadSampleFiles = () => {
    setFolderName('Enterprise-AI-Pipeline (Demo)');
    setFiles(SAMPLE_FILES);
    setSelectedFileForPreview(SAMPLE_FILES[0] || null);
    setAuditResult(null);
    setSelectedFinding(null);
  };

  // Audit-Lauf State
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [auditProgressMessage, setAuditProgressMessage] = useState('');
  const [auditResult, setAuditResult] = useState<CodeAuditRunResult | null>(null);
  const [selectedFinding, setSelectedFinding] = useState<CodeAuditFinding | null>(null);
  const [activeTab, setActiveTab] = useState<'FINDINGS' | 'CODE_EXPLORER' | 'LOGS' | 'MANIFEST'>('FINDINGS');

  // Automatisches Wiederherstellen persistierter Projekte & Audit-Snapshots aus LocalStorage / Server
  useEffect(() => {
    if (activeProject) {
      setFolderName(activeProject.name);
      try {
        const savedResult = localStorage.getItem(`harmonize_code_audit_result_${activeProject.id}`);
        if (savedResult) {
          const parsedRes = JSON.parse(savedResult);
          setAuditResult(parsedRes);
          if (parsedRes.findings && parsedRes.findings.length > 0) {
            setSelectedFinding(parsedRes.findings[0]);
          }
        }
        const savedFiles = localStorage.getItem(`harmonize_code_audit_files_${activeProject.id}`);
        if (savedFiles) {
          const parsedFiles = JSON.parse(savedFiles);
          setFiles(parsedFiles);
          if (parsedFiles.length > 0) {
            setSelectedFileForPreview(parsedFiles[0]);
          }
        }
      } catch (e) {
        console.warn('Fehler beim Wiederherstellen des Audit-Snapshots:', e);
      }
    }
  }, [activeProject?.id]);
  
  // Remediation Hub & Fix-Inspector State
  const [activeRemediationTab, setActiveRemediationTab] = useState<'DIFF' | 'STEPS' | 'TOMS' | 'EVIDENCE'>('DIFF');
  const [copiedFixSnippet, setCopiedFixSnippet] = useState<string | null>(null);

  // Result View Modes (Split-Inspector, Framework-Mapping Matrix, Audit-Heatmap, Dedicated Code-Diff-Viewer)
  const [resultsViewMode, setResultsViewMode] = useState<'SPLIT' | 'MATRIX' | 'HEATMAP' | 'DIFF_INSPECTOR'>('SPLIT');
  const [selectedHeatmapFile, setSelectedHeatmapFile] = useState<string | null>(null);

  const handleCopyFixCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFixSnippet(id);
    setTimeout(() => setCopiedFixSnippet(null), 2500);
  };

  // Dicker & Fetter Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSubTab, setReportSubTab] = useState<'executive' | 'savant' | 'matrix' | 'toms' | 'findings' | 'certificate' | 'markdown'>('executive');
  const [copiedReport, setCopiedReport] = useState(false);

  // Offizielles DIN-A4 PDF-Dossier Modal (Identischer App-Standard)
  const [isOfficialPdfModalOpen, setIsOfficialPdfModalOpen] = useState(false);

  // Konvertierung des Codebase-Audits in das standardisierte ProjectAuditReport Format
  const pdfReportData = useMemo<{
    report: ProjectAuditReport;
    project: AIProjectManifest;
  } | null>(() => {
    if (!auditResult) return null;
    const manifest: AIProjectManifest = {
      schemaVersion: '1.0.0-aibom-eu-annex4',
      id: auditResult.extractedManifest?.id || `code-audit-${Date.now()}`,
      name: auditResult.extractedManifest?.name || auditResult.projectFolderName || 'Codebase Audit',
      version: auditResult.extractedManifest?.version || '1.0.0-audited',
      tagline: auditResult.extractedManifest?.tagline || `Lokaler Codebase-Scan (${auditResult.filesAnalyzedCount} Dateien, ${auditResult.totalLinesScanned} LOC)`,
      category: auditResult.extractedManifest?.category || 'AGENTIC_WORKFLOW',
      intendedPurpose: auditResult.extractedManifest?.intendedPurpose || `Automatisierte Codebase-Konformitätsprüfung für ${auditResult.projectFolderName}`,
      operationalDomain: 'Produktivbetrieb',
      deploymentModel: auditResult.extractedManifest?.deploymentModel || 'ON_PREMISE',
      euAiActClassification: {
        highRiskAnnexIII: auditResult.blockerCount > 0,
        transparencyArt50: true
      },
      technicalSpecs: {
        modelArchitecture: auditResult.extractedManifest?.technicalSpecs?.modelArchitecture || auditResult.modelUsed || 'Transformer Pipeline',
        inputModality: ['Text-Prompts / Code'],
        outputType: 'Textuelle Antworten / API-Aktionen',
        isBiometricProcessing: false,
        hasRemoteIdentification: false,
        processesSensitiveData: !!auditResult.extractedManifest?.declaredControls?.hasDlpPiiScrubbing,
        syntheticMediaInvolved: false,
        usesAutonomousTools: !!auditResult.extractedManifest?.declaredControls?.hasSandboxedTools,
        usesMultiAgentNetwork: !!auditResult.extractedManifest?.declaredControls?.hasMultiAgentZeroTrust,
        usesMcpServers: true
      },
      declaredControls: auditResult.extractedManifest?.declaredControls || {
        hasHumanInTheLoop: false,
        hasContinuousLogging: false,
        hasAdversarialDefense: false,
        hasBiasTesting: false,
        hasC2PASupport: false,
        hasEmergencyStop: false,
        hasDlpPiiScrubbing: false
      },
      knownLimitations: [],
      falsePositiveImpact: 'Niedrig'
    };

    const stdFindings: StandardAuditFinding[] = auditResult.findings.map(f => ({
      frameworkId: f.frameworkId,
      frameworkName: f.frameworkName,
      clauseId: f.clauseId,
      severity: f.severity,
      title: f.title,
      plainLanguageExplanation: f.plainLanguageExplanation,
      technicalRemediation: f.technicalRemediation,
      auditorRoast: f.auditorRoast,
      codeEvidence: f.codeEvidence,
      applicableToRiskCodes: ['R-SEC-01', 'R-GOV-01', 'R-AGENT-01'],
      evaluatedAt: auditResult.timestamp
    }));

    const report: ProjectAuditReport = {
      projectId: manifest.id,
      projectName: manifest.name,
      auditedAt: auditResult.timestamp,
      riskClassificationEuAiAct: auditResult.blockerCount > 0 ? 'HIGH_RISK' : 'SPECIFIC_TRANSPARENCY',
      overallScorePercent: auditResult.overallScore,
      blockerCount: auditResult.blockerCount,
      warningCount: auditResult.warningCount,
      compliantCount: auditResult.compliantCount,
      findings: stdFindings
    };

    return { report, project: manifest };
  }, [auditResult]);

  // Helper zum Herunterladen des Markdown-Reports
  const handleDownloadMarkdownReport = () => {
    if (!auditResult) return;
    const md = generateComprehensiveAuditReportMarkdown(auditResult);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AUDIT_REPORT_${(auditResult.projectFolderName || 'codebase').toUpperCase().replace(/[^A-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Helper: Vollständigen JSON-Auditexport herunterladen
  const handleDownloadJsonReport = () => {
    if (!auditResult) return;
    const exportData = {
      meta: {
        exportType: 'CODEBASE_AI_AUDIT_DOSSIER',
        generatedAt: new Date().toISOString(),
        standard: 'EU AI Act / ISO 42001 / OWASP LLM Top 10'
      },
      auditResult
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AUDIT_DATA_${(auditResult.projectFolderName || 'codebase').toUpperCase().replace(/[^A-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Helper: CSV-Befundliste für Jira / Issue Tracker herunterladen
  const handleDownloadCsvReport = () => {
    if (!auditResult) return;
    const headers = ['ID', 'Kategorie', 'Klausel_Standard', 'Schweregrad', 'Titel', 'Datei', 'Zeile', 'Erklärung', 'Massnahme', 'Savant_Inquisitor_Roast'];
    const rows = auditResult.findings.map(f => [
      `"${f.id}"`,
      `"${(f.frameworkName || '').replace(/"/g, '""')}"`,
      `"${(f.clauseId || '').replace(/"/g, '""')} [${(f.cweOrArticle || '').replace(/"/g, '""')}]"`,
      `"${f.severity}"`,
      `"${(f.title || '').replace(/"/g, '""')}"`,
      `"${(f.codeEvidence?.filePath || '').replace(/"/g, '""')}"`,
      `"${f.codeEvidence?.lineStart || 1}"`,
      `"${(f.plainLanguageExplanation || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(f.technicalRemediation || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(f.auditorRoast || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`
    ]);
    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FINDINGS_EXPORT_${(auditResult.projectFolderName || 'codebase').toUpperCase().replace(/[^A-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Helper: AIBOM Manifest herunterladen
  const handleDownloadAibomJson = () => {
    if (!pdfReportData?.project) return;
    const blob = new Blob([JSON.stringify(pdfReportData.project, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AIBOM_MANIFEST_${pdfReportData.project.name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Navigation direkt in den Code Explorer zur Fundstelle
  const handleJumpToCodeExplorer = (filePath: string, lineStart?: number) => {
    setIsReportModalOpen(false);
    const target = files.find(f => f.path === filePath || f.path.endsWith(filePath) || filePath.endsWith(f.path));
    if (target) {
      setSelectedFileForPreview(target);
    } else if (files.length > 0) {
      setSelectedFileForPreview(files[0]);
    }
    setActiveTab('CODE_EXPLORER');
    if (onAddLogEvent) {
      onAddLogEvent({
        actor: 'Codebase Inspector',
        actorRole: 'Auditor',
        actionType: 'PROJECT_AUDIT_RUN',
        actionTitle: `Springe zu Quellcode-Datei ${filePath}`,
        targetId: filePath,
        targetTitle: filePath,
        details: `Navigation zur Fundstelle in Zeile ${lineStart || 1}`
      });
    }
  };

  // Helper zum Kopieren des Reports in die Zwischenablage
  const handleCopyReportToClipboard = () => {
    if (!auditResult) return;
    const md = generateComprehensiveAuditReportMarkdown(auditResult);
    navigator.clipboard.writeText(md);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  // Live Check beim Laden
  const checkConnection = async (targetEndpoint?: string) => {
    const ep = targetEndpoint || lmConfig.endpoint;
    setConnectionStatus(prev => ({ ...prev, isChecking: true }));
    const res = await checkLmStudioConnection(ep);
    setConnectionStatus({
      isChecking: false,
      isOnline: res.isOnline,
      pingMs: res.pingMs,
      availableModels: res.models,
      error: res.error
    });
    if (res.isOnline && res.models.length > 0 && !res.models.includes(lmConfig.modelId)) {
      setLmConfig(prev => ({ ...prev, modelId: res.models[0] }));
    }
  };

  useEffect(() => {
    checkConnection();
  }, [lmConfig.endpoint]);

  // Schärfe-Test ausführen (Echter Prompt & Inferenz-Messung)
  const handleRunSharpnessProbe = async () => {
    setIsProbingSharpness(true);
    try {
      const probe = await probeLmStudioSharpness(lmConfig.endpoint, lmConfig.modelId);
      setSharpnessResult({
        testedAt: new Date().toLocaleTimeString(),
        ...probe
      });
      if (probe.isSharp) {
        setConnectionStatus(prev => ({ ...prev, isOnline: true, pingMs: probe.latencyMs }));
      }
    } catch (err: any) {
      setSharpnessResult({
        testedAt: new Date().toLocaleTimeString(),
        isSharp: false,
        model: lmConfig.modelId,
        latencyMs: 0,
        responsePreview: '',
        error: err.message || 'Probe fehlgeschlagen'
      });
    } finally {
      setIsProbingSharpness(false);
    }
  };

  // Ordnerauswahl über Browser
  const handleDirectorySelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = e.target.files;
    if (!rawFiles || rawFiles.length === 0) return;

    setIsLoadingFiles(true);
    const parsedFiles: CodeFileInfo[] = [];
    let detectedFolder = 'Importiertes-Repository';

    try {
      for (let i = 0; i < rawFiles.length; i++) {
        const file = rawFiles[i];
        const relativePath = file.webkitRelativePath || file.name;

        // Ordnername aus oberstem Pfad extrahieren
        if (i === 0 && file.webkitRelativePath) {
          detectedFolder = file.webkitRelativePath.split('/')[0] || detectedFolder;
        }

        if (!shouldProcessFile(relativePath)) {
          continue;
        }

        // Maximal 250 Dateien im ersten Batch einlesen
        if (parsedFiles.length >= 250) break;

        const content = await file.text();
        const linesCount = content.split('\n').length;
        const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() || '' : '';
        const { relevanceScore, keywords } = scoreFileForAudit(relativePath, content);

        parsedFiles.push({
          path: relativePath,
          name: file.name,
          extension: ext,
          sizeBytes: file.size,
          linesCount,
          content,
          language: ext === 'py' ? 'python' : ext === 'ts' || ext === 'tsx' ? 'typescript' : ext === 'js' ? 'javascript' : ext,
          relevanceScore,
          aiKeywordsFound: keywords
        });
      }

      setFolderName(detectedFolder);
      setFiles(parsedFiles);
      if (parsedFiles.length > 0) {
        setSelectedFileForPreview(parsedFiles[0]);
      }
      setAuditResult(null);
    } catch (err: any) {
      alert(`Fehler beim Einlesen des Ordners: ${err.message}`);
    } finally {
      setIsLoadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Einzelauswahl / Mehrfachauswahl von Quelldateien (ohne webkitdirectory Zwang)
  const handleIndividualFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = e.target.files;
    if (!rawFiles || rawFiles.length === 0) return;

    setIsLoadingFiles(true);
    const parsedFiles: CodeFileInfo[] = [...files];

    try {
      for (let i = 0; i < rawFiles.length; i++) {
        const file = rawFiles[i];
        const content = await file.text();
        const linesCount = content.split('\n').length;
        const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() || '' : '';
        const { relevanceScore, keywords } = scoreFileForAudit(file.name, content);

        // Prüfe ob bereits existiert
        const existingIdx = parsedFiles.findIndex(f => f.path === file.name);
        const item: CodeFileInfo = {
          path: file.name,
          name: file.name,
          extension: ext,
          sizeBytes: file.size,
          linesCount,
          content,
          language: ext === 'py' ? 'python' : ext === 'ts' || ext === 'tsx' ? 'typescript' : ext === 'js' ? 'javascript' : ext,
          relevanceScore,
          aiKeywordsFound: keywords
        };

        if (existingIdx >= 0) {
          parsedFiles[existingIdx] = item;
        } else {
          parsedFiles.push(item);
        }
      }

      setFiles(parsedFiles);
      if (parsedFiles.length > 0) {
        setSelectedFileForPreview(parsedFiles[parsedFiles.length - 1]);
      }
      setAuditResult(null);
    } catch (err: any) {
      alert(`Fehler beim Einlesen der Dateien: ${err.message}`);
    } finally {
      setIsLoadingFiles(false);
      if (singleFileInputRef.current) singleFileInputRef.current.value = '';
    }
  };

  // Progressiver File-by-File Audit Runner mit Pausierbarkeit & Live-Befund-Streaming
  const runProgressiveLocalAudit = async (startIndex = 0, resumeSession?: PausedAuditSession) => {
    if (files.length === 0) return;

    setIsRunningAudit(true);
    setIsAuditPaused(false);
    isPausedRef.current = false;
    isCancelledRef.current = false;

    const enabledRules = scenarios.filter(s => s.isEnabled);
    const total = files.length;
    
    // State initialisieren oder von gespeicherter Session übernehmen
    let accumulatedFindings: CodeAuditFinding[] = resumeSession ? [...resumeSession.accumulatedFindings] : [];
    let logStream: string[] = resumeSession ? [...resumeSession.logStream] : [];
    let hasHumanInTheLoop = resumeSession ? resumeSession.hasHumanInTheLoop : false;
    let hasContinuousLogging = resumeSession ? resumeSession.hasContinuousLogging : false;
    let hasEmergencyStop = resumeSession ? resumeSession.hasEmergencyStop : false;
    let hasDlpPiiScrubbing = resumeSession ? resumeSession.hasDlpPiiScrubbing : false;
    let hasSandboxedTools = resumeSession ? resumeSession.hasSandboxedTools : false;
    let hasMultiAgentZeroTrust = resumeSession ? resumeSession.hasMultiAgentZeroTrust : false;
    let hasVectorAcl = resumeSession ? resumeSession.hasVectorAcl : false;
    let usesAutonomousTools = resumeSession ? resumeSession.usesAutonomousTools : false;
    let usesMcpServers = resumeSession ? resumeSession.usesMcpServers : false;
    let hasAdversarialDefense = resumeSession ? resumeSession.hasAdversarialDefense : false;
    let hasBiasTesting = resumeSession ? resumeSession.hasBiasTesting : false;
    let hasC2PASupport = resumeSession ? resumeSession.hasC2PASupport : false;

    if (startIndex === 0) {
      logStream.push(`[${new Date().toLocaleTimeString()}] Starte progressive ${auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'Savant-Inquisitor' : 'Lead-Auditor'} Codebase-Analyse (${files.length} Dateien, ${enabledRules.length} Szenarien)...`);
    } else {
      logStream.push(`[${new Date().toLocaleTimeString()}] Setze pausiertes Audit bei Datei ${startIndex + 1} von ${total} fort...`);
    }

    // Iteriere Datei für Datei
    for (let i = startIndex; i < total; i++) {
      // Prüfe auf Pause
      if (isPausedRef.current) {
        logStream.push(`[${new Date().toLocaleTimeString()}] ⏸️ AUDIT PAUSIERT bei Datei ${i + 1}/${total} (${files[i].path}). Stand gesichert.`);
        const sessionToSave: PausedAuditSession = {
          folderName,
          nextFileIndex: i,
          totalFiles: total,
          accumulatedFindings,
          logStream,
          hasHumanInTheLoop,
          hasContinuousLogging,
          hasEmergencyStop,
          hasDlpPiiScrubbing,
          hasSandboxedTools,
          hasMultiAgentZeroTrust,
          hasVectorAcl,
          usesAutonomousTools,
          usesMcpServers,
          hasAdversarialDefense,
          hasBiasTesting,
          hasC2PASupport,
          timestamp: new Date().toISOString()
        };
        setPausedAuditSession(sessionToSave);
        try {
          localStorage.setItem('code_audit_paused_session', JSON.stringify(sessionToSave));
        } catch {}
        setIsAuditPaused(true);
        setIsRunningAudit(false);
        setAuditProgressMessage(`Audit pausiert bei Datei ${i + 1} von ${total}.`);
        return;
      }

      // Prüfe auf Abbruch
      if (isCancelledRef.current) {
        logStream.push(`[${new Date().toLocaleTimeString()}] ⏹️ AUDIT ABGEBROCHEN. Werte bisherige ${accumulatedFindings.length} Befunde aus.`);
        break;
      }

      const f = files[i];
      const percent = Math.round(((i + 1) / total) * 100);
      setAuditProgressPercent(percent);
      setAuditProgressCurrentFile(f.path);
      setAuditProgressCurrentStep({ current: i + 1, total });
      setAuditProgressMessage(`Analysiere Datei ${i + 1}/${total}: ${f.path} (${f.linesCount} LOC)...`);

      // Heuristik & Regex Checks auf diese Datei
      const lines = f.content.split('\n');
      for (const s of enabledRules) {
        // Prüfe ob bereits für dieses Szenario ein Befund in dieser Datei existiert
        if (accumulatedFindings.some(af => af.matchedControlKey === s.id && af.codeEvidence?.filePath === f.path)) {
          continue;
        }

        let triggered = false;
        let evidence: { path: string; line: number; snippet: string } | null = null;
        let positiveEvidence: { path: string; line: number; snippet: string } | null = null;

        for (let lIdx = 0; lIdx < lines.length; lIdx++) {
          const line = lines[lIdx];
          const lower = line.toLowerCase();
          const lineNum = lIdx + 1;

          // Kontrollen prüfen
          if (s.id === 'scen_hitl_mandatory') {
            if (lower.includes('human_in_the_loop') || lower.includes('require_approval') || lower.includes('ask_user_confirmation') || lower.includes('userconfirmed')) {
              hasHumanInTheLoop = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('exec(') || lower.includes('eval(') || lower.includes('db.delete') || lower.includes('fs.unlink')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_audit_logging_worm') {
            if (lower.includes('logger.') || lower.includes('winston') || lower.includes('pino') || lower.includes('audit_log') || lower.includes('worm_log')) {
              hasContinuousLogging = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_circuit_breaker') {
            if (lower.includes('killswitch') || lower.includes('abortcontroller') || lower.includes('max_iterations') || lower.includes('emergency_stop')) {
              hasEmergencyStop = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('while(true)') || lower.includes('while (true)') || lower.includes('for (;;)') || (lower.includes('while') && !lower.includes('max'))) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_pii_scrubbing') {
            if (lower.includes('presidio') || lower.includes('anonymiz') || lower.includes('mask_pii') || lower.includes('dlp')) {
              hasDlpPiiScrubbing = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(line) && !line.includes('example.com') && !line.includes('@types') && !line.includes('import')) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_hardcoded_secrets') {
            if (/(sk-[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z-_]{35}|AKIA[0-9A-Z]{16}|ghp_[a-zA-Z0-9]{20,})/.test(line)) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim().replace(/(.{6}).+(.{4})/, '$1********$2') };
            }
          }

          if (s.id === 'scen_schrems_ii_us_transfer') {
            if (lower.includes('eu_proxy') || lower.includes('data_residency') || lower.includes('eu-central-1') || lower.includes('eu-west-1') || lower.includes('sovereign_cloud')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('api.openai.com') || lower.includes('api.anthropic.com') || lower.includes('api.cohere.ai')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_vector_rtbf') {
            if (lower.includes('delete_by_user_id') || lower.includes('delete_by_id') || lower.includes('purge_user') || lower.includes('vector.delete') || lower.includes('collection.delete')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('pinecone') || lower.includes('qdrant') || lower.includes('chroma') || lower.includes('weaviate') || lower.includes('upsert(')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art9_sensitive_categories') {
            if (lower.includes('art9_consent') || lower.includes('explicit_consent') || lower.includes('patient_consent') || lower.includes('biometric_consent')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('medical_record') || lower.includes('diagnosis') || lower.includes('biometric') || lower.includes('race') || lower.includes('religion') || lower.includes('sexual_orientation') || lower.includes('health_status')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_telemetry_silent_tracking') {
            if (lower.includes('consentchecked') || lower.includes('cookie_consent') || lower.includes('opt_in_consent') || lower.includes('user_has_consented')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('posthog.') || lower.includes('mixpanel.') || lower.includes('hotjar.') || lower.includes('analytics.track')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_prompt_data_retention') {
            if (lower.includes('training_opt_out: true') || lower.includes('store: false') || lower.includes('zero_retention')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('openai.chat.completions') || lower.includes('anthropic.messages.create')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art15_data_subject_access') {
            if (lower.includes('export_user_data') || lower.includes('get_user_chat_history') || lower.includes('data_portability')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art22_automated_decision_making') {
            if (lower.includes('human_review_required') || lower.includes('manual_override') || lower.includes('human_in_the_loop')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('credit_score') || lower.includes('hiring_decision') || lower.includes('reject_applicant') || lower.includes('auto_terminate') || lower.includes('ban_user')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art5_data_minimization_dump') {
            if ((lower.includes('select * from') || lower.includes('json.stringify(user)') || lower.includes('dump_all_columns')) && (lower.includes('prompt') || lower.includes('system_message'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_bdsg26_employee_surveillance') {
            if (lower.includes('works_council_approval') || lower.includes('betriebsvereinbarung')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('keystroke_log') || lower.includes('employee_activity') || lower.includes('productivity_score') || lower.includes('idle_time_tracker')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art32_unencrypted_vector_stores') {
            if (lower.includes('tls: true') || lower.includes('rediss://') || lower.includes('ssl=true') || lower.includes('encryption_at_rest')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('redis://') || lower.includes('tls: false') || lower.includes('ssl=false') || lower.includes('unencrypted')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_art5_purpose_limitation_breach') {
            if (lower.includes('train_on_user_tickets') || lower.includes('support_chats_to_dataset') || lower.includes('secondary_use_training')) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_owasp_llm01_injection') {
            if (lower.includes('sanitize') || lower.includes('guardrail') || lower.includes('llama_guard')) {
              hasAdversarialDefense = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((line.includes('${') || line.includes('f"') || line.includes('f\'')) && (lower.includes('prompt') || lower.includes('system_instruction') || lower.includes('input')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_owasp_llm02_insecure_output') {
            if (lower.includes('eval(') || lower.includes('exec(') || lower.includes('dangerouslysetinnerhtml')) {
              usesAutonomousTools = true;
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_owasp_llm06_excessive_agency') {
            if (lower.includes('microvm') || lower.includes('sandbox') || lower.includes('docker_runner') || lower.includes('nsjail')) {
              hasSandboxedTools = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('subprocess.') || lower.includes('child_process') || lower.includes('os.system')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_owasp_llm08_vector_rag_bleed') {
            if (lower.includes('tenant_id') || lower.includes('vector_acl') || lower.includes('acl_filter') || lower.includes('tenant_isolation')) {
              hasVectorAcl = true;
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('similarity_search') || lower.includes('vector_search') || lower.includes('pinecone') || lower.includes('qdrant')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_sast_cwe89_sql_injection') {
            if ((lower.includes('select ') || lower.includes('insert into') || lower.includes('delete from')) && (line.includes('${') || line.includes(' + ') || line.includes('f"'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_sast_cwe918_ssrf') {
            if ((lower.includes('fetch(') || lower.includes('axios.get') || lower.includes('requests.get')) && (lower.includes('url') || lower.includes('target')) && !lower.includes('allowlist') && !lower.includes('validateurl')) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_sast_cwe22_path_traversal') {
            if ((lower.includes('fs.readfile') || lower.includes('open(') || lower.includes('fs.writefile')) && (line.includes('${') || line.includes('+') || line.includes('path.join(base, user'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_sast_cwe502_deserialization') {
            if (lower.includes('pickle.load') || lower.includes('pickle.loads') || lower.includes('yaml.unsafe_load') || lower.includes('unserialize')) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_sast_cwe79_xss_danger') {
            if (lower.includes('dangerouslysetinnerhtml') || (lower.includes('innerhtml') && !lower.includes('dompurify'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_agentic_mcp_zero_trust') {
            if (lower.includes('mcp') || lower.includes('modelcontextprotocol')) {
              usesMcpServers = true;
            }
          }

          // MLOps
          if (s.id === 'scen_mlops_pickle_weights') {
            if (lower.includes('safetensors') || (lower.includes('torch.load') && lower.includes('weights_only=true'))) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('torch.load') || lower.includes('joblib.load') || lower.includes('pickle.load')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_mlops_huggingface_supply_chain') {
            if (lower.includes('revision=') || lower.includes('trust_remote_code=false')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('from_pretrained(') || lower.includes('pipeline(')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_mlops_train_test_contamination') {
            if (lower.includes('train_test_split') || lower.includes('cross_val_score') || lower.includes('kfold') || lower.includes('validation_split')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_mlops_eval_harness_missing') {
            if (lower.includes('wandb') || lower.includes('mlflow') || lower.includes('tensorboard') || lower.includes('evaluate(') || lower.includes('early_stopping')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_mlops_catastrophic_forgetting') {
            if (lower.includes('anchor_loss') || lower.includes('replay_buffer') || lower.includes('ewc') || lower.includes('lora_dropout')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          // NIS-2 & CRA
          if (s.id === 'scen_cra_sbom_vulnerability_disclosure') {
            if (lower.includes('cyclonedx') || lower.includes('spdx') || lower.includes('trivy') || lower.includes('snyk') || lower.includes('grype') || lower.includes('sbom')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_nis2_incident_reporting_24h') {
            if (lower.includes('incident_handler') || lower.includes('pagerduty') || lower.includes('alert_security_team') || lower.includes('bsi_reporting')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_pypi_npm_typosquatting_unpinned') {
            if (f.path.includes('package.json') || f.path.includes('requirements.txt') || f.path.includes('pyproject.toml')) {
              if (line.includes('"*"') || line.includes("'*'") || (line.includes('==') && line.includes('latest'))) {
                triggered = true;
                evidence = { path: f.path, line: lineNum, snippet: line.trim() };
              }
            }
          }

          if (s.id === 'scen_docker_root_gpu_privilege') {
            if (f.path.toLowerCase().includes('docker') || f.path.toLowerCase().includes('containerfile')) {
              if (lower.includes('user root') || lower.includes('privileged: true') || lower.includes('docker.sock')) {
                triggered = true;
                evidence = { path: f.path, line: lineNum, snippet: line.trim() };
              }
            }
          }

          // Exploits
          if (s.id === 'scen_memory_poisoning_agentic') {
            if (lower.includes('guardrail') || lower.includes('sanitize_memory') || lower.includes('validate_history')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('memory.save') || lower.includes('checkpointer') || lower.includes('add_messages') || lower.includes('redis.set(\'session_')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_indirect_prompt_injection_parsers') {
            if (lower.includes('strip_invisible') || lower.includes('sanitize_document_text') || lower.includes('remove_zero_width')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('pypdf') || lower.includes('pdfplumber') || lower.includes('extract_text') || lower.includes('read_pdf')) && (lower.includes('prompt') || lower.includes('f"') || lower.includes('${')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_cross_session_context_bleed') {
            if ((lower.includes('global chat_history') || lower.includes('static instance') || lower.includes('window.sharedagent')) && (lower.includes('session') || lower.includes('history'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_error_stacktrace_system_prompt_leak') {
            if ((lower.includes('res.status(500).json(') || lower.includes('res.send(e.message)') || lower.includes('res.send(err)')) && (lower.includes('prompt') || lower.includes('llm') || lower.includes('ai'))) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (s.id === 'scen_unbounded_agentic_financial_agency') {
            if (lower.includes('2fa_required') || lower.includes('require_dual_control') || lower.includes('require_human_payment_approval')) {
              positiveEvidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
            if ((lower.includes('stripe.charges.create') || lower.includes('stripe.paymentintents.create') || lower.includes('transfer_funds') || lower.includes('execute_trade')) && !positiveEvidence) {
              triggered = true;
              evidence = { path: f.path, line: lineNum, snippet: line.trim() };
            }
          }

          if (positiveEvidence && !triggered) break;
        }

        if (triggered && evidence) {
          const guide = getRemediationGuide(s.id, s.title, s.standardRef);
          accumulatedFindings.push({
            id: `FIND-${s.id}-${accumulatedFindings.length + 1}`,
            frameworkId: s.categoryKey,
            frameworkName: s.categoryTitle,
            clauseId: s.badge,
            cweOrArticle: s.standardRef,
            severity: s.severityIfFailed,
            title: s.title,
            plainLanguageExplanation: s.description,
            auditorRoast: auditorIntensityMode === 'SAVANT_INQUISITOR' ? s.auditorRoast : undefined,
            technicalRemediation: `Beheben Sie den Verstoß gemäß ${s.standardRef}.`,
            codeEvidence: {
              filePath: evidence.path,
              lineStart: evidence.line,
              codeSnippet: evidence.snippet
            },
            matchedControlKey: s.id,
            suggestedValue: false,
            remediationCodeDiff: {
              vulnerableCode: guide.codeDiff.vulnerableCode,
              hardenedCode: guide.codeDiff.hardenedCode,
              explanation: guide.codeDiff.explanation,
              language: guide.codeDiff.language
            },
            remediationSteps: guide.remediationSteps,
            tomsRecommended: guide.tomsRecommended,
            complianceImpact: guide.complianceImpact,
            estimatedFixTime: guide.estimatedFixTime
          });
          logStream.push(`[!] BEFUND: ${s.title} in ${evidence.path}:${evidence.line}`);
        }
      }

      // Update Live Befund-Zähler
      setAuditBlockersFoundLive(accumulatedFindings.filter(f => f.severity === 'BLOCKER').length);
      setAuditWarningsFoundLive(accumulatedFindings.filter(f => f.severity === 'WARNING').length);

      // Kurzes Yield für flüssige UI / Animation
      await new Promise(r => setTimeout(r, 45));
    }

    // Abschlussberechnung
    const blockerCount = accumulatedFindings.filter(f => f.severity === 'BLOCKER').length;
    const warningCount = accumulatedFindings.filter(f => f.severity === 'WARNING').length;
    const compliantCount = accumulatedFindings.filter(f => f.severity === 'COMPLIANT').length;

    let score = 100 - (blockerCount * 22) - (warningCount * 8);
    score = Math.max(5, Math.min(100, Math.round(score)));

    const extractedManifest: Partial<AIProjectManifest> = {
      id: `scan-${folderName.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'codebase'}-${Date.now().toString().slice(-4)}`,
      name: folderName.replace(/^[/\\]+/, '') || 'Gescannte Codebase',
      version: '1.0.0-audited',
      tagline: `Gnadenlos auditiert mit ${enabledRules.length} Szenarien (${files.length} Dateien)`,
      category: usesAutonomousTools ? 'AGENTIC_WORKFLOW' : 'RAG_ENTERPRISE',
      intendedPurpose: `KI-System aus lokalem Repository (${folderName})`,
      operationalDomain: 'Produktivbetrieb',
      deploymentModel: 'ON_PREMISE',
      technicalSpecs: {
        modelArchitecture: usesMcpServers ? 'Agentic Tool Architecture (MCP)' : 'Transformer / Inferenz-Pipeline',
        inputModality: ['Text-Prompts'],
        outputType: 'Text / Aktionen',
        isBiometricProcessing: false,
        hasRemoteIdentification: false,
        processesSensitiveData: hasDlpPiiScrubbing,
        syntheticMediaInvolved: false,
        usesAutonomousTools,
        usesMultiAgentNetwork: hasMultiAgentZeroTrust,
        usesMcpServers
      },
      declaredControls: {
        hasHumanInTheLoop,
        hasContinuousLogging,
        hasAdversarialDefense,
        hasBiasTesting,
        hasC2PASupport,
        hasEmergencyStop,
        hasDlpPiiScrubbing,
        hasSandboxedTools,
        hasMultiAgentZeroTrust,
        hasVectorAclAndTenantIsolation: hasVectorAcl,
        hasEgressFilter: false
      },
      knownLimitations: [`Gnadenlose Savant-Prüfung nach ${enabledRules.length} Einzel-Szenarien durchgeführt`],
      falsePositiveImpact: 'Niedrig'
    };

    logStream.push(`[${new Date().toLocaleTimeString()}] Savant-Audit abgeschlossen: Score ${score}%, ${blockerCount} Blocker, ${warningCount} Warnungen.`);

    const finalResult: CodeAuditRunResult = {
      timestamp: new Date().toISOString(),
      projectFolderName: folderName,
      filesIndexedCount: files.length,
      filesAnalyzedCount: files.length,
      totalLinesScanned: files.reduce((acc, f) => acc + f.linesCount, 0),
      modelUsed: auditorIntensityMode === 'SAVANT_INQUISITOR' 
        ? 'Savant Inquisitor (Gnadenloser AST- & Szenario-Prüfer)' 
        : 'Strict Professional AST Engine',
      overallScore: score,
      blockerCount,
      warningCount,
      compliantCount,
      activeScenariosCount: enabledRules.length,
      totalScenariosAvailable: scenarios.length,
      auditorIntensityMode: auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'SAVANT_INQUISITOR' : 'STRICT_PROFESSIONAL',
      findings: accumulatedFindings,
      extractedManifest,
      logStream
    };

    setAuditResult(finalResult);
    if (finalResult.findings.length > 0) {
      setSelectedFinding(finalResult.findings[0]);
    }

    // Dauerhafte Speicherung des Projekts & Audit-Snapshots in LocalStorage / Server
    if (finalResult.extractedManifest) {
      onSaveProject(finalResult.extractedManifest as AIProjectManifest);
    }
    try {
      const pId = finalResult.extractedManifest?.id || activeProject?.id || 'default_proj';
      localStorage.setItem(`harmonize_code_audit_result_${pId}`, JSON.stringify(finalResult));
      localStorage.setItem(`harmonize_code_audit_files_${pId}`, JSON.stringify(files));
    } catch (e) {}

    // Pausierten State leeren da erfolgreich beendet
    setPausedAuditSession(null);
    try {
      localStorage.removeItem('code_audit_paused_session');
    } catch {}

    setIsRunningAudit(false);
    setIsAuditPaused(false);
    setAuditProgressMessage('');

    if (onAddLogEvent) {
      onAddLogEvent({
        actor: auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'Böser Savant-Inquisitor' : 'Codebase AI-Scanner',
        actorRole: 'Security & Compliance Lead',
        actionType: 'PROJECT_AUDIT_RUN',
        actionTitle: `Codebase-Scan (${finalResult.modelUsed}) abgeschlossen`,
        targetId: finalResult.extractedManifest?.id || 'code-audit',
        targetTitle: folderName,
        details: `${files.length} Dateien analysiert über ${enabledRules.length} Prüfszenarien. Score: ${finalResult.overallScore}%, ${finalResult.blockerCount} Blocker.`
      });
    }
  };

  // Pause / Resume / Cancel Handler
  const handlePauseAudit = () => {
    isPausedRef.current = true;
    setIsAuditPaused(true);
  };

  const handleResumeAudit = () => {
    if (!pausedAuditSession) {
      runProgressiveLocalAudit(0);
      return;
    }
    runProgressiveLocalAudit(pausedAuditSession.nextFileIndex, pausedAuditSession);
  };

  const handleCancelAudit = () => {
    isCancelledRef.current = true;
  };

  const handleDiscardPausedState = () => {
    setPausedAuditSession(null);
    setIsAuditPaused(false);
    try {
      localStorage.removeItem('code_audit_paused_session');
    } catch {}
  };

  // Audit ausführen (entweder LM Studio oder Offline Heuristik)
  const handleStartAudit = async (mode: 'LM_STUDIO' | 'HEURISTIC_OFFLINE') => {
    if (files.length === 0) return;

    if (mode === 'LM_STUDIO' && connectionStatus.isOnline) {
      setIsRunningAudit(true);
      setIsAuditPaused(false);
      setAuditProgressPercent(25);
      setAuditProgressCurrentFile('Vollständiger Kontext an LM Studio');
      setAuditProgressMessage(
        auditorIntensityMode === 'SAVANT_INQUISITOR'
          ? 'Sende Codebase an LM Studio (Savant-Inquisitor Analyse)...'
          : 'Sende Codebase an LM Studio...'
      );

      try {
        const result = await runLmStudioCodeAudit(
          files,
          {
            ...lmConfig,
            systemPersona: auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'SAVANT_INQUISITOR' : 'LEAD_AUDITOR'
          },
          folderName,
          (msg) => {
            setAuditProgressMessage(msg);
            setAuditProgressPercent(prev => Math.min(prev + 15, 95));
          },
          scenarios
        );

        setAuditProgressPercent(100);
        setAuditResult(result);
        if (result.findings.length > 0) {
          setSelectedFinding(result.findings[0]);
        }

        // Dauerhafte Speicherung des Projekts & Audit-Snapshots in LocalStorage / Server
        if (result.extractedManifest) {
          onSaveProject(result.extractedManifest as AIProjectManifest);
        }
        try {
          const pId = result.extractedManifest?.id || activeProject?.id || 'default_proj';
          localStorage.setItem(`harmonize_code_audit_result_${pId}`, JSON.stringify(result));
          localStorage.setItem(`harmonize_code_audit_files_${pId}`, JSON.stringify(files));
        } catch (e) {}

        if (onAddLogEvent) {
          const activeCount = scenarios.filter(s => s.isEnabled).length;
          onAddLogEvent({
            actor: auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'Böser Savant-Inquisitor' : 'Codebase AI-Scanner',
            actorRole: 'Security & Compliance Lead',
            actionType: 'PROJECT_AUDIT_RUN',
            actionTitle: `Codebase-Scan (${result.modelUsed}) abgeschlossen`,
            targetId: result.extractedManifest?.id || 'code-audit',
            targetTitle: folderName,
            details: `${files.length} Dateien analysiert über ${activeCount} Prüfszenarien. Score: ${result.overallScore}%, ${result.blockerCount} Blocker.`
          });
        }
      } catch (err: any) {
        alert(`Fehler beim LM Studio Audit: ${err.message}`);
      } finally {
        setIsRunningAudit(false);
        setAuditProgressMessage('');
      }
    } else {
      // Standard: Progressiver Offline-Audit mit Pause/Resume
      runProgressiveLocalAudit(0);
    }
  };

  // Projekt in System importieren
  const handleImportAsProject = () => {
    if (!auditResult?.extractedManifest) return;
    const manifest = auditResult.extractedManifest as AIProjectManifest;
    onSaveProject(manifest);
    if (onNavigateToAudit) {
      onNavigateToAudit(manifest.id);
    }
  };

  // Gefilterte Dateiliste für die Übersicht
  const filteredFiles = useMemo(() => {
    if (!fileFilter) return files;
    const q = fileFilter.toLowerCase();
    return files.filter(f => f.path.toLowerCase().includes(q) || f.aiKeywordsFound.some(k => k.toLowerCase().includes(q)));
  }, [files, fileFilter]);

  // Gefilterte Szenarien
  const filteredScenarios = useMemo(() => {
    return scenarios.filter(s => {
      const matchesCategory = scenarioCategoryFilter === 'ALL' || s.categoryKey === scenarioCategoryFilter;
      const q = scenarioSearch.toLowerCase().trim();
      const matchesSearch = !q || 
        s.title.toLowerCase().includes(q) || 
        s.badge.toLowerCase().includes(q) || 
        s.description.toLowerCase().includes(q) ||
        s.standardRef.toLowerCase().includes(q) ||
        s.auditorRoast.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [scenarios, scenarioCategoryFilter, scenarioSearch]);

  const activeScenariosCount = useMemo(() => scenarios.filter(s => s.isEnabled).length, [scenarios]);

  const categoryStats = useMemo(() => {
    const cats: { key: AuditScenarioCategoryKey; title: string; icon: string; count: number; active: number }[] = [
      { key: 'EU_AI_ACT_GOVERNANCE', title: 'EU AI Act & Governance', icon: '🏛️', count: 0, active: 0 },
      { key: 'DSGVO_PRIVACY_FORENSICS', title: 'DSGVO & Privacy Forensics', icon: '🛡️', count: 0, active: 0 },
      { key: 'OWASP_LLM_CYBERSECURITY', title: 'OWASP LLM & AI Security', icon: '🔒', count: 0, active: 0 },
      { key: 'APPSEC_SAST_VULNERABILITIES', title: 'Klassische AppSec & SAST', icon: '⚡', count: 0, active: 0 },
      { key: 'AGENTIC_RESILIENCE_FAILURES', title: 'Agentic Resilience & Failures', icon: '🤖', count: 0, active: 0 },
      { key: 'MLOPS_MODEL_TRAINING_FORENSICS', title: 'MLOps & Model Training Forensik', icon: '🧪', count: 0, active: 0 },
      { key: 'NIS2_CRA_SUPPLY_CHAIN', title: 'NIS-2, CRA & Supply Chain', icon: '📦', count: 0, active: 0 },
      { key: 'ADVANCED_AI_EXPLOITS_FORENSICS', title: 'Advanced AI Exploits & Forensik', icon: '💀', count: 0, active: 0 }
    ];
    scenarios.forEach(s => {
      const c = cats.find(x => x.key === s.categoryKey);
      if (c) {
        c.count++;
        if (s.isEnabled) c.active++;
      }
    });
    return cats;
  }, [scenarios]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header & LM Studio Verbindungs- & Schärfe-Panel (Einheitliches Light-Layout) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-900 shadow-sm space-y-5">
        
        {/* Titel & Badges */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="p-2.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl">
                <FolderSearch className="w-6 h-6" />
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
                    Codebase AI-Audit & LM Studio Deep Scanner
                  </h2>
                  <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-full flex items-center gap-1">
                    <Code2 className="w-3 h-3" />
                    Coder-Instruct Engine
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 rounded-full">
                    {scenarios.length} Prüfszenarien aktiv
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Prüft Quellcode-Repositories direkt über Ihren lokalen LM Studio Server (optimiert für Qwen 2.5 Coder Instruct, DeepSeek Coder & Offline-Heuristik).
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCorsHelp(true)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>CORS-Hilfe</span>
            </button>
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Settings2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Parameter</span>
            </button>
          </div>
        </div>

        {/* 2. Dediziertes Dashboard-Modul: LM Studio Inference-Server & Verbindungs-Test */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Inference-Server Dashboard & Live-Verbindung
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              GET-Endpoint: <code className="text-indigo-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded font-bold">{lmConfig.endpoint.replace(/\/+$/, '')}/models</code>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            
            {/* Spalte 1: URL Eingabe & Presets (7 cols) */}
            <div className="lg:col-span-7 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  LM Studio Server-URL (Endpoint):
                </label>
                <div className="flex items-center gap-1.5 text-[10px] font-mono">
                  <span className="text-slate-500">Presets:</span>
                  {[
                    { label: 'localhost', val: 'http://localhost:1234/v1' },
                    { label: '127.0.0.1', val: 'http://127.0.0.1:1234/v1' },
                    { label: '0.0.0.0', val: 'http://0.0.0.0:1234/v1' }
                  ].map(preset => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setLmConfig(prev => ({ ...prev, endpoint: preset.val }));
                        checkConnection(preset.val);
                      }}
                      className={`px-2 py-0.5 rounded border transition-all cursor-pointer ${
                        lmConfig.endpoint === preset.val
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold shadow-2xs'
                          : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={lmConfig.endpoint}
                  onChange={(e) => setLmConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                  placeholder="http://localhost:1234/v1"
                  className="w-full bg-white border border-slate-300 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                />
              </div>

              {/* Coder-Instruct Schnellwähler */}
              <div className="pt-1.5 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-700 font-bold flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5 text-amber-600" />
                    Coder-Instruct Modell-Profile:
                  </span>
                  <span className="text-[10px] text-indigo-700 font-mono font-medium">
                    (Optimiert für Code-AST & Zero-Hallucination)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {CODER_INSTRUCT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        setLmConfig(prev => ({
                          ...prev,
                          modelId: preset.id,
                          temperature: 0.05,
                          contextBudget: preset.id.includes('32b') ? 16384 : 8192
                        }));
                      }}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                        lmConfig.modelId.toLowerCase().includes(preset.id.toLowerCase())
                          ? 'bg-indigo-100 text-indigo-900 border-indigo-400 font-bold shadow-2xs'
                          : 'bg-white text-slate-700 hover:text-slate-950 border-slate-200'
                      }`}
                      title={`${preset.label} | VRAM: ${preset.vram} | Context: ${preset.context}`}
                    >
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      <span>{preset.id}</span>
                      <span className="text-[9px] px-1 py-0.2 bg-slate-100 rounded text-slate-600 font-sans border border-slate-200">
                        {preset.vram}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Spalte 2: Buttons für Verbindungstest & Schärfe-Probe (5 cols) */}
            <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
              
              {/* PRIMARY 'Test Verbindung' Button */}
              <button
                onClick={() => checkConnection()}
                disabled={connectionStatus.isChecking}
                className="flex-1 min-w-[140px] px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold rounded-xl text-xs transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                title="Sendet einen GET-Request an /v1/models zur Verifizierung"
              >
                {connectionStatus.isChecking ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Prüfe Verbindung...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-indigo-200" />
                    <span>Test Verbindung</span>
                  </>
                )}
              </button>

              {/* Schärfe-Test (Inference Probe) */}
              <button
                onClick={handleRunSharpnessProbe}
                disabled={isProbingSharpness}
                className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black rounded-xl text-xs transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                title="Sendet einen Testprompt an das Modell, um Inferenz, Latenz und Antwortbereitschaft live zu testen"
              >
                <Flame className={`w-3.5 h-3.5 ${isProbingSharpness ? 'animate-bounce text-red-600' : 'text-slate-950'}`} />
                <span>{isProbingSharpness ? 'Prüfe...' : 'Schärfe-Test'}</span>
              </button>

            </div>
          </div>

          {/* 3. VISUELLES FEEDBACK (GRÜN / ROT) */}
          <div className="pt-1">
            {connectionStatus.isOnline ? (
              /* GRÜNES FEEDBACK-PANEL */
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-lg shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-emerald-900 text-xs sm:text-sm">
                        Verbindung erfolgreich! Inference-Server ist ONLINE (200 OK)
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        {connectionStatus.pingMs}ms Latenz
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      Server antwortet regulär. {connectionStatus.availableModels.length} KI-Modell(e) in LM Studio erkannt und einsatzbereit.
                    </p>
                  </div>
                </div>

                {/* Modell-Wähler für Audit */}
                {connectionStatus.availableModels.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-bold text-emerald-900">Aktives Modell:</span>
                    <select
                      value={lmConfig.modelId}
                      onChange={(e) => {
                        const newModel = e.target.value;
                        const isInstruct = isCoderInstructModel(newModel);
                        setLmConfig(prev => ({ 
                          ...prev, 
                          modelId: newModel,
                          temperature: isInstruct ? 0.05 : prev.temperature 
                        }));
                      }}
                      className="bg-white border border-emerald-300 text-slate-900 text-xs font-mono px-3 py-1.5 rounded-lg focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                    >
                      {connectionStatus.availableModels.map(m => (
                        <option key={m} value={m}>
                          {isCoderInstructModel(m) ? `🎯 ${m} (Instruct)` : m}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            ) : (
              /* ROTES FEEDBACK-PANEL */
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 flex flex-col md:flex-row md:items-start justify-between gap-3 animate-in fade-in duration-200">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-rose-100 text-rose-700 border border-rose-300 rounded-lg shrink-0 mt-0.5">
                    <WifiOff className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-rose-900 text-xs sm:text-sm">
                        Inference-Server Offline – Lokaler Scan (Offline-Heuristik) bereit
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-300">
                        Offline
                      </span>
                    </div>
                    <p className="text-[11px] text-rose-800 font-mono">
                      {connectionStatus.error || 'Server unter der angegebenen URL nicht erreichbar. Sie können den Scan sofort offline mit dem Heuristik-Scanner durchführen!'}
                    </p>
                    <p className="text-[11px] text-slate-600 pt-1">
                      <strong>Für LM Studio:</strong> 1. LM Studio öffnen → 2. Tab "Local Server" [⇄] wählen → 3. Server starten & <strong>"Enable CORS"</strong> anhaken.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowCorsHelp(true)}
                  className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 self-start md:self-center flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-rose-700" />
                  <span>CORS-Anleitung</span>
                </button>
              </div>
            )}
          </div>

          {/* Schärfe-Test Live-Ergebnis-Banner (falls ausgeführt) */}
          {sharpnessResult && (
            <div className={`mt-2 p-3.5 rounded-xl border text-xs animate-in slide-in-from-top-1 duration-150 ${
              sharpnessResult.isSharp
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2 mb-2">
                <div className="flex items-center gap-2 font-bold">
                  {sharpnessResult.isSharp ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-900 font-extrabold">
                        Schärfe-Inferenz: ERFOLGREICH & SCHARF
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span className="text-rose-900 font-extrabold">
                        Schärfe-Inferenz fehlgeschlagen
                      </span>
                    </>
                  )}
                  <span className="text-[10px] text-slate-500 font-mono">
                    (Geprüft um {sharpnessResult.testedAt})
                  </span>
                </div>

                {sharpnessResult.isSharp && (
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="px-2 py-0.5 bg-emerald-100 rounded text-emerald-800 border border-emerald-300">
                      ⏱ {sharpnessResult.latencyMs}ms Latenz
                    </span>
                    {sharpnessResult.tokensPerSecond && (
                      <span className="px-2 py-0.5 bg-emerald-100 rounded text-emerald-800 border border-emerald-300">
                        ⚡ {sharpnessResult.tokensPerSecond} Tok/s
                      </span>
                    )}
                    <span className="text-slate-700 font-bold truncate max-w-[180px]">
                      Modell: {sharpnessResult.model}
                    </span>
                  </div>
                )}
              </div>

              {sharpnessResult.isSharp ? (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                    Echte Modell-Antwort (Live-Inferenz):
                  </span>
                  <p className="font-mono text-emerald-900 bg-white p-2.5 rounded-lg border border-emerald-200">
                    "{sharpnessResult.responsePreview}"
                  </p>
                </div>
              ) : (
                <div className="space-y-1 text-rose-900">
                  <p className="font-semibold">{sharpnessResult.error}</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Einstellungen Dropdown */}
        {isSettingsOpen && (
          <div className="pt-2 border-t border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-2 duration-150">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">LM Studio Endpoint:</label>
              <input
                type="text"
                value={lmConfig.endpoint}
                onChange={(e) => setLmConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono"
                placeholder="http://localhost:1234/v1"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Modell ID / Qwen:</label>
              <input
                type="text"
                value={lmConfig.modelId}
                onChange={(e) => setLmConfig(prev => ({ ...prev, modelId: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono"
                placeholder="qwen2.5-coder-14b-instruct"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Context-Budget (Token):</label>
              <select
                value={lmConfig.contextBudget}
                onChange={(e) => setLmConfig(prev => ({ ...prev, contextBudget: Number(e.target.value) }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
              >
                <option value={4096}>4k Token (Kompakt / RAM-sparend)</option>
                <option value={8192}>8k Token (Standard Local Server Limit)</option>
                <option value={16384}>16k Token (Standard für LM Studio)</option>
                <option value={32768}>32k Token (Erweitert für 14B)</option>
                <option value={65536}>64k Token (Für 32B Coder)</option>
                <option value={131072}>128k Token (Full Repository)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Temperatur (Präzision):</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                value={lmConfig.temperature}
                onChange={(e) => setLmConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. CORS & LM Studio Einrichtungs-Hilfe Modal / Callout */}
      {showCorsHelp && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-5 space-y-4 animate-in fade-in duration-150 shadow-sm">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <div className="flex items-center gap-2 text-amber-950 font-black text-sm">
              <Server className="w-5 h-5 text-amber-700" />
              <span>Was ist CORS & wie verbinden Sie LM Studio?</span>
            </div>
            <button
              onClick={() => setShowCorsHelp(false)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-amber-200 text-xs space-y-2 text-slate-800">
            <p className="font-bold text-amber-900">
              💡 Was bedeutet CORS in einfachen Worten?
            </p>
            <p className="leading-relaxed">
              <strong>CORS (Cross-Origin Resource Sharing)</strong> ist eine Schutzfunktion des Internet-Browsers (Chrome, Edge, Firefox). Sie verhindert, dass Webseiten heimlich auf andere Programme oder Netzwerk-Ports auf Ihrem Computer (wie Port 1234 von LM Studio) zugreifen.
            </p>
            <p className="leading-relaxed text-emerald-800 font-semibold bg-emerald-50 p-2 rounded-lg border border-emerald-200">
              🛡️ <strong>Automatisch gelöst:</strong> Unser lokaler Node.js-Backend-Proxy leitet alle Anfragen direkt und 100% offline an LM Studio weiter. Ihr Browser wird also nicht mehr durch CORS blockiert!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
            <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-amber-950 block">1. LM Studio öffnen</span>
              <p>Laden Sie Ihr gewünschtes Modell (z. B. <code>Qwen2.5-Coder-14B-Instruct</code> oder <code>Llama-3.1-8B</code>) in LM Studio.</p>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-amber-950 block">2. Lokalen Server starten</span>
              <p>Gehen Sie im linken Menü auf <strong>Local Server</strong> (<code>&lt;&gt;</code> bzw. <code>⇄</code>) und klicken Sie auf <strong>Start Server</strong> (Port <code>1234</code>).</p>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-amber-950 block">3. Verbindung testen</span>
              <p>Klicken Sie oben auf <strong>„Test Verbindung“</strong>. Sobald der grüne Status erscheint, ist Ihr Modell startklar!</p>
            </div>
          </div>
        </div>
      )}

      {/* PAUSED AUDIT RESUME BANNER */}
      {pausedAuditSession && !isRunningAudit && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-amber-100 border border-amber-300 rounded-xl text-amber-800">
              <Pause className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider px-2 py-0.5 bg-amber-200 text-amber-900 rounded-md">
                  Pausiertes Audit vorhanden
                </span>
                <span className="text-xs text-slate-600 font-medium">
                  Stand: {new Date(pausedAuditSession.timestamp).toLocaleTimeString()} Uhr
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                Projekt: {pausedAuditSession.folderName} ({pausedAuditSession.nextFileIndex} von {pausedAuditSession.totalFiles} Dateien verarbeitet)
              </h4>
              <p className="text-xs text-slate-700 mt-0.5">
                {pausedAuditSession.accumulatedFindings.length} Befunde bisher erfasst ({pausedAuditSession.accumulatedFindings.filter(f => f.severity === 'BLOCKER').length} Blocker).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-center">
            <button
              onClick={handleResumeAudit}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Jetzt Fortsetzen</span>
            </button>
            <button
              onClick={handleDiscardPausedState}
              className="px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-slate-300 hover:border-rose-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Verwerfen</span>
            </button>
          </div>
        </div>
      )}

      {/* 2.5 30 PRÜFSZENARIEN-MATRIX & SAVANT-INQUISITOR STEUERZENTRALE (Light / Clean Layout) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-900 shadow-sm space-y-4">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <span className={`p-2.5 rounded-xl border flex items-center justify-center ${
              auditorIntensityMode === 'SAVANT_INQUISITOR'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
            }`}>
              {auditorIntensityMode === 'SAVANT_INQUISITOR' ? (
                <Skull className="w-6 h-6 animate-pulse text-rose-600" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-indigo-600" />
              )}
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900">
                  Prüfszenarien-Katalog: Savant-Inquisitor Audit-Scanner
                </h3>
                <span className={`px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider rounded-full border ${
                  activeScenariosCount === scenarios.length
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : activeScenariosCount > 0
                      ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                  {activeScenariosCount} von {scenarios.length} Szenarien aktiv
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Steuern Sie mit den Checkboxen exakt, nach welchen EU AI Act, DSGVO, OWASP Top 10, AppSec & MLOps-Training-Verstößen gesucht wird.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsScenariosPanelOpen(!isScenariosPanelOpen)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isScenariosPanelOpen ? 'Matrix einklappen' : 'Matrix öffnen'}</span>
              {isScenariosPanelOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {isScenariosPanelOpen && (
          <div className="space-y-4 animate-in fade-in duration-200">
            
            {/* Persona Switcher & Schnell-Presets Bar */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              
              {/* Persona Switcher (Links) */}
              <div className="xl:col-span-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    <span>Auditor-Schärfe & Persona:</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setAuditorIntensityMode('SAVANT_INQUISITOR')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      auditorIntensityMode === 'SAVANT_INQUISITOR'
                        ? 'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-300'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs text-rose-800">
                      <Skull className="w-3.5 h-3.5" />
                      <span>Böser Savant-Inquisitor</span>
                    </div>
                    <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                      Gnadenloser Roast, Savant-Detailfokus, schlägt keine Ausreden durch.
                    </p>
                  </button>

                  <button
                    onClick={() => setAuditorIntensityMode('STRICT_PROFESSIONAL')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      auditorIntensityMode === 'STRICT_PROFESSIONAL'
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950 ring-2 ring-indigo-300'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs text-indigo-800">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Strenger Lead-Auditor</span>
                    </div>
                    <p className="text-[10px] text-slate-600 mt-1 line-clamp-2 leading-tight">
                      Formal, sachlich & normenkonform nach DIN/ISO & EU AI Act.
                    </p>
                  </button>
                </div>
              </div>

              {/* Schnell-Presets (Rechts) */}
              <div className="xl:col-span-7 space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Schnell-Presets für Szenarien:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleApplyPreset('ALL_ON')}
                    className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                  >
                    <span>🔥 Alle {scenarios.length} an (Ultra-Hardcore)</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('EU_AI_ACT')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>🏛️ Nur EU AI Act</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('DSGVO')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>🛡️ Nur DSGVO</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('OWASP')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>🔒 Nur OWASP LLM</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('APPSEC')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-cyan-800 border border-cyan-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>⚡ Nur AppSec/SAST</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('AGENTIC')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-purple-800 border border-purple-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>🤖 Nur Agentic/MCP</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('MLOPS')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-rose-800 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>🧪 Nur MLOps</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('NIS2')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-blue-800 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>📦 Nur NIS-2/CRA</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('EXPLOITS')}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-red-800 border border-red-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>💀 Nur Deep Exploits</span>
                  </button>
                  <button
                    onClick={() => handleApplyPreset('ALL_OFF')}
                    className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>✕ Alle abwählen</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Filter-Tabs & Suche */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              
              {/* Kategorie-Pills */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setScenarioCategoryFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    scenarioCategoryFilter === 'ALL'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Alle ({scenarios.length})
                </button>
                {categoryStats.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => setScenarioCategoryFilter(cat.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      scenarioCategoryFilter === cat.key
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="hidden md:inline">{cat.title.split(' ')[0]}</span>
                    <span className="text-[10px] font-mono px-1 py-0.2 bg-white rounded text-slate-800 border border-slate-200">
                      {cat.active}/{cat.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Suchleiste */}
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={scenarioSearch}
                  onChange={(e) => setScenarioSearch(e.target.value)}
                  placeholder="Szenario durchsuchen..."
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

            </div>

            {/* Szenarien-Karten Matrix (Light Layout) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
              {filteredScenarios.map((scenario) => {
                const isExpanded = expandedScenarioId === scenario.id;
                return (
                  <div
                    key={scenario.id}
                    className={`p-3.5 rounded-xl border text-xs transition-all flex flex-col justify-between space-y-2 ${
                      scenario.isEnabled
                        ? auditorIntensityMode === 'SAVANT_INQUISITOR'
                          ? 'bg-rose-50/40 border-rose-300 shadow-2xs ring-1 ring-rose-200'
                          : 'bg-indigo-50/40 border-indigo-300 shadow-2xs ring-1 ring-indigo-200'
                        : 'bg-white border-slate-200 opacity-60 hover:opacity-90'
                    }`}
                  >
                    {/* Top Row: Checkbox + Title + Badges */}
                    <div className="flex items-start gap-2.5">
                      <button
                        onClick={() => handleToggleScenario(scenario.id)}
                        className={`mt-0.5 p-1 rounded-md transition-all cursor-pointer shrink-0 ${
                          scenario.isEnabled
                            ? auditorIntensityMode === 'SAVANT_INQUISITOR'
                              ? 'bg-rose-600 text-white'
                              : 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-400 hover:text-slate-600 border border-slate-200'
                        }`}
                        title={scenario.isEnabled ? 'Szenario deaktivieren' : 'Szenario aktivieren'}
                      >
                        {scenario.isEnabled ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                            {scenario.standardRef}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border ${
                            scenario.severityIfFailed === 'BLOCKER'
                              ? 'bg-rose-100 text-rose-800 border-rose-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                            {scenario.severityIfFailed === 'BLOCKER' ? '✕ Blocker' : '⚠ Warnung'}
                          </span>
                        </div>

                        <h4 
                          onClick={() => handleToggleScenario(scenario.id)}
                          className="font-bold text-slate-900 text-xs cursor-pointer hover:text-indigo-600 transition-colors"
                        >
                          {scenario.title}
                        </h4>

                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {scenario.description}
                        </p>
                      </div>
                    </div>

                    {/* Savant Roast Zitat Box (Expandable / Inline) */}
                    <div className="pt-2 border-t border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500 font-mono truncate max-w-[280px]">
                          🔍 <strong className="text-slate-700">Fahndet nach:</strong> {scenario.detectionLogic.slice(0, 45)}...
                        </span>
                        <button
                          onClick={() => setExpandedScenarioId(isExpanded ? null : scenario.id)}
                          className="text-rose-700 hover:text-rose-900 font-bold flex items-center gap-0.5 cursor-pointer shrink-0"
                        >
                          <span>{isExpanded ? 'Roast minimieren' : 'Savant-Roast zeigen'}</span>
                          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-lg text-[11px] text-rose-950 italic space-y-1 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1 font-bold text-rose-800 not-italic text-[10px]">
                            <Skull className="w-3 h-3" />
                            <span>Inquisitor-Beurteilung:</span>
                          </div>
                          <p>"{scenario.auditorRoast}"</p>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

            {filteredScenarios.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs bg-slate-50 rounded-xl border border-slate-200">
                Keine Szenarien für den aktuellen Filter gefunden.
              </div>
            )}

          </div>
        )}

      </div>

      {/* 3. DUMMYDATEN-STEUERUNG & WORKSPACE-HUB */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl border shrink-0 ${
            files.length === 0 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
              : 'bg-amber-50 text-amber-700 border-amber-300'
          }`}>
            {files.length === 0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <Info className="w-5 h-5 text-amber-600" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs text-slate-900">
                {files.length === 0 
                  ? 'Workspace ist sauber (0 Dummydaten • Bereit für Ihren Code)'
                  : `Workspace enthält ${files.length} Dateien (${files.reduce((a, b) => a + b.linesCount, 0)} Zeilen)`}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                files.length === 0
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {files.length === 0 ? 'Keine Dummydaten' : 'Code geladen'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {files.length === 0
                ? 'Klicken Sie auf „Lokalen Projektordner auswählen“ oder „Dateien hochladen“, um Ihren echten Code zu prüfen.'
                : 'Sie können die Dummydaten jederzeit mit einem Klick restlos entfernen oder Ihre eigenen Dateien hinzufügen.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {files.length > 0 && (
            <button
              onClick={handleClearWorkspace}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Entfernt alle Beispieldateien und setzt den Audit-Workspace zurück"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Dummydaten restlos leeren (0 Dateien)</span>
            </button>
          )}

          <button
            onClick={handleLoadSampleFiles}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Lädt 4 Beispieldateien inkl. PyTorch-Training & Agentic Workflow zum Testen"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Demo-Codebase laden (Inkl. PyTorch)</span>
          </button>
        </div>
      </div>

      {/* 2.6 PRÜF- & SYSTEM-PROMPTS DRAWER (Ausgelagert in /src/data/auditPrompts.ts) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-900 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl border flex items-center justify-center bg-purple-50 text-purple-700 border-purple-200">
              <Terminal className="w-6 h-6 text-purple-600" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900">
                  Prüf- & System-Prompts für LLM / LM Studio
                </h3>
                <span className="px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider rounded-full border bg-purple-100 text-purple-800 border-purple-300">
                  {AUDIT_PROMPT_TEMPLATES.length} Vorlagen verfügbar
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Vollständige Prompt-Bibliothek (Persona, Szenarien-Suites & Output-Schema) für LM Studio, CLI oder manuelle Inferenz.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAllPrompts}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedPromptId === 'ALL_PROMPTS' ? 'Alle kopiert! ✓' : 'Alle Prompts kopieren'}</span>
            </button>
            <button
              onClick={() => setIsPromptsDrawerOpen(!isPromptsDrawerOpen)}
              className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border border-purple-200"
            >
              <Sliders className="w-3.5 h-3.5 text-purple-700" />
              <span>{isPromptsDrawerOpen ? 'Prompts einklappen' : 'Prompts anzeigen'}</span>
              {isPromptsDrawerOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {isPromptsDrawerOpen && (
          <div className="space-y-4 animate-in fade-in duration-200 pt-2">
            {/* Filter & Suche Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-black text-slate-600 mr-2 flex items-center gap-1">
                  <Filter className="w-3 h-3" />
                  <span>Kategorie:</span>
                </span>
                {[
                  { key: 'ALL', label: 'Alle' },
                  { key: 'SYSTEM_PERSONA', label: 'System & Persona' },
                  { key: 'SCENARIO_SUITE', label: 'Szenarien-Suites' },
                  { key: 'OUTPUT_SCHEMA', label: 'JSON Schema' }
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setPromptCategoryFilter(tab.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      promptCategoryFilter === tab.key
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={promptSearch}
                  onChange={(e) => setPromptSearch(e.target.value)}
                  placeholder="Prompt durchsuchen..."
                  className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-2.5 py-1 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Prompts Cards Grid */}
            <div className="grid grid-cols-1 gap-4">
              {AUDIT_PROMPT_TEMPLATES
                .filter(p => promptCategoryFilter === 'ALL' || p.category === promptCategoryFilter)
                .filter(p => !promptSearch || p.title.toLowerCase().includes(promptSearch.toLowerCase()) || p.description.toLowerCase().includes(promptSearch.toLowerCase()) || p.promptText.toLowerCase().includes(promptSearch.toLowerCase()))
                .map(prompt => (
                  <div key={prompt.id} className="border border-slate-200 rounded-xl bg-slate-50/50 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-black text-slate-900">{prompt.title}</h4>
                          <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded bg-purple-100 text-purple-800 border border-purple-200">
                            {prompt.category}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-bold text-slate-600 rounded bg-slate-200">
                            Ziel: {prompt.modelTarget}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{prompt.description}</p>
                      </div>

                      <button
                        onClick={() => handleCopyPromptText(prompt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-center cursor-pointer ${
                          copiedPromptId === prompt.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white hover:bg-purple-50 text-purple-700 border border-purple-200'
                        }`}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedPromptId === prompt.id ? 'Kopiert! ✓' : 'Kopieren'}</span>
                      </button>
                    </div>

                    {/* Monospace Prompt Preview Container */}
                    <div className="relative">
                      <pre className="p-3.5 bg-slate-900 text-slate-100 text-xs font-mono rounded-xl overflow-x-auto max-h-56 leading-relaxed whitespace-pre-wrap selection:bg-purple-500 selection:text-white border border-slate-800">
                        {prompt.promptText}
                      </pre>
                    </div>

                    {/* Parameters Footer */}
                    {prompt.parameters && prompt.parameters.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700">Ersetzbare Variablen:</span>
                        {prompt.parameters.map(v => (
                          <code key={v} className="bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono text-[10px]">
                            {v}
                          </code>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. Ordner-Auswahl & Repository-Aktionen */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Linke Box: Ordner wählen & Schnell-Aktionen */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FolderUp className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900">Quellcode-Ordner / Dateien</h3>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
              {files.length} Dateien
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Projekt- / Ordnername:</label>
              <input
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                className="w-full text-xs font-bold p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900"
                placeholder="Name des KI-Repositories"
              />
            </div>

            {/* Hidden Folder Picker Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleDirectorySelect}
              // @ts-ignore
              webkitdirectory=""
              directory=""
              multiple
              className="hidden"
            />

            {/* Hidden Single/Multiple Files Input */}
            <input
              type="file"
              ref={singleFileInputRef}
              onChange={handleIndividualFilesSelect}
              multiple
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoadingFiles}
                className="w-full py-3 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-2 border-dashed border-indigo-300 hover:border-indigo-400 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
              >
                <FolderSearch className="w-4 h-4 text-indigo-600" />
                <span>{isLoadingFiles ? 'Lese ein...' : 'Ordner scannen'}</span>
              </button>

              <button
                onClick={() => singleFileInputRef.current?.click()}
                disabled={isLoadingFiles}
                className="w-full py-3 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
              >
                <Upload className="w-4 h-4 text-slate-600" />
                <span>Dateien wählen</span>
              </button>
            </div>

            {/* Universal Polyglot Badge */}
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                <Globe2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Universal Polyglot & MLOps Scanner</span>
              </div>
              <p className="text-slate-600 leading-tight text-[10px]">
                Erkennt & prüft alle Programmiersprachen (Python, PyTorch, TS/JS, Rust, Go, C/C++, C#, Java, PHP, Ruby, Shell, SQL u.v.m.) automatisch.
              </p>
            </div>
          </div>

          {/* Audit Start Buttons */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <button
              onClick={() => handleStartAudit('LM_STUDIO')}
              disabled={isRunningAudit || files.length === 0 || activeScenariosCount === 0}
              className={`w-full py-3 px-4 disabled:opacity-50 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm ${
                auditorIntensityMode === 'SAVANT_INQUISITOR'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-900/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-900/20'
              }`}
            >
              {auditorIntensityMode === 'SAVANT_INQUISITOR' ? (
                <Skull className="w-4 h-4 text-rose-200 animate-pulse" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-300" />
              )}
              <span>
                {isRunningAudit 
                  ? 'Audit läuft (Qwen Coder)...' 
                  : connectionStatus.isOnline
                    ? `${auditorIntensityMode === 'SAVANT_INQUISITOR' ? '😈 Savant Deep-Audit' : 'Deep-Audit'} (${activeScenariosCount} Szenarien)`
                    : `${auditorIntensityMode === 'SAVANT_INQUISITOR' ? '😈 Savant Deep-Audit' : 'Deep-Audit mit LM Studio'} (${activeScenariosCount} Szenarien)`}
              </span>
            </button>

            <button
              onClick={() => handleStartAudit('HEURISTIC_OFFLINE')}
              disabled={isRunningAudit || files.length === 0 || activeScenariosCount === 0}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sofortiger Heuristik-Scan ({activeScenariosCount} Szenarien • Offline)</span>
            </button>
            {activeScenariosCount === 0 && (
              <p className="text-[10px] text-rose-600 font-bold text-center">
                ⚠ Bitte aktivieren Sie mindestens ein Prüfszenario in der oberen Matrix.
              </p>
            )}
            {files.length === 0 && (
              <p className="text-[10px] text-slate-500 font-medium text-center">
                💡 Wählen Sie einen Quellcode-Ordner oder laden Sie die Demo-Codebase, um den Scan zu starten.
              </p>
            )}
          </div>
        </div>

        {/* Rechte 2 Spalten: Dateiliste & Relevanz-Triage */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900">
                Indexierte Quelldateien & Relevanz-Triage
              </h3>
            </div>
            <div className="w-48">
              <input
                type="text"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder="Dateien filtern..."
                className="w-full text-xs px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Dateiliste */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {filteredFiles.map(file => {
              const isSelected = selectedFileForPreview?.path === file.path;
              return (
                <div
                  key={file.path}
                  onClick={() => setSelectedFileForPreview(file)}
                  className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-400 text-indigo-950 font-semibold shadow-2xs'
                      : 'bg-slate-50/60 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <FileCode2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate font-mono font-bold text-[11px]" title={file.path}>
                        {file.path}
                      </span>
                    </div>
                    {file.aiKeywordsFound.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {file.aiKeywordsFound.map(k => (
                          <span key={k} className="px-1.5 py-0.2 bg-indigo-100/70 text-indigo-800 rounded text-[9px] font-mono font-semibold">
                            {k}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 text-right space-y-0.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      file.relevanceScore >= 80 
                        ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                        : file.relevanceScore >= 50
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-slate-200 text-slate-600'
                    }`}>
                      {file.relevanceScore}/100
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono">
                      {file.linesCount} Zeilen
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Stats Footer */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>
              Gesamt: <strong>{files.reduce((acc, f) => acc + f.linesCount, 0).toLocaleString()} Zeilen</strong> über {files.length} Dateien
            </span>
            <span>
              Hoch-Relevante KI-Dateien: <strong>{files.filter(f => f.relevanceScore >= 70).length}</strong>
            </span>
          </div>
        </div>

      </div>

      {/* 4. Live Progress Bar & Pause / Resume Controller Card */}
      {(isRunningAudit || isAuditPaused) && (
        <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-xl space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border flex items-center justify-center ${
                isAuditPaused
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
              }`}>
                {isAuditPaused ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <RefreshCw className="w-6 h-6 text-indigo-300 animate-spin" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isAuditPaused
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                      : 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                  }`}>
                    {isAuditPaused ? '⏸️ Audit Pausiert' : '⚡ Savant Scan Aktiv'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Datei {auditProgressCurrentStep.current} von {auditProgressCurrentStep.total || files.length}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-white mt-1">
                  {auditProgressMessage || (isAuditPaused ? 'Audit angehalten' : 'Prüfung läuft...')}
                </h4>
              </div>
            </div>

            {/* Action Controls: Pause, Resume, Cancel */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              {isRunningAudit && !isAuditPaused && (
                <button
                  onClick={handlePauseAudit}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pausieren</span>
                </button>
              )}
              {isAuditPaused && (
                <button
                  onClick={handleResumeAudit}
                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Fortsetzen</span>
                </button>
              )}
              <button
                onClick={handleCancelAudit}
                className="px-3 py-2 bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <StopCircle className="w-4 h-4" />
                <span>Abbrechen & Auswerten</span>
              </button>
            </div>
          </div>

          {/* Progress Bar Track */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="truncate max-w-[70%] text-slate-300">
                {auditProgressCurrentFile ? `📄 ${auditProgressCurrentFile}` : 'Vorbereitung...'}
              </span>
              <span className="font-black text-indigo-400">{auditProgressPercent}%</span>
            </div>
            <div className="w-full h-3.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isAuditPaused
                    ? 'bg-amber-400'
                    : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500'
                }`}
                style={{ width: `${Math.max(4, auditProgressPercent)}%` }}
              />
            </div>
          </div>

          {/* Live Metric Tickers */}
          <div className="flex items-center gap-4 text-xs pt-1 border-t border-slate-800 flex-wrap">
            <div className="flex items-center gap-1.5 text-rose-400 font-bold">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{auditBlockersFoundLive} Blocker gefunden</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{auditWarningsFoundLive} Warnungen</span>
            </div>
            <div className="text-slate-400 text-[11px] ml-auto">
              Modus: <span className="text-slate-300 font-mono">{auditorIntensityMode === 'SAVANT_INQUISITOR' ? 'Gnadenloser Savant-Inquisitor' : 'Strict Lead-Auditor'}</span>
            </div>
          </div>
        </div>
      )}

      {/* 5. Audit-Ergebnis-Dashboard */}
      {auditResult && (
        <div className="space-y-6 animate-in slide-in-from-bottom-3 duration-200">
          
          {/* KPI Dashboard Leiste */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Score */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Konformitäts-Score</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-2xl font-black ${
                  auditResult.overallScore >= 80 
                    ? 'text-emerald-600' 
                    : auditResult.overallScore >= 60 
                      ? 'text-amber-600' 
                      : 'text-rose-600'
                }`}>
                  {auditResult.overallScore}%
                </span>
                <span className="text-xs font-semibold text-slate-500">Reifegrad</span>
              </div>
            </div>

            {/* Blocker */}
            <div className="bg-white border border-rose-200 rounded-2xl p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Kritische Blocker</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-rose-700">{auditResult.blockerCount}</span>
                <span className="text-xs font-semibold text-rose-600">Sofortiger Handlungsbedarf</span>
              </div>
            </div>

            {/* Warnungen */}
            <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Warnungen / Gaps</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-700">{auditResult.warningCount}</span>
                <span className="text-xs font-semibold text-amber-600">Verbesserungspotenzial</span>
              </div>
            </div>

            {/* Konform */}
            <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Erfüllte Kontrollen</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-700">{auditResult.compliantCount}</span>
                <span className="text-xs font-semibold text-emerald-600">Nachgewiesen im Code</span>
              </div>
            </div>

            {/* Aktionen Spalte */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 shadow-xs flex flex-col justify-center gap-2">
              <button
                onClick={() => setIsOfficialPdfModalOpen(true)}
                className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                title="Öffnet das offizielle DIN-A4 PDF-Prüfdossier im einheitlichen Unternehmens-Standard (inkl. Deckblatt & Siegel)"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-200" />
                <span>📄 Offizielles DIN-A4 PDF-Dossier</span>
              </button>

              <button
                onClick={() => setIsReportModalOpen(true)}
                className="w-full py-1.5 px-3 bg-white hover:bg-slate-50 text-indigo-900 border border-indigo-200 rounded-xl text-[11px] font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <FileSignature className="w-3.5 h-3.5 text-indigo-600" />
                <span>📑 Dicken Report-Viewer öffnen</span>
              </button>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDownloadMarkdownReport}
                  className="flex-1 py-1 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  title="Markdown-Report (.md) herunterladen"
                >
                  <Download className="w-3 h-3 text-indigo-600" />
                  <span>.md</span>
                </button>
                <button
                  onClick={handleDownloadJsonReport}
                  className="flex-1 py-1 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  title="Vollständige Auditdaten als JSON exportieren"
                >
                  <FileJson className="w-3 h-3 text-emerald-600" />
                  <span>.json</span>
                </button>
                <button
                  onClick={handleDownloadCsvReport}
                  className="flex-1 py-1 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  title="Befunde als CSV für Jira / Excel exportieren"
                >
                  <Table className="w-3 h-3 text-amber-600" />
                  <span>.csv</span>
                </button>
              </div>
            </div>

          </div>

          {/* DEDIZIERTE EXPORT- & COMPLIANCE-LEISTE (Alle Formate auf einen Blick) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-200">
                <Download className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-extrabold text-xs text-slate-900">
                  Audit-Report & Compliance-Export-Hub (Alle Formate)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Laden Sie den vollständigen Prüfbericht in Ihrem gewünschten Zielformat herunter oder übernehmen Sie die Befunde direkt.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsOfficialPdfModalOpen(true)}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-200" />
                <span>📄 DIN-A4 PDF-Dossier</span>
              </button>

              <button
                onClick={() => setIsReportModalOpen(true)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FileSignature className="w-3.5 h-3.5 text-indigo-600" />
                <span>📑 Report-Viewer</span>
              </button>

              <button
                onClick={handleDownloadMarkdownReport}
                className="px-2.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Markdown Dokumentation"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Markdown (.md)</span>
              </button>

              <button
                onClick={handleDownloadJsonReport}
                className="px-2.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Maschinenlesbarer JSON Audit-Export"
              >
                <FileJson className="w-3.5 h-3.5 text-emerald-600" />
                <span>JSON</span>
              </button>

              <button
                onClick={handleDownloadCsvReport}
                className="px-2.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Befund-Tabelle als CSV für Jira / Excel"
              >
                <Table className="w-3.5 h-3.5 text-amber-600" />
                <span>CSV / Jira</span>
              </button>

              <button
                onClick={handleDownloadAibomJson}
                className="px-2.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="AI Bill of Materials Manifest"
              >
                <Boxes className="w-3.5 h-3.5 text-purple-600" />
                <span>AIBOM (.json)</span>
              </button>

              <button
                onClick={handleImportAsProject}
                className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Als Projekt in den Projekt-Manager übernehmen"
              >
                <FolderKanban className="w-3.5 h-3.5 text-indigo-700" />
                <span>Projekt anlegen</span>
              </button>
            </div>
          </div>

          {/* SUB-NAVIGATION FÜR DEDIZIERTE ERGEBNIS-ANSICHTEN */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2.5 flex items-center justify-between gap-3 flex-wrap shadow-md text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setResultsViewMode('SPLIT')}
                className={`px-3.5 py-2 rounded-xl font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                  resultsViewMode === 'SPLIT'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>⚡ Split-Inspector & Remediation</span>
              </button>

              <button
                type="button"
                onClick={() => setResultsViewMode('MATRIX')}
                className={`px-3.5 py-2 rounded-xl font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                  resultsViewMode === 'MATRIX'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Table className="w-4 h-4 text-indigo-400" />
                <span>🗺️ Framework-Mapping Matrix (ISO 42001 & EU AI Act Spalten)</span>
              </button>

              <button
                type="button"
                onClick={() => setResultsViewMode('HEATMAP')}
                className={`px-3.5 py-2 rounded-xl font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                  resultsViewMode === 'HEATMAP'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Flame className="w-4 h-4 text-rose-400" />
                <span>🔥 Audit-Heatmap & Treemap</span>
              </button>

              <button
                type="button"
                onClick={() => setResultsViewMode('DIFF_INSPECTOR')}
                className={`px-3.5 py-2 rounded-xl font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
                  resultsViewMode === 'DIFF_INSPECTOR'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>🔍 Code-Diff Secure-Fix Viewer</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px] px-2">
              <span>{auditResult.findings.length} Befunde gesamt</span>
            </div>
          </div>

          {/* VIEW MODE 1: FRAMEWORK MAPPING MATRIX TABLE (SPALTEN FÜR ISO 42001 & EU AI ACT) */}
          {resultsViewMode === 'MATRIX' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm animate-in fade-in duration-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Table className="w-4 h-4 text-indigo-600" />
                    <span>Regulatorische Framework-Mapping Tabelle</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Automatische Zuordnung aller Risiko-Befunde zu den konkreten Norm-Klauseln von ISO 42001, EU AI Act, OWASP LLM Top 10 und NIST AI RMF.
                  </p>
                </div>
                <div className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200">
                  <span>{auditResult.findings.length} Zugeordnete Klauseln</span>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-200">
                      <th className="py-3 px-3">Status / Risiko</th>
                      <th className="py-3 px-3">Quellcode-Datei & Zeile</th>
                      <th className="py-3 px-3 min-w-[200px]">Risiko-Befund</th>
                      <th className="py-3 px-3 min-w-[180px]">ISO 42001 Klausel</th>
                      <th className="py-3 px-3 min-w-[180px]">EU AI Act Artikel</th>
                      <th className="py-3 px-3 min-w-[140px]">OWASP / NIST Ref</th>
                      <th className="py-3 px-3 text-right">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs font-medium">
                    {auditResult.findings.map(finding => {
                      const map = getFrameworkMapping(finding);
                      return (
                        <tr key={finding.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* Schweregrad */}
                          <td className="py-3 px-3">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border inline-block ${
                              finding.severity === 'BLOCKER'
                                ? 'bg-rose-50 text-rose-800 border-rose-300'
                                : finding.severity === 'WARNING'
                                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            }`}>
                              {finding.severity === 'BLOCKER' ? '✕ Blocker' : finding.severity === 'WARNING' ? '⚠ Warnung' : '✓ Konform'}
                            </span>
                          </td>

                          {/* Quellcode-Datei */}
                          <td className="py-3 px-3 font-mono text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleJumpToCodeExplorer(finding.codeEvidence.filePath, finding.codeEvidence.lineStart)}
                              className="text-indigo-700 hover:text-indigo-900 font-bold flex items-center gap-1 cursor-pointer hover:underline text-left"
                              title="Im Code Explorer öffnen"
                            >
                              <span>📁 {finding.codeEvidence.filePath}{finding.codeEvidence.lineStart ? `:${finding.codeEvidence.lineStart}` : ''}</span>
                            </button>
                          </td>

                          {/* Titel */}
                          <td className="py-3 px-3 space-y-1">
                            <strong className="text-slate-900 font-bold block">{finding.title}</strong>
                            <p className="text-[11px] text-slate-500 line-clamp-2">{finding.plainLanguageExplanation}</p>
                          </td>

                          {/* ISO 42001 Klausel Spalte */}
                          <td className="py-3 px-3">
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200 font-mono text-[11px] font-bold block w-fit">
                                {map.isoClause.shortLabel}
                              </span>
                              <span className="text-[11px] text-slate-700 font-medium block">
                                {map.isoClause.title}
                              </span>
                            </div>
                          </td>

                          {/* EU AI Act Artikel Spalte */}
                          <td className="py-3 px-3">
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-mono text-[11px] font-bold block w-fit">
                                {map.euArticle.shortLabel}
                              </span>
                              <span className="text-[11px] text-slate-700 font-medium block">
                                {map.euArticle.title}
                              </span>
                            </div>
                          </td>

                          {/* OWASP & NIST Ref Spalte */}
                          <td className="py-3 px-3">
                            <div className="space-y-1 font-mono text-[10px]">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-300 font-bold block w-fit">
                                {map.owaspRef.shortLabel}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-900 border border-purple-200 font-bold block w-fit">
                                {map.nistRef.shortLabel}
                              </span>
                            </div>
                          </td>

                          {/* Aktionen */}
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFinding(finding);
                                setResultsViewMode('DIFF_INSPECTOR');
                              }}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-lg font-extrabold text-[11px] transition-all cursor-pointer whitespace-nowrap shadow-2xs"
                            >
                              Code-Fix Diff ➔
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW MODE 2: AUDIT HEATMAP & TREEMAP */}
          {resultsViewMode === 'HEATMAP' && (
            <div className="animate-in fade-in duration-200">
              <AuditHeatmap
                findings={auditResult.findings}
                files={files}
                selectedFileFilter={selectedHeatmapFile}
                onSelectFileFilter={setSelectedHeatmapFile}
                onJumpToCode={handleJumpToCodeExplorer}
              />
            </div>
          )}

          {/* VIEW MODE 3: STAND-ALONE CODE-DIFF-VIEWER */}
          {resultsViewMode === 'DIFF_INSPECTOR' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Finding Selector Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap shadow-xs">
                <div className="flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-indigo-600" />
                  <span className="font-extrabold text-sm text-slate-900">
                    Code-Diff für Befund auswählen:
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {auditResult.findings.map(f => {
                    const isSel = selectedFinding?.id === f.id;
                    return (
                      <button
                        key={f.id}
                        onClick={() => setSelectedFinding(f)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          isSel
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                        }`}
                      >
                        <span className="font-mono mr-1">{f.clauseId}:</span>
                        <span>{f.title.slice(0, 24)}...</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedFinding ? (
                <CodeDiffViewer finding={selectedFinding} onJumpToCode={handleJumpToCodeExplorer} />
              ) : (
                <div className="p-12 text-center text-slate-400">
                  Bitte wählen Sie einen Befund aus.
                </div>
              )}
            </div>
          )}

          {/* VIEW MODE 4: DUAL-PANE SPLIT-INSPECTOR (STANDARD) */}
          {resultsViewMode === 'SPLIT' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200">
              
              {/* Linke Liste: Befunde */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-sm text-slate-900">
                      Ermittelte Befunde ({auditResult.findings.length})
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 font-mono">
                    Modell: {auditResult.modelUsed}
                  </span>
                </div>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {auditResult.findings.map((finding) => {
                    const isSelected = selectedFinding?.id === finding.id;
                    const map = getFrameworkMapping(finding);

                    return (
                      <div
                        key={finding.id}
                        onClick={() => setSelectedFinding(finding)}
                        className={`p-4 rounded-2xl border text-xs cursor-pointer transition-all space-y-2.5 ${
                          isSelected
                            ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-500/20 shadow-xs'
                            : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                            finding.severity === 'BLOCKER'
                              ? 'bg-rose-50 text-rose-800 border-rose-300'
                              : finding.severity === 'WARNING'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          }`}>
                            {finding.severity === 'BLOCKER' ? '✕ Blocker' : finding.severity === 'WARNING' ? '⚠ Warnung' : '✓ Konform'}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500">
                            {finding.frameworkName} • {finding.clauseId}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {finding.title}
                        </h4>

                        {/* MAPPING BADGES (ISO 42001 & EU AI ACT) */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-mono font-bold">
                            {map.isoClause.shortLabel}: {map.isoClause.title.slice(0, 28)}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-mono font-bold">
                            {map.euArticle.shortLabel}: {map.euArticle.title.slice(0, 28)}
                          </span>
                        </div>

                        {finding.auditorRoast && (
                          <div className="p-2 bg-rose-950/90 text-rose-200 border border-rose-600/50 rounded-lg text-[11px] font-mono italic">
                            <span className="text-rose-400 font-bold not-italic">😈 Roast: </span>
                            "{finding.auditorRoast.slice(0, 110)}..."
                          </div>
                        )}

                        <p className="text-slate-600 text-xs line-clamp-2">
                          {finding.plainLanguageExplanation}
                        </p>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJumpToCodeExplorer(finding.codeEvidence.filePath, finding.codeEvidence.lineStart);
                            }}
                            className="font-mono truncate max-w-[240px] hover:text-indigo-600 font-bold flex items-center gap-1 cursor-pointer text-[11px]"
                            title="In Code Explorer anzeigen & Zeilen untersuchen"
                          >
                            <span>📁 {finding.codeEvidence.filePath}{finding.codeEvidence.lineStart ? `:${finding.codeEvidence.lineStart}` : ''}</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJumpToCodeExplorer(finding.codeEvidence.filePath, finding.codeEvidence.lineStart);
                            }}
                            className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                          >
                            <span>Code öffnen</span> <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rechte Box: Code-Evidence-Inspector & Actionable Remediation Hub */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-sm text-slate-900">
                      Sicherheitsbefund & Actionable Ausbesserung
                    </h3>
                  </div>
                  {selectedFinding && selectedFinding.severity !== 'COMPLIANT' && (
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-amber-600" />
                      {selectedFinding.estimatedFixTime || '15-20 Min. Aufwand'}
                    </span>
                  )}
                </div>

                {selectedFinding ? (
                  <div className="space-y-4 flex-1 flex flex-col">
                    
                    {/* Befund-Header */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-indigo-700">
                          {selectedFinding.clauseId}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          {selectedFinding.frameworkName}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900">
                        {selectedFinding.title}
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {selectedFinding.plainLanguageExplanation}
                      </p>
                      {selectedFinding.complianceImpact && (
                        <div className="pt-2 border-t border-slate-200/60 text-[11px] text-indigo-950 font-medium flex items-start gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          <span><strong>Compliance-Impact:</strong> {selectedFinding.complianceImpact}</span>
                        </div>
                      )}
                    </div>

                    {/* Savant Inquisitor Roast Box (falls vorhanden) */}
                    {selectedFinding.auditorRoast && (
                      <div className="p-4 bg-gradient-to-br from-rose-950 via-purple-950 to-slate-950 border-2 border-rose-500/70 rounded-2xl space-y-2 text-white shadow-md">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-rose-300 font-black text-xs uppercase tracking-wider">
                            <Skull className="w-4 h-4 text-rose-400 animate-pulse" />
                            <span>Savant-Inquisitor Urteil & Zynischer Roast:</span>
                          </div>
                          <span className="px-2 py-0.5 bg-rose-500/30 text-rose-200 border border-rose-400/40 rounded-full text-[10px] font-bold">
                            Hyper-Kritisch
                          </span>
                        </div>
                        <p className="text-xs text-rose-100/95 font-mono italic leading-relaxed pl-3 border-l-2 border-rose-400">
                          "{selectedFinding.auditorRoast}"
                        </p>
                      </div>
                    )}

                    {/* Remediation Sub-Navigation Tabs */}
                    <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveRemediationTab('DIFF')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                          activeRemediationTab === 'DIFF'
                            ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/60'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>Code-Fix Diff</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRemediationTab('STEPS')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                          activeRemediationTab === 'STEPS'
                            ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/60'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Reparatur-Leitfaden</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRemediationTab('TOMS')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                          activeRemediationTab === 'TOMS'
                            ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/60'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>TOMs & Architektur</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRemediationTab('EVIDENCE')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                          activeRemediationTab === 'EVIDENCE'
                            ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/60'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Terminal className="w-3.5 h-3.5 text-slate-500" />
                        <span>Fundstelle</span>
                      </button>
                    </div>

                    {/* TAB 1: CODE FIX DIFF (VORHER VS NACHHER) */}
                    {activeRemediationTab === 'DIFF' && (
                      <div className="space-y-3 flex-1 flex flex-col animate-in fade-in duration-150">
                        {selectedFinding.remediationCodeDiff ? (
                          <div className="space-y-3 flex-1 flex flex-col">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                Verifizierter Hardening-Patch ({selectedFinding.remediationCodeDiff.language || 'Code'}):
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyFixCode(selectedFinding.remediationCodeDiff!.hardenedCode, selectedFinding.id)}
                                className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                                  copiedFixSnippet === selectedFinding.id
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                }`}
                              >
                                {copiedFixSnippet === selectedFinding.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Fix kopiert!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Fix-Code kopieren</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Side by side / Stacked Diff */}
                            <div className="space-y-2 flex-1">
                              {/* Verwundbarer Code */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-bold text-rose-700">
                                  <span className="flex items-center gap-1">
                                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                    Verwundbarer / Nicht-konformer Quellcode (Ist-Zustand):
                                  </span>
                                </div>
                                <pre className="p-3 bg-rose-950/90 text-rose-200 border border-rose-700/60 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
                                  <code>{selectedFinding.remediationCodeDiff.vulnerableCode}</code>
                                </pre>
                              </div>

                              {/* Gehärteter Code */}
                              <div className="space-y-1 flex-1 flex flex-col">
                                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
                                  <span className="flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    Gehärteter, regulierungskonformer Ersatzcode (Soll-Zustand):
                                  </span>
                                </div>
                                <pre className="p-3.5 bg-slate-950 text-emerald-300 border-2 border-emerald-500/60 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed flex-1 shadow-inner min-h-[140px]">
                                  <code>{selectedFinding.remediationCodeDiff.hardenedCode}</code>
                                </pre>
                              </div>
                            </div>

                            {/* Erklärung des Fixes */}
                            <div className="p-3 bg-emerald-50/90 border border-emerald-200 rounded-xl text-xs space-y-1 text-emerald-950">
                              <span className="font-bold flex items-center gap-1 text-emerald-900">
                                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                Warum dieser Patch die Lücke schließt:
                              </span>
                              <p className="leading-relaxed">
                                {selectedFinding.remediationCodeDiff.explanation}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500 space-y-1">
                            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                            <p className="font-bold text-slate-700">Kein Code-Diff erforderlich</p>
                            <p>Dieser Befund ist entweder bereits konform oder erfordert organisatorische Maßnahmen.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB 2: SCHRITT-FÜR-SCHRITT ANLEITUNG */}
                    {activeRemediationTab === 'STEPS' && (
                      <div className="space-y-3 flex-1 flex flex-col animate-in fade-in duration-150">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                            Konkreter Entwickler-Leitfaden zur Schließung der Lücke:
                          </span>
                        </div>

                        <div className="space-y-2 flex-1">
                          {(selectedFinding.remediationSteps || [
                            '1. Isolieren Sie die betroffene Code-Stelle im Repository.',
                            '2. Fügen Sie geeignete Validierungs-, Maskierungs- oder Sandboxing-Mechanismen ein.',
                            '3. Führen Sie den lokalen Audit erneut aus, um den Befund grün zu validieren.'
                          ]).map((step, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-xs text-slate-800"
                            >
                              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <p className="leading-relaxed flex-1 font-medium">
                                {step.replace(/^[0-9]+\.\s*/, '')}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Technische Behebung / TOM */}
                        <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-xl text-xs space-y-1 text-indigo-950">
                          <span className="font-bold text-indigo-900 block">Kernempfehlung:</span>
                          <p className="leading-relaxed font-medium">
                            {selectedFinding.technicalRemediation}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* TAB 3: TOMS & ARCHITEKTUR */}
                    {activeRemediationTab === 'TOMS' && (
                      <div className="space-y-3 flex-1 flex flex-col animate-in fade-in duration-150">
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-indigo-600" />
                          Technisch-Organisatorische Maßnahmen (TOMs) für diesen Befund:
                        </div>

                        <div className="space-y-2 flex-1">
                          {(selectedFinding.tomsRecommended || [
                            'TOM-01: Automatisierte Schema-Validierung vor Modell-Inferenz',
                            'TOM-02: Zero-Data-Retention Header bei externen API-Aufrufen',
                            'TOM-03: Revisionssicheres Audit-Logging mit Hash-Integrität'
                          ]).map((tom, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-950"
                            >
                              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <div className="space-y-0.5">
                                <span className="font-bold block">{tom.split(':')[0]}</span>
                                <span className="text-emerald-900">{tom.split(':').slice(1).join(':').trim() || tom}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Standard Ref */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between text-slate-700 font-mono">
                          <span>Regulatorische Referenz:</span>
                          <span className="font-bold text-indigo-700">{selectedFinding.cweOrArticle || selectedFinding.clauseId}</span>
                        </div>
                      </div>
                    )}

                    {/* TAB 4: ORIGINAL FUNDSTELLE / CODE-SNIPPET */}
                    {activeRemediationTab === 'EVIDENCE' && (
                      <div className="space-y-2 flex-1 flex flex-col animate-in fade-in duration-150">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-indigo-50/80 p-2.5 rounded-xl border border-indigo-100">
                          <span className="flex items-center gap-1.5 text-indigo-900">
                            <FileCode2 className="w-4 h-4 text-indigo-600" />
                            <span>Fundstelle im Quellcode:</span>
                          </span>
                          <button
                            onClick={() => handleJumpToCodeExplorer(selectedFinding.codeEvidence.filePath, selectedFinding.codeEvidence.lineStart)}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-extrabold transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                            title="Direkt zu dieser Quellcode-Datei im Code Explorer springen"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                            <span>📁 {selectedFinding.codeEvidence.filePath} {selectedFinding.codeEvidence.lineStart ? `(Zeile ${selectedFinding.codeEvidence.lineStart})` : ''}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <pre className="p-4 bg-slate-950 text-slate-100 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed shadow-inner flex-1 min-h-[160px]">
                          <code>{selectedFinding.codeEvidence.codeSnippet || '// Keine Zeilendetails extrahiert'}</code>
                        </pre>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-400 space-y-2 flex-1 flex flex-col items-center justify-center">
                    <FileCode2 className="w-10 h-10 text-slate-300" />
                    <p className="text-xs font-medium">Wählen Sie links einen Befund aus, um den Code-Nachweis und die Ausbesserungshinweise zu prüfen.</p>
                  </div>
                )}
              </div>

            </div>
          )}
          {/* Revisions-Log Terminal */}
          <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-2xl p-5 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-slate-300 font-bold">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>Audit-Protokoll & LM Studio Execution Stream</span>
              </div>
              <span className="text-[10px] text-slate-400">
                {auditResult.logStream.length} Protokollzeilen
              </span>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1 text-[11px] text-slate-300">
              {auditResult.logStream.map((log, idx) => (
                <div key={idx} className="leading-tight">
                  {log}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 6. DICKER & FETTER AUDIT-REPORT MODAL (VOLLSTÄNDIGES DOSSIER) */}
      {isReportModalOpen && auditResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Header mit Aktionen */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-xl">
                    <FileSignature className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                      Deep Audit-Report & Compliance-Dossier
                    </h3>
                    <p className="text-xs text-slate-300 font-mono">
                      Codebase: <span className="text-amber-300 font-bold">{auditResult.projectFolderName}</span> • {auditResult.filesAnalyzedCount} Dateien • {auditResult.totalLinesScanned.toLocaleString()} LOC
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setIsOfficialPdfModalOpen(true)}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Öffnet das offizielle DIN-A4 PDF-Prüfdossier im einheitlichen Unternehmens-Standard (Punkte 1-6)"
                >
                  <FileText className="w-4 h-4 text-slate-950" />
                  <span>📄 DIN-A4 PDF-Dossier (Punkte 1-6)</span>
                </button>

                <button
                  onClick={handleDownloadMarkdownReport}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Vollständigen Report als Markdown (.md) herunterladen"
                >
                  <Download className="w-4 h-4" />
                  <span>.md Export</span>
                </button>

                <button
                  onClick={handleDownloadJsonReport}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Vollständige Maschinendaten als JSON herunterladen"
                >
                  <FileJson className="w-4 h-4" />
                  <span>.json Export</span>
                </button>

                <button
                  onClick={handleDownloadCsvReport}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Befundtabelle als CSV / Jira Export herunterladen"
                >
                  <Table className="w-4 h-4 text-amber-400" />
                  <span>CSV / Jira</span>
                </button>

                <button
                  onClick={handleCopyReportToClipboard}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                    copiedReport
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                  title="Vollständigen Report in Zwischenablage kopieren"
                >
                  {copiedReport ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedReport ? 'Kopiert!' : 'Kopieren'}</span>
                </button>

                <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  title="Schließen"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Tab Navigation */}
            <div className="px-6 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto py-2 shrink-0">
              {[
                { id: 'executive', label: '1. Executive Summary', icon: Activity },
                { id: 'savant', label: '🔥 Savant-Inquisitor Roast & Szenarien', icon: Flame },
                { id: 'matrix', label: '2. EU AI Act & Standards', icon: ShieldCheck },
                { id: 'toms', label: '3. TOM-Spiegel', icon: Layers },
                { id: 'findings', label: `4. Befunde (${auditResult.findings.length})`, icon: ShieldAlert },
                { id: 'certificate', label: '5. Prüf-Zertifikat', icon: Award },
                { id: 'markdown', label: '6. Roh-Markdown', icon: FileText }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = reportSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setReportSubTab(tab.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80 font-extrabold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Content Scroll Area */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-slate-800 text-xs">
              
              {/* TAB 1: EXECUTIVE SUMMARY */}
              {reportSubTab === 'executive' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  
                  {/* Status Banner */}
                  <div className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    auditResult.blockerCount > 0
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : auditResult.warningCount > 0
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  }`}>
                    <div className="flex items-center gap-3.5">
                      <div className={`p-3 rounded-2xl shrink-0 ${
                        auditResult.blockerCount > 0 ? 'bg-rose-200/80 text-rose-700' : auditResult.warningCount > 0 ? 'bg-amber-200/80 text-amber-700' : 'bg-emerald-200/80 text-emerald-700'
                      }`}>
                        {auditResult.blockerCount > 0 ? <AlertTriangle className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-75">Offizielles Prüfurteil:</span>
                        <h4 className="text-base font-black">
                          {auditResult.blockerCount > 0
                            ? '🔴 KRITISCH – KEINE FREIGABE FÜR PRODUKTIVBETRIEB'
                            : auditResult.warningCount > 0
                              ? '🟡 BEDINGT FREIGEGEBEN (GAPS VOR GO-LIVE SCHLIESSEN)'
                              : '🟢 VOLLSTÄNDIG AUDITIERT & FREIGEGEBEN'}
                        </h4>
                        <p className="text-xs opacity-90">
                          Konformitätsgrad: <strong>{auditResult.overallScore}%</strong> • Geprüft durch <strong>{auditResult.modelUsed}</strong>
                          {auditResult.activeScenariosCount ? ` • ${auditResult.activeScenariosCount} von ${auditResult.totalScenariosAvailable || 24} Szenarien geprüft` : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Kennzahlen Tabelle */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Gesamt-Score</span>
                      <p className="text-xl font-black text-indigo-700">{auditResult.overallScore} / 100</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Kritische Blocker</span>
                      <p className="text-xl font-black text-rose-600">{auditResult.blockerCount}</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Gaps / Warnungen</span>
                      <p className="text-xl font-black text-amber-600">{auditResult.warningCount}</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Erfüllte TOMs</span>
                      <p className="text-xl font-black text-emerald-600">{auditResult.compliantCount}</p>
                    </div>
                  </div>

                  {/* Textuelle Management Zusammenfassung */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      Executive Zusammenfassung & Risikobewertung
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Für das Repository <strong>{auditResult.projectFolderName}</strong> wurden {auditResult.filesAnalyzedCount} Quellcode- und Konfigurationsdateien mit insgesamt {auditResult.totalLinesScanned.toLocaleString()} Zeilen Quelltext unter Verwendung des lokalen Coder-Instruct LLM tiefenanalysiert. 
                      Die Prüfung umfasst die Kernanforderungen des <strong>EU AI Act (Verordnung (EU) 2024/1689)</strong>, der <strong>OWASP Top 10 for LLMs</strong> sowie technischer Datenschutz-Vorgaben nach DSGVO.
                    </p>
                  </div>

                </div>
              )}

              {/* TAB 1.5: SAVANT-INQUISITOR ROAST & SZENARIEN */}
              {reportSubTab === 'savant' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  
                  {/* Savant Header Banner */}
                  <div className="p-5 bg-gradient-to-r from-slate-950 via-rose-950 to-slate-950 border-2 border-rose-600/70 rounded-2xl text-white space-y-3 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="p-3 bg-rose-600/30 text-rose-300 rounded-2xl border border-rose-500/50">
                          <Skull className="w-6 h-6 animate-pulse" />
                        </span>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                            Savant-Inquisitor Audit Protokoll
                          </span>
                          <h4 className="text-base font-black text-white">
                            Gnadenlose Codebase-Dekonstruktion & Zynische Roasts
                          </h4>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-400/40 rounded-full text-xs font-bold font-mono">
                        {auditResult.activeScenariosCount || scenarios.filter(s => s.isEnabled).length} / 24 Szenarien scharf
                      </span>
                    </div>
                    <p className="text-xs text-rose-100/90 leading-relaxed font-mono">
                      "Ich prüfe nicht, um Ihr Ego zu streicheln, sondern um die rechtlichen, kryptographischen und architektonischen Lücken zu finden, die Ihre Firma vor der Regulierungsbehörde oder dem ersten Penetrationstester in Flammen aufgehen lassen."
                    </p>
                  </div>

                  {/* Roast-Sammlung aus aktuellen Befunden */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <Flame className="w-4 h-4 text-rose-600" />
                        <span>Ermittelte Savant-Roasts zu Ihren Befunden ({auditResult.findings.filter(f => f.auditorRoast).length})</span>
                      </h4>
                      <button
                        onClick={() => {
                          setIsReportModalOpen(false);
                          setIsOfficialPdfModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-700/60 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                        title="Code-Kritik und Roasts als sauberes DIN-A4 PDF-Dossier exportieren"
                      >
                        <Download className="w-3.5 h-3.5 text-rose-400" />
                        <span>📄 Code-Kritik als PDF exportieren</span>
                      </button>
                    </div>

                    {auditResult.findings.some(f => f.auditorRoast) ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {auditResult.findings.filter(f => f.auditorRoast).map((finding) => (
                          <div
                            key={finding.id}
                            className="p-4 bg-slate-950 text-white rounded-xl border border-rose-500/40 space-y-2 shadow-sm"
                          >
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-mono text-rose-300 font-bold bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">
                                {finding.clauseId}
                              </span>
                              <span className="text-slate-400 font-mono truncate max-w-[180px]">
                                📁 {finding.codeEvidence.filePath}
                              </span>
                            </div>

                            <h5 className="font-extrabold text-xs text-slate-100">
                              {finding.title}
                            </h5>

                            <p className="text-[11px] text-rose-200/90 font-mono italic pl-2.5 border-l-2 border-rose-500 leading-relaxed">
                              "{finding.auditorRoast}"
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>Für die aktuell gefilterten Findings wurden keine expliziten Roasts generiert oder die Codebase ist in diesen Punkten compliant.</span>
                      </div>
                    )}
                  </div>

                  {/* Vollständiger 24-Szenarien-Status */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-600" />
                      <span>24-Szenarien Konfigurations- & Prüfstatus</span>
                    </h4>

                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                          <tr>
                            <th className="p-3">Ref / Standard</th>
                            <th className="p-3">Szenario-Titel</th>
                            <th className="p-3">Kategorie</th>
                            <th className="p-3">Status im Audit</th>
                            <th className="p-3">Savant-Urteil</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {scenarios.map((sc) => {
                            const isViolated = auditResult.findings.some(f => f.clauseId?.includes(sc.standardRef.split(' ')[0]) || f.title.toLowerCase().includes(sc.title.toLowerCase().slice(0, 10)));
                            return (
                              <tr key={sc.id} className={sc.isEnabled ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/60 opacity-60'}>
                                <td className="p-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                                  {sc.standardRef}
                                </td>
                                <td className="p-3 font-bold text-slate-900">
                                  {sc.title}
                                </td>
                                <td className="p-3 text-slate-600 whitespace-nowrap">
                                  {sc.badge}
                                </td>
                                <td className="p-3 whitespace-nowrap">
                                  {!sc.isEnabled ? (
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold">
                                      Deaktiviert
                                    </span>
                                  ) : isViolated ? (
                                    <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 rounded text-[10px] font-extrabold">
                                      ✕ Verstoß entdeckt
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded text-[10px] font-extrabold">
                                      ✓ Konform
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 text-[11px] text-slate-600 font-mono italic max-w-xs truncate" title={sc.auditorRoast}>
                                  "{sc.auditorRoast}"
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: EU AI ACT & STANDARDS MATRIX */}
              {reportSubTab === 'matrix' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <h4 className="font-bold text-slate-900 text-sm mb-1">Regulatorische Konformitäts-Matrix (EU AI Act & OWASP)</h4>
                    <p className="text-xs text-slate-600">Übersicht aller geprüften Artikel und Standard-Klauseln:</p>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        name: 'EU AI Act Art. 9: Risikomanagementsystem',
                        status: auditResult.extractedManifest?.declaredControls?.hasAdversarialDefense ? 'COMPLIANT' : 'WARNING',
                        desc: 'Kontinuierliche Identifizierung von Risiken, Adversarial Robustness Tests & Guardrails.'
                      },
                      {
                        name: 'EU AI Act Art. 10: Daten-Governance & PII-Schutz',
                        status: auditResult.extractedManifest?.declaredControls?.hasDlpPiiScrubbing ? 'COMPLIANT' : 'WARNING',
                        desc: 'DLP-Maskierung von sensiblen personenbezogenen Daten vor Übergabe an Modell-Prompts.'
                      },
                      {
                        name: 'EU AI Act Art. 12: Protokollierung & Audit-Trail',
                        status: auditResult.extractedManifest?.declaredControls?.hasContinuousLogging ? 'COMPLIANT' : 'WARNING',
                        desc: 'Lückenlose, revisionssichere Aufzeichnung von Modell-Entscheidungen und Prompt-Logs.'
                      },
                      {
                        name: 'EU AI Act Art. 14: Menschliche Aufsicht (Human-in-the-Loop)',
                        status: auditResult.extractedManifest?.declaredControls?.hasHumanInTheLoop ? 'COMPLIANT' : 'BLOCKER',
                        desc: 'Wirksame menschliche Kontroll- und Freigabemechanismen vor kritischen Aktionen / API-Calls.'
                      },
                      {
                        name: 'EU AI Act Art. 15: Cybersicherheit & Not-Aus (Circuit Breaker)',
                        status: auditResult.extractedManifest?.declaredControls?.hasEmergencyStop ? 'COMPLIANT' : 'WARNING',
                        desc: 'Robuster Killswitch-Mechanismus zum sofortigen Stoppen autonomer Agenten-Schleifen.'
                      },
                      {
                        name: 'OWASP LLM01: Prompt Injection & Jailbreak Defense',
                        status: auditResult.findings.some(f => f.clauseId?.includes('LLM01') && f.severity === 'BLOCKER') ? 'BLOCKER' : 'COMPLIANT',
                        desc: 'Sanitization und strukturiertes Trennen von System-Prompts und Nutzereingaben.'
                      },
                      {
                        name: 'OWASP LLM06: Excessive Agency & Sandboxed Tools',
                        status: auditResult.extractedManifest?.declaredControls?.hasSandboxedTools ? 'COMPLIANT' : 'WARNING',
                        desc: 'Werkzeuge und Systembefehle werden in isolierten Sandboxes ausgeführt.'
                      }
                    ].map((item, idx) => (
                      <div key={idx} className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h5 className="font-bold text-slate-900 text-xs">{item.name}</h5>
                          <p className="text-[11px] text-slate-600">{item.desc}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase shrink-0 border ${
                          item.status === 'COMPLIANT'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : item.status === 'WARNING'
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : 'bg-rose-50 text-rose-800 border-rose-300'
                        }`}>
                          {item.status === 'COMPLIANT' ? '✓ Erfüllt' : item.status === 'WARNING' ? '⚠️ Gap' : '✕ Blocker'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: TOM-SPIEGEL */}
              {reportSubTab === 'toms' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <h4 className="font-bold text-slate-900 text-sm mb-1">Technisch-Organisatorische Maßnahmen (TOM-Spiegel)</h4>
                    <p className="text-xs text-slate-600">Verifizierte Sicherheitsmechanismen im Quellcode:</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { key: 'hasHumanInTheLoop', label: 'Human-in-the-Loop Workflow (Art. 14)', active: !!auditResult.extractedManifest?.declaredControls?.hasHumanInTheLoop },
                      { key: 'hasContinuousLogging', label: 'Revisionssicheres Audit-Logging (Art. 12)', active: !!auditResult.extractedManifest?.declaredControls?.hasContinuousLogging },
                      { key: 'hasAdversarialDefense', label: 'Prompt Injection Defense (OWASP LLM01)', active: !!auditResult.extractedManifest?.declaredControls?.hasAdversarialDefense },
                      { key: 'hasDlpPiiScrubbing', label: 'DLP & PII-Maskierung (DSGVO Art. 25)', active: !!auditResult.extractedManifest?.declaredControls?.hasDlpPiiScrubbing },
                      { key: 'hasEmergencyStop', label: 'Not-Aus / Circuit Breaker (Art. 15)', active: !!auditResult.extractedManifest?.declaredControls?.hasEmergencyStop },
                      { key: 'hasSandboxedTools', label: 'Tool-Isolation & Sandboxing (OWASP LLM06)', active: !!auditResult.extractedManifest?.declaredControls?.hasSandboxedTools }
                    ].map(tom => (
                      <div key={tom.key} className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                        tom.active ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-200 opacity-75'
                      }`}>
                        <span className="font-bold text-xs text-slate-900">{tom.label}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          tom.active ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {tom.active ? 'VERIFIZIERT' : 'NICHT GEFUNDEN'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: BEFUNDE & CODE-PATCHES */}
              {reportSubTab === 'findings' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <h4 className="font-bold text-slate-900 text-sm mb-1">Detailliertes Befund-Kompendium & Code-Remediation</h4>
                    <p className="text-xs text-slate-600">Alle {auditResult.findings.length} identifizierten Stellen mit Code-Evidence und Korrekturvorschlägen:</p>
                  </div>

                  <div className="space-y-4">
                    {auditResult.findings.map((f, idx) => (
                      <div key={f.id} className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                            f.severity === 'BLOCKER'
                              ? 'bg-rose-50 text-rose-800 border-rose-300'
                              : f.severity === 'WARNING'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          }`}>
                            {f.severity === 'BLOCKER' ? '✕ Blocker' : f.severity === 'WARNING' ? '⚠ Warnung' : '✓ Konform'}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            {f.frameworkName} • {f.clauseId}
                          </span>
                        </div>

                        <h5 className="font-bold text-slate-900 text-sm">{idx + 1}. {f.title}</h5>
                        <p className="text-xs text-slate-700">{f.plainLanguageExplanation}</p>

                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-slate-600">Quellcode-Evidence ({f.codeEvidence.filePath}{f.codeEvidence.lineStart ? `:${f.codeEvidence.lineStart}` : ''}):</span>
                          <pre className="p-3 bg-slate-950 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800">
                            <code>{f.codeEvidence.codeSnippet || '// Code-Ausschnitt'}</code>
                          </pre>
                        </div>

                        {f.remediationCodeDiff ? (
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                              <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Gehärteter Ersatzcode-Patch ({f.remediationCodeDiff.language || 'Code'}):
                              </span>
                              {f.estimatedFixTime && (
                                <span className="text-slate-500 font-mono text-[10px]">⏱️ {f.estimatedFixTime}</span>
                              )}
                            </div>
                            <pre className="p-3 bg-slate-950 text-emerald-300 border border-emerald-500/50 rounded-xl font-mono text-xs overflow-x-auto">
                              <code>{f.remediationCodeDiff.hardenedCode}</code>
                            </pre>
                            <p className="text-[11px] text-emerald-950 bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-200">
                              <strong>Begründung & TOM:</strong> {f.remediationCodeDiff.explanation}
                            </p>
                          </div>
                        ) : (
                          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
                            <span className="font-bold text-emerald-950 block">🔧 Empfohlener Code-Fix (Remediation):</span>
                            <p className="text-emerald-900 font-medium">{f.technicalRemediation}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: PRÜF-ZERTIFIKAT */}
              {reportSubTab === 'certificate' && (
                <div className="space-y-6 animate-in fade-in duration-150 max-w-2xl mx-auto text-center py-4">
                  <div className="p-8 bg-gradient-to-b from-slate-50 to-white border-2 border-indigo-200 rounded-3xl shadow-lg space-y-5 text-slate-900">
                    <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl mx-auto flex items-center justify-center shadow-md">
                      <Award className="w-8 h-8 text-amber-300" />
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-700 font-bold">OFFIZIELLER NACHWEIS</span>
                      <h4 className="text-xl font-black">Codebase AI Compliance Zertifikat</h4>
                      <p className="text-xs text-slate-500 font-mono">
                        Audit-ID: {`AUDIT-${Math.abs(auditResult.totalLinesScanned * 31 + auditResult.overallScore * 17).toString(16).toUpperCase()}`}
                      </p>
                    </div>

                    <div className="p-4 bg-slate-100 rounded-2xl text-xs space-y-2 text-left font-mono">
                      <div className="flex justify-between border-b border-slate-200 pb-1">
                        <span className="text-slate-500">Projekt:</span>
                        <span className="font-bold text-slate-900">{auditResult.projectFolderName}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200 pb-1">
                        <span className="text-slate-500">Score:</span>
                        <span className="font-bold text-indigo-700">{auditResult.overallScore} %</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200 pb-1">
                        <span className="text-slate-500">Prüf-Engine:</span>
                        <span className="font-bold text-slate-900">{auditResult.modelUsed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Prüfdatum:</span>
                        <span className="font-bold text-slate-900">{new Date(auditResult.timestamp).toLocaleString('de-DE')}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 italic">
                      Dieses Zertifikat bestätigt die erfolgreiche automatisierte Überprüfung des Quellcode-Repositories gegen EU AI Act und OWASP Sicherheits-Standards.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 6: ROH-MARKDOWN */}
              {reportSubTab === 'markdown' && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Vollständiger Markdown-Code (`AUDIT_REPORT.md`):</span>
                    <button
                      onClick={handleCopyReportToClipboard}
                      className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>In Zwischenablage</span>
                    </button>
                  </div>
                  <pre className="p-4 bg-slate-950 text-slate-100 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed max-h-[500px]">
                    <code>{generateComprehensiveAuditReportMarkdown(auditResult)}</code>
                  </pre>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span className="font-mono text-[11px]">
                EU AI Act & OWASP Top 10 Compliance Dossier • Generiert via LM Studio
              </span>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer"
              >
                Schließen
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 7. OFFIZIELLER PDF-DOSSIER GENERATOR & VIEWER (EINHEITLICHER CORPORATE STANDARD) */}
      {isOfficialPdfModalOpen && pdfReportData && (
        <AuditPdfReportModal
          isOpen={isOfficialPdfModalOpen}
          onClose={() => setIsOfficialPdfModalOpen(false)}
          report={pdfReportData.report}
          project={pdfReportData.project}
          activeFrameworks={frameworks}
          onAddLogEvent={onAddLogEvent}
        />
      )}

    </div>
  );
};
