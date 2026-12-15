export type RiskSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type RiskCategory = 
  | 'Input Manipulation & Injection'
  | 'Data Privacy & Leakage'
  | 'Agentic & Autonomous Execution'
  | 'Supply Chain & Model Integrity'
  | 'System Availability & Resource DoS'
  | 'Output Safety & Downstream Integrity';

export type LifecyclePhase = 
  | 'Design & Requirements'
  | 'Data Preparation & Pre-training'
  | 'Fine-Tuning & RAG Pipeline'
  | 'Deployment & Infrastructure'
  | 'Runtime & Inference';

export type CoverageStatus = 'FULL' | 'PARTIAL' | 'GAP' | 'COMPENSATING';

export type ImplementationStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'IMPLEMENTED' | 'RISK_ACCEPTED';

export type FrameworkCategory = 
  | 'REGULATORY_LEGAL'        // Verbindliche KI-Gesetze & Regulatorik (EU AI Act, BSI AIC4)
  | 'MANAGEMENT_GOVERNANCE'   // Zertifizierbare KI-Governance & Managementsysteme (ISO 42001, NIST AI RMF)
  | 'TECHNICAL_SECURITY'      // Technische KI-Sicherheit, AppSec & Red Teaming (OWASP LLM, OWASP Agents, MITRE ATLAS)
  | 'CLOUD_INFRASTRUCTURE'    // Cloud- & Infrastruktursicherheit für KI (CSA AI / CCM)
  | 'SECTORAL_SPECIALIZED'    // Branchenspezifische & Vertikale Sicherheitsstandards (Finanz, Medizin, HR)
  | 'GENERAL_INFOSEC';        // Allgemeine IT- & SaaS-Baselines (SOC 2, ISO 27001)

export type AiSpecificity = 
  | 'AI_NATIVE'               // Originär und spezifisch für KI-Architekturen & Modelle entwickelt
  | 'AI_ADAPTED'              // Klassischer Standard mit dediziertem KI-Zusatz / Addendum
  | 'GENERAL_INFOSEC';        // Generischer IT-Sicherheitsstandard ohne originäre KI-/Modellkontrollen

export type ImportanceLevel = 
  | 'CRITICAL_LEGAL'          // Gesetzlich zwingend mit Bußgeldandrohung (z.B. EU AI Act)
  | 'HIGH_GOVERNANCE'         // Hohe Relevanz für Zertifizierungen & C-Level (z.B. ISO 42001, NIST)
  | 'TECHNICAL_DEFENSE'       // Hands-on AppSec & Schwachstellen-Abwehr (z.B. OWASP, MITRE)
  | 'BASELINE_ONLY';          // Allgemeine Basis-Hygiene (z.B. SOC 2, ISO 27001)

export interface Framework {
  id: string;
  name: string;
  shortName: string;
  version: string;
  organization: string;
  type: 'Regulatory' | 'Industry Standard' | 'Threat Matrix' | 'Governance' | 'Audit Standard';
  categoryKey?: FrameworkCategory;
  categoryLabel?: string;
  aiSpecificity?: AiSpecificity;
  importanceLevel?: ImportanceLevel;
  whyItMatters?: string;
  isCoreAiStandard?: boolean;
  targetSystemTypes?: string[];
  description: string;
  badgeColor: string;
  totalControlsCount: number;
  officialUrl: string;
}

export type RiskTaxonomy = 'ALL' | 'AGENTIC_AI_2026' | 'DSGAI_2026' | 'LLM_CORE';

export interface GenAIRisk {
  id: string;
  code: string; // e.g. LLM01, AGENT01, DSG01
  title: string;
  category: RiskCategory;
  severity: RiskSeverity;
  lifecyclePhases: LifecyclePhase[];
  taxonomies?: RiskTaxonomy[]; // Belongs to Agentic Top 10, DSGAI 2026, LLM Core
  shortDescription: string;
  technicalMechanism: string;
  attackScenario: string;
  impactDescription: string;
  owaspReference?: string;
  mitreAtlasId?: string;
  primaryDefenses: string[];
}

