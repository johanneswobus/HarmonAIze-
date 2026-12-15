import { ArchitectureScenario } from '../types';

export const ARCHITECTURE_SCENARIOS: ArchitectureScenario[] = [
  {
    id: 'customer-rag-chatbot',
    name: 'Kundenorientierter RAG-Support-Chatbot',
    tagline: 'Öffentlicher Support & Wissensabruf',
    description: 'Öffentlich erreichbarer Kundenservice-Assistent, der Unternehmensdokumentationen, Wissensdatenbanken und Produktdaten über Vektordatenbanken abfragt.',
    iconName: 'MessageSquare',
    systemType: 'Interaktives Retrieval-Augmented Generation (RAG)',
    highRiskEuAiAct: false,
    relevantRiskIds: [
      'risk-prompt-injection',
      'risk-sensitive-data-leak',
      'risk-vector-rag-weakness',
      'risk-misinformation-hallucination',
      'risk-unbounded-consumption',
      'risk-improper-output-handling'
    ],
    suggestedFrameworks: ['owasp-llm', 'nist-ai-rmf', 'soc2', 'eu-ai-act'],
    architectureComponents: [
      'Web-Frontend (Chat-Widget)',
      'API-Gateway mit Rate Limiting',
      'Orchestrierungs-Middleware (FastAPI / LangChain)',
      'Vektordatenbank (Qdrant / pgvector / Pinecone)',
      'Basismodell-Inferenz (Lokal oder API)',
      'DLP-Ausgangsfilter & Guardrails'
    ],
    specialGuardrails: [
      'Dual-LLM-Quarantäne-Prüfung für eingehende Prompts',
      'Mandantenspezifische Metadaten-Filterung bei Vektorabfragen',
      'HTML-Sanitization und Ausgabebereinigung (XSS-Schutz)',
      'Strikte IP- und Session-Token-Begrenzung (Denial of Wallet Schutz)'
    ]
  },
  {
    id: 'autonomous-devops-agent',
    name: 'Autonomer DevOps- & Coding-Agent',
    tagline: 'Multi-Tool-Ausführung & Code-Generierung',
    description: 'Software-Engineering-Agent mit direktem Zugriff auf Shell-Befehle, Git-Repositories, Compiler und Cloud-Infrastruktur-Deployments.',
    iconName: 'Terminal',
    systemType: 'Autonomer Multi-Tool-Agent',
    highRiskEuAiAct: true,
    relevantRiskIds: [
      'risk-excessive-agency',
      'risk-agent-goal-hijack',
      'risk-sandbox-breakout',
      'risk-prompt-injection',
      'risk-supply-chain',
      'risk-improper-output-handling'
    ],
    suggestedFrameworks: ['nist-ai-rmf', 'iso-42001', 'mitre-atlas', 'eu-ai-act'],
    architectureComponents: [
      'Agenten-Orchestrator (LangGraph / AutoGen)',
      'Isolierte MicroVM-Sandbox (Firecracker / gVisor)',
      'Git-Repository- & CI/CD-Schnittstellen',
      'Kurzlebiger IAM-Token-Broker',
      'Audit-Logging & SIEM-Stream'
    ],
    specialGuardrails: [
      'Human-in-the-Loop-Freigabe für alle Schreib-, Push- und Deployment-Aktionen',
      'Vollständig isolierte Sandbox ohne ausgehende Netzwerkverbindung für Codeausführung',
      'Strenges Least-Privilege-Prinzip mit kurzlebigen Session-Tokens',
      'System-Prompt-Härtung gegen Goal-Hijacking'
    ]
  },
  {
    id: 'enterprise-hr-finance-advisor',
    name: 'Enterprise HR- & Finanz-Entscheidungsassistent',
    tagline: 'Interne Analyse hochsensibler Unternehmensdaten',
    description: 'Interner Assistent zur Analyse von Gehaltsdaten, Mitarbeiterbeurteilungen, Finanzbuchhaltung und strategischen Entscheidungsvorlagen.',
    iconName: 'Building2',
    systemType: 'Kritisches Enterprise-Entscheidungssystem',
    highRiskEuAiAct: true,
    relevantRiskIds: [
      'risk-sensitive-data-leak',
      'risk-data-model-poisoning',
      'risk-vector-rag-weakness',
      'risk-misinformation-hallucination',
      'risk-memory-poisoning',
      'risk-excessive-agency'
    ],
    suggestedFrameworks: ['iso-42001', 'eu-ai-act', 'soc2', 'nist-ai-rmf'],
    architectureComponents: [
      'Unternehmens-SSO mit RBAC/ABAC',
      'RAG-Pipeline mit Dokumenten-Berechtigungsprüfung auf Zeilenebene',
      'Audit-konforme Vektordatenbank',
      'Automatische PII-Maskierung (Presidio)',
      'Unveränderliche Compliance-Audit-Logs'
    ],
    specialGuardrails: [
      'Strikte rollenbasierte Dokumenten-Filterung vor Vektor-Embedding',
      'Automatische Schwärzung von personenbezogenen Daten (PII) bei Ein- und Ausgabe',
      'Protokollierung aller Inferenz-Abfragen für Compliance-Revisionen',
      'Menschliche Letztentscheidung bei Personal- und Finanzmaßnahmen'
    ]
  },
  {
    id: 'multi-agent-iot-pipeline',
    name: 'Vernetztes Multi-Agenten-Ökosystem',
    tagline: 'Autonome Kommunikation & Sensor-Verarbeitung',
    description: 'System aus mehreren kooperierenden spezialisierten Agenten, die über Nachrichtenbusse miteinander kommunizieren und physische Aktoren/Sensoren steuern.',
    iconName: 'Network',
    systemType: 'Verteiltes Multi-Agenten-System',
    highRiskEuAiAct: true,
    relevantRiskIds: [
      'risk-agent-goal-hijack',
      'risk-excessive-agency',
      'risk-memory-poisoning',
      'risk-supply-chain',
      'risk-unbounded-consumption',
      'risk-sandbox-breakout'
    ],
    suggestedFrameworks: ['nist-ai-rmf', 'iso-42001', 'mitre-atlas', 'csa-ccm'],
    architectureComponents: [
      'Message Broker mit mTLS (Kafka / NATS)',
      'Dezentrale Agenten-Knoten',
      'Zentraler Policy- & Guardrail-Service',
      'Hardware-Sicherheitsmodul (HSM / TPM)',
      'Not-Aus-Mechanismus (Circuit Breaker)'
    ],
    specialGuardrails: [
      'Signierte Agent-zu-Agent-Nachrichten mit Nonce gegen Replay-Angriffe',
      'Rate-Limiting und Budget-Caps für autonome Interaktionen',
      'Circuit-Breaker-System zur automatischen Stilllegung bei Anomalien',
      'Kryptografische Verifikation aller Agenten-Identitäten'
    ]
  }
];
