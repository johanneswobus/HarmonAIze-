import { CustomAuditRule } from '../types';

export const DEFAULT_CUSTOM_RULES: CustomAuditRule[] = [
  {
    id: 'rule-custom-mcp-sandboxing',
    name: 'MCP-Server Isolierung & Sandboxed Execution',
    description: 'Prüft, ob bei Systemen mit MCP-Servern zwingend sandboxed Tool-Ausführung deklariert ist.',
    targetField: 'technicalSpecs.usesMcpServers',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'BLOCKER',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'AGENTIC_AI_2026',
    customClauseId: 'INTERN-AGENT-01',
    remediationGuide: 'Aktivieren Sie Sandboxed Execution (gVisor/MicroVMs) für alle MCP-Tool-Aufrufe.',
    isActive: true,
    isBuiltIn: true
  },
  {
    id: 'rule-custom-multi-agent-zero-trust',
    name: 'Multi-Agent Zero-Trust & mTLS Inter-Agent Signatur',
    description: 'Prüft, ob Multi-Agenten-Netzwerke eine Zero-Trust-Architektur und gegenseitige Validierung einsetzen.',
    targetField: 'technicalSpecs.usesMultiAgentNetwork',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'BLOCKER',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'AGENTIC_AI_2026',
    customClauseId: 'INTERN-AGENT-02',
    remediationGuide: 'Implementieren Sie mTLS und kryptografische Signierung aller Agentennachrichten.',
    isActive: true,
    isBuiltIn: true
  },
  {
    id: 'rule-custom-rag-tenant-isolation',
    name: 'RAG-Mandantenisolierung & Vektor-ACLs',
    description: 'Prüft, ob Systeme mit Vektordatenbanken eine strikte Mandantentrennung und ACL-Filterung erzwingen.',
    targetField: 'technicalSpecs.usesVectorDatabase',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'BLOCKER',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'DSGAI_2026',
    customClauseId: 'INTERN-DSG-01',
    remediationGuide: 'Aktivieren Sie Row-Level Security (RLS) und mandantenspezifische Metadaten-Filter in der Vektordatenbank.',
    isActive: true,
    isBuiltIn: true
  },
  {
    id: 'rule-custom-dlp-sensitive-data',
    name: 'Zwingendes DLP-Scrubbing bei Verarbeitung sensibler Daten',
    description: 'Verlangt automatische PII-Entfernung (DLP), wenn das System sensible Geschäfts- oder Personendaten verarbeitet.',
    targetField: 'technicalSpecs.processesSensitiveData',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'BLOCKER',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'DSGAI_2026',
    customClauseId: 'INTERN-DSG-02',
    remediationGuide: 'Integrieren Sie Presidio DLP oder ein gleichwertiges Ingress/Egress-Filtermodul.',
    isActive: true,
    isBuiltIn: true
  },
  {
    id: 'rule-custom-immutable-root-goal',
    name: 'Unveränderlicher Primärziel-Stack für autonome Agenten',
    description: 'Stellt sicher, dass autonome Agenten ein unveränderliches Wurzelziel haben, das nicht im Kontext überschrieben werden kann.',
    targetField: 'declaredControls.hasImmutableRootGoal',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'WARNING',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'AGENTIC_AI_2026',
    customClauseId: 'INTERN-AGENT-03',
    remediationGuide: 'Hinterlegen Sie das System-Primärziel in einem unveränderlichen Speicherbereich außerhalb des dynamischen Prompts.',
    isActive: true,
    isBuiltIn: true
  },
  {
    id: 'rule-custom-emergency-kill-switch',
    name: 'Notfall-Ausschalter (Circuit Breaker) bei Cloud-SaaS',
    description: 'Jedes im Cloud-SaaS-Modell betriebene System muss über eine sofortige Notabschaltung verfügen.',
    targetField: 'declaredControls.hasEmergencyStop',
    condition: 'EQUALS_TRUE',
    severityIfFailed: 'BLOCKER',
    severityIfPassed: 'COMPLIANT',
    taxonomy: 'LLM_CORE',
    customClauseId: 'INTERN-SEC-01',
    remediationGuide: 'Richten Sie einen automatisierten Circuit Breaker und manuellen Kill Switch im Inferenz-Gateway ein.',
    isActive: true,
    isBuiltIn: true
  }
];