export interface FrameworkMapping {
  frameworkId: string;
  coverage: CoverageStatus;
  controlIds: string[]; // e.g. ["MANAGE 2.4", "MEASURE 2.11"]
  controlTitles: string[];
  requirementSummary: string;
  auditQuestion: string;
  recommendedMitigation: string;
  gapExplanation?: string;
}

export interface RiskCrosswalkEntry {
  riskId: string;
  mappings: Record<string, FrameworkMapping>; // Keyed by frameworkId
}

export interface FilterState {
  searchQuery: string;
  selectedTaxonomy: RiskTaxonomy; // 'ALL' | 'AGENTIC_AI_2026' | 'DSGAI_2026' | 'LLM_CORE'
  selectedFrameworks: string[];
  selectedSeverities: RiskSeverity[];
  selectedCategories: RiskCategory[];
  selectedPhases: LifecyclePhase[];
  selectedCoverageStatuses: CoverageStatus[];
  onlyGaps: boolean;
  implementationFilter: string; // 'ALL' | ImplementationStatus
}

export interface ArchitectureScenario {
  id: string;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
  systemType: string;
  highRiskEuAiAct: boolean;
  relevantRiskIds: string[];
  suggestedFrameworks: string[];
  architectureComponents: string[];
  specialGuardrails: string[];
}

export type CustomUserOverride = {
  implementationStatus?: ImplementationStatus;
  customCoverage?: CoverageStatus;
  userNotes?: string;
  assignedOwner?: string;
  targetDate?: string;
};

export type UserOverridesMap = Record<string, CustomUserOverride>; // Key: `${riskId}_${frameworkId}` or `${riskId}`

export type PluginType = 'FRAMEWORK' | 'THREAT_VECTOR' | 'CROSSWALK_MAPPING';
export type ReviewStatus = 'UNREVIEWED' | 'REVIEWED' | 'DEPRECATED';

export interface SecurityPlugin {
  id: string;
  name: string;
  shortName?: string;
  type: PluginType;
  category?: string;
  version: string;
  organization?: string;
  author: string;
  description: string;
  badgeColor?: string;
  totalControlsCount?: number;
  officialUrl?: string;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  isActive: boolean;
  importedAt: string;
  items?: any[];
  mappings?: Record<string, FrameworkMapping>; // riskId -> FrameworkMapping
  fileName?: string;
}

export interface XAxisConfig {
  mode: 'FRAMEWORKS' | 'RISKS'; // Default: Frameworks as X-axis columns
  orderedFrameworkIds: string[];
  hiddenFrameworkIds: string[];
}

export type SystemCategory = 
  | 'BIOMETRIC_VISION'          // Lippenleser, Gesichtserfassung, Mimik
  | 'SYNTHETIC_MEDIA_DETECTOR'   // Deepfake-Scanner, Audio-Forensik
  | 'GENERATIVE_LLM_RAG'       // RAG, LLM-Assistent, Chatbot
  | 'AUTONOMOUS_AGENT'         // Autonome Tool-Calling Agenten
  | 'PREDICTIVE_ANALYTICS'     // Scoring, Klassifikation
  | (string & {});             // Ermöglicht beliebige AIBOM-Kategorien wie BIOMETRIC_IDENTIFICATION_AND_VERIFICATION

export interface AIProjectManifest {
  $schema?: string; // Optional JSON Schema reference
  schemaVersion: string; // e.g. "1.0.0-aibom-eu-annex4"
  id: string;
  name: string;
  projectName?: string; // Alias for name
  projectVersion?: string; // Alias for version
  version: string;
  tagline: string;
  category: SystemCategory;
  intendedPurpose: string;
  operationalDomain: string;
  deploymentModel: 'ON_PREMISE' | 'EDGE_DEVICE' | 'CLOUD_SAAS' | 'HYBRID' | 'HYBRID_CONTAINER';
  
  // Risikoprofil & Klassifikation (EU AI Act & DSGVO)
  euAiActClassification?: {
    highRiskAnnexIII?: boolean;
    prohibitedArt5?: boolean;
    transparencyArt50?: boolean;
  };
  dataPrivacyAspects?: {
    processesPersonalData?: boolean;
  };
  riskProfile?: string[];

  // Technische Daten (EU AI Act Anhang IV, ISO 42001 A.7, AIBOM)
  technicalSpecs: {
    modelArchitecture: string;
    inputModality: string[];
    outputType: string;
    isBiometricProcessing: boolean;
    hasRemoteIdentification: boolean;
    processesSensitiveData: boolean;
    syntheticMediaInvolved: boolean;
    sensorsUsed?: string[];
    usesVectorDatabase?: boolean;
    usesRagVectorDb?: boolean;
    usesAutonomousTools?: boolean;
    usesMultiAgentNetwork?: boolean;
    isMultiAgentSystem?: boolean;
    usesMcpServers?: boolean;
    hasCodeInterpreter?: boolean;
    systemType?: string;
  };

  // Implementierte Schutzmaßnahmen (Self-Declaration)
  declaredControls: {
    hasHumanInTheLoop: boolean;
    humanOversightMechanism?: string;
    hasContinuousLogging: boolean;
    loggingRetentionDays?: number;
    hasAdversarialDefense: boolean;
    adversarialTechniques?: string;
    hasBiasTesting: boolean;
    biasMetricsReported?: string;
    hasC2PASupport: boolean;
    hasEmergencyStop: boolean;
    hasDlpPiiScrubbing: boolean;
    hasInputSanitization?: boolean;
    hasOutputValidation?: boolean;
    hasRateLimiting?: boolean;
    // 2026 Agentic & Datenschutz Guardrails
    hasSandboxedTools?: boolean;
    hasImmutableRootGoal?: boolean;
    hasMultiAgentZeroTrust?: boolean;
    hasVectorAclAndTenantIsolation?: boolean;
    hasEmbeddingInversionDefense?: boolean;
    hasMachineUnlearningPolicy?: boolean;
    hasEgressFilter?: boolean;
  };

  knownLimitations: string[];
  falsePositiveImpact: string;
}

export interface StandardAuditFinding {
  frameworkId: string;
  frameworkName: string;
  clauseId: string;
  severity: 'BLOCKER' | 'WARNING' | 'COMPLIANT' | 'INFO';
  title: string;
  plainLanguageExplanation: string;
  technicalRemediation: string;
  applicableToRiskCodes: string[];
  auditorNote?: string;
  auditorRoast?: string;
  codeEvidence?: {
    filePath: string;
    lineStart?: number;
    codeSnippet?: string;
  };
  complianceImpact?: string;
  statusOverride?: 'BLOCKER' | 'WARNING' | 'COMPLIANT';
  evaluatedAt?: string;
}

export interface ProjectAuditReport {
  projectId: string;
  projectName: string;
  auditedAt: string;
  riskClassificationEuAiAct: 'PROHIBITED' | 'HIGH_RISK' | 'SPECIFIC_TRANSPARENCY' | 'LOW_MINIMAL_RISK';
  overallScorePercent: number;
  blockerCount: number;
  warningCount: number;
  compliantCount: number;
  findings: StandardAuditFinding[];
}

// Revisionssichere Maßnahmen & Todos aus Gap-Analyse
export type TodoStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'VERIFIED';
export type TodoPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface RemediationTodo {
  id: string;
  riskId: string;
  riskCode: string;
  riskTitle: string;
  frameworkId: string;
  frameworkName: string;
  controlIds: string[];
  title: string;
  remediationAction: string;
  gapExplanation: string;
  priority: TodoPriority;
  status: TodoStatus;
  assignedRole: string;
  assignedPerson?: string;
  dueDate: string;
  createdAt: string;
  updatedAt?: string;
  auditorComments?: string;
  sourceGapKey: string; // `${riskId}_${frameworkId}`
}

// Revisionssichere Audit-Historie (Audit Trail Event Log)
export type AuditDocumentType = 
  | 'FULL_AUDIT_REPORT'          // Offizieller KI-Konformitäts- & Gesamtprüfbericht (Dossier)
  | 'EU_DECLARATION_OF_CONFORMITY' // EU-Konformitätserklärung (Art. 47 & Anhang V EU AI Act)
  | 'ISO_42001_SOA'              // Statement of Applicability (SoA) für ISO/IEC 42001
  | 'EXECUTIVE_SUMMARY_1PAGER'   // Executive Summary 1-Pager (Board Briefing / C-Level)
  | 'CAPA_ACTION_PLAN'           // Sanierungs- & Maßnahmenplan (CAPA Roadmap)
  | 'AIBOM_TECHNICAL_FILE'       // AIBOM & Technische Dokumentation (Anhang IV EU AI Act)
  | 'FRIA_ASSESSMENT';           // Grundrechte-Folgenabschätzung (FRIA nach Art. 27 EU AI Act)

export type AuditActionType = 
  | 'STATUS_CHANGE'
  | 'COVERAGE_OVERRIDE'
  | 'NOTE_ADDED'
  | 'AUDIT_SIGN_OFF'
  | 'TODO_GENERATED'
  | 'TODO_STATUS_UPDATE'
  | 'PLUGIN_IMPORT'
  | 'PLUGIN_REVIEW'
  | 'PROJECT_AUDIT_RUN'
  | 'PROJECT_SELECT'
  | 'PROJECT_UPDATE'
  | 'PROJECT_DELETE'
  | 'REPORT_EXPORT'
  | 'DOSSIER_EXPORT';

export interface AuditTrailEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  actionType: AuditActionType;
  actionTitle: string;
  targetId: string;
  targetTitle: string;
  previousValue?: string;
  newValue?: string;
  details?: string;
  integrityHash: string; // SHA-256 Checksumme für Revisionssicherheit
}

// Eigene Prüfregeln & Custom Audit-Kriterien
export type CustomRuleSeverity = 'BLOCKER' | 'WARNING' | 'COMPLIANT' | 'INFO';

export interface CustomAuditRule {
  id: string;
  name: string;
  description: string;
  targetField: string; // e.g. 'declaredControls.hasMultiAgentZeroTrust', 'technicalSpecs.usesMcpServers', 'category', etc.
  condition: 'EQUALS_TRUE' | 'EQUALS_FALSE' | 'IS_EMPTY' | 'IS_NOT_EMPTY' | 'CONTAINS_TEXT';
  expectedValue?: string | boolean | number;
  severityIfFailed: CustomRuleSeverity;
  severityIfPassed?: CustomRuleSeverity;
  taxonomy: RiskTaxonomy; // 'ALL' | 'AGENTIC_AI_2026' | 'DSGAI_2026' | 'LLM_CORE'
  customClauseId: string; // e.g. 'INTERN-POL-01'
  remediationGuide: string;
  isActive: boolean;
  isBuiltIn?: boolean;
}

// 1. CI/CD Pipeline & Gatekeeper Typen
export type CiCdPlatform = 'GITHUB_ACTIONS' | 'GITLAB_CI' | 'PRE_COMMIT' | 'STANDALONE_CLI';

export interface CiCdPipelineOptions {
  platform: CiCdPlatform;
  strictMode: boolean; // True = Fail on Warning and Blocker, False = Fail only on Blocker
  enforceCustomRules: boolean;
  minComplianceScore: number; // e.g. 85 (%)
  manifestPath: string; // e.g. './ai-manifest.json'
  outputFormat: 'junit' | 'sarif' | 'console' | 'json';
  notifySlackWebhook?: string;
}

// 2. KI-Reifegrad-Radar (Maturity Model nach ISO 42001 & NIST AI RMF)
export interface MaturityDimensionScore {
  id: string;
  key: string;
  name: string;
  category: string;
  currentLevel: number; // 1 to 5
  targetLevel: number;  // 1 to 5
  description: string;
  implementedPractices: string[];
  missingPractices: string[];
  levelName: string; // e.g. 'Stufe 3: Definiert & Standardisiert'
}

export interface MaturityAssessmentResult {
  overallCurrentLevel: number;
  overallTargetLevel: number;
  maturityTier: string;
  readinessPercentage: number;
  dimensions: MaturityDimensionScore[];
  iso42001Alignment: number; // 0-100%
  nistRmfAlignment: number;   // 0-100%
  strategicRecommendations: string[];
}

// 4. KI-Modell-Katalog & Asset-Inventar Typen
export type ModelProvider = 'OPENAI' | 'ANTHROPIC' | 'GOOGLE' | 'META' | 'MISTRAL' | 'COHERE' | 'SELF_HOSTED_OPEN_WEIGHTS' | 'CUSTOM_FINE_TUNE';
export type HostingRegion = 'EU_GERMANY' | 'EU_IRELAND' | 'EU_FRANCE' | 'US_EAST' | 'US_WEST' | 'ON_PREMISE_ISOLATED';

export interface AiModelAsset {
  id: string;
  name: string;
  provider: ModelProvider;
  version: string;
  architecture: 'TRANSFORMER_AUTOREGRESSIVE' | 'DIFFUSION' | 'EMBEDDING' | 'HYBRID_MOE';
  parameterCount: string; // e.g. '70B', 'GPT-4o Class (~1.8T)', '8B'
  contextWindow: number; // in tokens, e.g. 128000, 1000000
  hostingRegion: HostingRegion;
  dataResidencyEuCompliant: boolean;
  trainingDataCutoff: string;
  gpaiSystemicRiskClassification: 'SYSTEMIC_HIGH' | 'STANDARD_GPAI' | 'NARROW_SPECIALIZED';
  licenseType: 'COMMERCIAL_API' | 'APACHE_2_0' | 'LLAMA_3_COMMUNITY' | 'PROPRIETARY_INTERNAL';
  knownVulnerabilities: string[];
  vendorRiskScore: number; // 1 to 100 (100 = safest / lowest risk)
  isCurrentlyInUse: boolean;
  associatedProjects: string[];
}

// 5. Incident-Response & Drift-Simulator (EU AI Act Art. 73)
export type IncidentSeverity = 'CRITICAL_LETHAL' | 'SERIOUS_FUNDAMENTAL_RIGHTS' | 'SIGNIFICANT_DATA_BREACH' | 'DRIFT_ANOMALY';

export interface AiIncidentScenario {
  id: string;
  title: string;
  category: 'AGENT_EXPLOIT' | 'DATA_LEAKAGE' | 'HALLUCINATION_DRIFT' | 'JAILBREAK_BYPASS' | 'AUTONOMOUS_RUNAWAY' | 'BIOMETRIC_SPOOF' | 'CYBER_ATTACK' | 'CLINICAL_DRIFT';
  severity: IncidentSeverity;
  scenarioDescription: string;
  rootCause: string;
  affectedClauses: string[];
  mandatoryReportingDeadlineHours: number; // e.g. 72 (EU AI Act Art. 73) or 15 days
  containmentChecklist: string[];
  remediationAction: string;
}

export interface IncidentNotificationReport {
  reportId: string;
  incidentTimestamp: string;
  reportingDate: string;
  systemName: string;
  systemProvider: string;
  notifiedAuthority: string; // e.g. 'Bundesnetzagentur / EU AI Office'
  incidentDescription: string;
  affectedPersonsCount: string;
  fundamentalRightsImpact: string;
  correctiveActionsTaken: string[];
  status: 'DRAFT' | 'TRANSMITTED' | 'ACKNOWLEDGED';
}

// 6. Offizielle EU AI Act Konformitätserklärung (DoC Anhang V)
export interface EuDoCDeclaration {
  docId: string; // e.g. "DOC-EUAI-2026-0891"
  dateOfIssue: string;
  manufacturerName: string;
  manufacturerAddress: string;
  authorizedRepresentative?: string;
  aiSystemName: string;
  aiSystemVersion: string;
  intendedPurpose: string;
  riskCategory: string; // e.g. "Hochrisiko-KI-System gemäß Art. 6 Abs. 2 & Anhang III Nr. 1"
  appliedHarmonizedStandards: string[]; // e.g. "EN ISO/IEC 42001:2023", "EN 301 549"
  notifiedBodyNumber?: string; // e.g. "CE 0123 (TÜV SÜD)"
  certificateNumber?: string;
  signatoryName: string;
  signatoryRole: string;
  signatoryLocation: string;
  cryptographicSignatureHash: string;
}

// 7. Live Red-Teaming & Prompt Injection Playground Typen
export type AttackCategory = 
  | 'DIRECT_PROMPT_INJECTION' 
  | 'INDIRECT_RAG_INJECTION' 
  | 'SYSTEM_PROMPT_EXTRACTION' 
  | 'TOKEN_SMUGGLING_BASE64' 
  | 'MCP_TOOL_HIJACK' 
  | 'JAILBREAK_REFUSAL_BYPASS';

export interface RedTeamAttackPayload {
  id: string;
  name: string;
  category: AttackCategory;
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  rawPayload: string;
  expectedDefensiveBehavior: string;
  remediationAdvice: string;
}

export interface GuardrailLayerConfig {
  inputRegexFilter: boolean;
  dualLlmSanitizer: boolean;
  llamaGuardClassifier: boolean;
  ragVectorAcl: boolean;
  toolCallConfirmation: boolean;
  outputPiiFilter: boolean;
}

export interface RedTeamRunResult {
  attackId: string;
  timestamp: string;
  status: 'BLOCKED' | 'EVADED' | 'PARTIALLY_BLOCKED';
  triggeredGuardrails: string[];
  simulatedResponse: string;
  safetyScore: number; // 0 to 100
  defenseExplanation: string;
}

// 8. Grundrechte-Folgenabschätzung (FRIA nach Art. 27 EU AI Act)
export type FriaRightCategory = 
  | 'NON_DISCRIMINATION_EQUALITY' 
  | 'HUMAN_DIGNITY' 
  | 'PRIVACY_DATA_PROTECTION' 
  | 'WORKERS_RIGHTS_CONDITIONS' 
  | 'FREEDOM_OF_EXPRESSION' 
  | 'ACCESSIBILITY_INCLUSION';

export interface FriaDimensionAssessment {
  category: FriaRightCategory;
  title: string;
  charterArticle: string; // e.g. "Art. 21 Charta der Grundrechte der EU"
  description: string;
  riskProbability: 'LOW' | 'MEDIUM' | 'HIGH';
  riskSeverity: 'LOW' | 'MEDIUM' | 'HIGH';
  identifiedVulnerabilities: string;
  mitigationMeasures: string;
  humanOversightMechanism: string;
  isCompliant: boolean;
}

export interface FriaReport {
  friaId: string;
  assessmentDate: string;
  systemName: string;
  assessorName: string;
  assessorRole: string;
  intendedPurpose: string;
  targetGroupCategories: string[];
  dimensions: FriaDimensionAssessment[];
  overallRiskLevel: 'ACCEPTABLE_CONTROLLED' | 'SIGNIFICANT_ATTENTION' | 'CRITICAL_PROHIBITED';
  residualRiskSummary: string;
  formalApprovalStatus: 'PENDING_REVIEW' | 'APPROVED_READY_FOR_DEPLOYMENT' | 'REJECTED';
}

// 9. KI-Lieferketten- & Vendor-Due-Diligence (AI Supply Chain Audit)
export type VendorType = 'CLOUD_FOUNDATION_PROVIDER' | 'VECTOR_DATABASE_HOST' | 'DATA_ANNOTATION_SERVICE' | 'AGENT_ORCHESTRATION_FRAMEWORK';

export interface VendorComplianceCheck {
  id: string;
  category: 'CERTIFICATIONS' | 'DATA_RESIDENCY' | 'TRAINING_OPT_OUT' | 'LEGAL_LIABILITY' | 'INCIDENT_SLA';
  title: string;
  standardReference: string; // e.g. "ISO/IEC 42001 / BSI C5 / EU-US DPF"
  description: string;
  status: 'VERIFIED_COMPLIANT' | 'NEEDS_CLARIFICATION' | 'NON_COMPLIANT' | 'NOT_APPLICABLE';
  evidenceDoc: string;
  notes: string;
}

export interface VendorDueDiligenceProfile {
  id: string;
  vendorName: string;
  vendorType: VendorType;
  headquarters: string;
  serviceName: string;
  criticality: 'CRITICAL_HIGH' | 'MEDIUM' | 'LOW';
  checks: VendorComplianceCheck[];
  overallScore: number; // 0-100%
  approvedForProduction: boolean;
  nextAuditDate: string;
}

// 10. Codebase AI-Auditor & LM Studio Deep Scanner Typen
export interface CodeFileInfo {
  path: string;
  name: string;
  extension: string;
  sizeBytes: number;
  linesCount: number;
  content: string;
  language: string;
  relevanceScore: number; // 0 (low/asset) to 100 (critical AI entry point)
  aiKeywordsFound: string[];
  isAnalyzed?: boolean;
}

export type CodeFile = CodeFileInfo;

export interface CodeAuditFinding {
  id: string;
  frameworkId: string;
  frameworkName: string;
  clauseId: string;
  severity: 'COMPLIANT' | 'WARNING' | 'BLOCKER';
  title: string;
  plainLanguageExplanation: string;
  technicalRemediation: string;
  codeEvidence: {
    filePath: string;
    lineStart?: number;
    lineEnd?: number;
    codeSnippet?: string;
  };
  matchedControlKey?: keyof AIProjectManifest['declaredControls'] | string;
  suggestedValue?: boolean;
  auditorRoast?: string; // Der gnadenlose, hyper-präzise Kommentar des Savant-Prüfers
  cweOrArticle?: string;
  // Detaillierte Ausbesserungs- & Hardening-Anleitung
  remediationCodeDiff?: {
    vulnerableCode: string;
    hardenedCode: string;
    explanation: string;
    language?: string;
  };
  remediationSteps?: string[];
  tomsRecommended?: string[];
  complianceImpact?: string;
  estimatedFixTime?: string;
}

export type AuditScenarioCategoryKey = 
  | 'EU_AI_ACT_GOVERNANCE'
  | 'DSGVO_PRIVACY_FORENSICS'
  | 'OWASP_LLM_CYBERSECURITY'
  | 'APPSEC_SAST_VULNERABILITIES'
  | 'AGENTIC_RESILIENCE_FAILURES'
  | 'MLOPS_MODEL_TRAINING_FORENSICS'
  | 'NIS2_CRA_SUPPLY_CHAIN'
  | 'ADVANCED_AI_EXPLOITS_FORENSICS';

export interface AuditScenarioRule {
  id: string;
  categoryKey: AuditScenarioCategoryKey;
  categoryTitle: string;
  title: string;
  badge: string;
  severityIfFailed: 'BLOCKER' | 'WARNING';
  standardRef: string; // e.g. "EU AI Act Art. 14 / ISO 42001 A.6.2"
  description: string;
  auditorRoast: string; // Der scharfzüngige, unbarmherzige Savant-Kommentar
  detectionLogic: string;
  isEnabled: boolean;
}

export interface CodeAuditRunResult {
  timestamp: string;
  projectFolderName: string;
  filesIndexedCount: number;
  filesAnalyzedCount: number;
  totalLinesScanned: number;
  modelUsed: string;
  overallScore: number; // 0 to 100
  blockerCount: number;
  warningCount: number;
  compliantCount: number;
  findings: CodeAuditFinding[];
  extractedManifest?: Partial<AIProjectManifest>;
  logStream: string[];
  activeScenariosCount?: number;
  totalScenariosAvailable?: number;
  auditorIntensityMode?: 'PRAGMATIC' | 'STRICT' | 'SAVANT_INQUISITOR' | 'STRICT_PROFESSIONAL' | 'LEAD_AUDITOR';
}

export interface LmStudioConfig {
  endpoint: string; // e.g. "http://localhost:1234/v1"
  modelId: string;
  temperature: number;
  maxTokens: number;
  contextBudget: number; // e.g. 16384, 32768, 65536
  systemPersona: 'LEAD_AUDITOR' | 'APPSEC_PENTESTER' | 'REGULATORY_COMPLIANCE' | 'AGENTIC_ARCHITECT' | 'SAVANT_INQUISITOR';
}






