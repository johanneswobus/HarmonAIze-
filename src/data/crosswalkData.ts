import { RiskCrosswalkEntry } from '../types';

export const CROSSWALK_DATA: RiskCrosswalkEntry[] = [
  // ==========================================
  // 1. LLM CORE TOP 10 MAPPINGS
  // ==========================================
  {
    riskId: 'risk-prompt-injection',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MANAGE 2.4', 'MEASURE 2.11', 'MAP 1.5'],
        controlTitles: ['Mechanisms to address emergent risks', 'System robustness and adversarial testing', 'Risk identification for input context'],
        requirementSummary: 'Identify, track, and mitigate emergent input manipulation vectors through continuous red-teaming, adversarial stress-testing, and automated runtime guardrails.',
        auditQuestion: 'Does the organization conduct ongoing red-teaming against direct/indirect prompt injection and enforce runtime input evaluation?',
        recommendedMitigation: 'Deploy input firewalls (e.g., NeMo Guardrails / Llama Guard) and dual-model quarantine evaluation pipelines before invoking internal systems.'
      },
      'iso-42001': {
        frameworkId: 'iso-42001',
        coverage: 'PARTIAL',
        controlIds: ['A.6.2.8', 'A.7.2', 'A.7.3'],
        controlTitles: ['Security of AI systems', 'AI risk assessment methodology', 'Risk treatment for AI operations'],
        requirementSummary: 'Establish security objectives and controls specific to AI system vulnerabilities, but lacks explicit normative technical guardrail prescriptions for LLM prompt syntax.',
        auditQuestion: 'Are prompt-based adversarial attacks documented in the AI risk treatment plan with verified operational safeguards?',
        recommendedMitigation: 'Map general A.6.2.8 controls to prompt-specific sanitization policies and delimiter integrity validation.',
        gapExplanation: 'ISO 42001 provides the management system framework but relies on organization-defined baseline controls for prompt syntax parsing.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 15', 'Article 9', 'Article 14'],
        controlTitles: ['Accuracy, robustness and cybersecurity', 'Risk management system', 'Human oversight'],
        requirementSummary: 'High-risk AI systems must be resilient against vulnerabilities leading to exploitation of AI-specific assets, specifically prompt injection, adversarial examples, and data poisoning.',
        auditQuestion: 'Has a certified cybersecurity assessment proven resilience against prompt injection attempts and model manipulation?',
        recommendedMitigation: 'Implement technical documentation verifying adversarial resilience benchmarks and fallback safe states under attack.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-INJ-01', 'DSGAI-DLP-03'],
        controlTitles: ['Schutz vor Prompt-gestützter DSGVO-Exfiltration', 'Ingress-Filterung für personenbezogene Daten'],
        requirementSummary: 'Verhindert das Auslesen von Trainingsdaten und Nutzerkontexten über manipulierte Eingaben gemäß Art. 32 DSGVO.',
        auditQuestion: 'Wird verhindert, dass über Prompt Injections unbefugt auf geschützte Personendaten in RAG-Kontexten zugegriffen wird?',
        recommendedMitigation: 'Strikte Trennung von Systeminstruktionen und Daten sowie Zero-Data-Retention Filter.'
      },
      'bsi-aic4': {
        frameworkId: 'bsi-aic4',
        coverage: 'FULL',
        controlIds: ['ROB-01', 'SEC-02'],
        controlTitles: ['Robustheit gegen perturbierte Eingaben', 'Schnittstellensicherheit'],
        requirementSummary: 'Der Kriterienkatalog des BSI fordert deterministische Schutzfilter und dokumentierte Robustheitstests gegen Eingabemanipulationen.',
        auditQuestion: 'Werden Eingaben vor der Weiterleitung an das Modell deterministisch auf schädliche Muster und Ausreißer geprüft?',
        recommendedMitigation: 'Vorschaltung von Guardrail-Proxies und Anomalie-Detektoren in der Cloud-Inferenz-Pipeline.'
      },
      'soc2': {
        frameworkId: 'soc2',
        coverage: 'GAP',
        controlIds: ['CC6.1', 'CC6.6', 'CC7.1'],
        controlTitles: ['Logical access security', 'Boundary protection', 'Vulnerability management'],
        requirementSummary: 'Traditional SOC 2 controls inspect network boundaries, IP filters, and SQL injection but do not address natural language semantic prompt hijacking.',
        auditQuestion: 'Are application-layer semantic injection controls documented within the system description boundaries?',
        recommendedMitigation: 'Implement custom SOC 2 complementary user entity controls (CUEC) specifically targeting LLM input gateways.',
        gapExplanation: 'Standard TSC criteria focus on traditional authentication and boundary firewalls, leaving natural language prompt manipulation unaddressed without custom scopes.'
      },
      'mitre-atlas': {
        frameworkId: 'mitre-atlas',
        coverage: 'FULL',
        controlIds: ['AML.T0051', 'AML.T0054', 'AML.M1051'],
        controlTitles: ['LLM Prompt Injection', 'LLM Jailbreak', 'Input Filtering & Transformation'],
        requirementSummary: 'Comprehensive threat mapping detailing direct injection, indirect injection through external artifacts, and multi-modal injection techniques.',
        auditQuestion: 'Is the threat model mapped against ATLAS techniques AML.T0051.000 (Direct) and AML.T0051.001 (Indirect)?',
        recommendedMitigation: 'Enforce delimiter wrapping, structural JSON schema parsing, and prompt transformation before model context ingestion.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM01:2025'],
        controlTitles: ['Prompt Injection (Direct & Indirect)'],
        requirementSummary: 'Primary focus area detailing direct jailbreaks, indirect data ingestion vectors, and end-to-end defense in depth architectures.',
        auditQuestion: 'Are untrusted inputs structurally separated from system instructions via privilege boundaries?',
        recommendedMitigation: 'Separate data and instructions, implement output filtering, and constrain tool privilege scopes.'
      },
      'csa-ccm-ai': {
        frameworkId: 'csa-ccm-ai',
        coverage: 'PARTIAL',
        controlIds: ['AIS-04', 'AIS-08'],
        controlTitles: ['AI Input Validation', 'Adversarial Defense Controls'],
        requirementSummary: 'Specifies requirements for validating and sanitizing all inputs to cloud-hosted AI microservices.',
        auditQuestion: 'Do cloud ingestion points perform pre-execution LLM safety classification?',
        recommendedMitigation: 'Deploy API gateway plugins with AI-specific WAF rules.'
      }
    }
  },
  {
    riskId: 'risk-sensitive-data-leak',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MANAGE 1.3', 'MAP 3.2', 'MEASURE 2.5'],
        controlTitles: ['Privacy risk mitigation', 'Data provenance and sensitivity mapping', 'Privacy enhancement validation'],
        requirementSummary: 'Identify data sensitivity levels across the AI lifecycle; implement privacy-preserving ML techniques and verify unmemorized PII boundaries.',
        auditQuestion: 'Are RAG retrieval pipelines configured with tenant-level authorization and automated PII scrubbing?',
        recommendedMitigation: 'Deploy Presidio/DLP tokenization before vector indexing and differential privacy bounds.'
      },
      'iso-42001': {
        frameworkId: 'iso-42001',
        coverage: 'FULL',
        controlIds: ['A.6.2.2', 'A.6.2.6', 'A.7.4'],
        controlTitles: ['Data quality for AI systems', 'Data provenance', 'Privacy impact assessment for AI'],
        requirementSummary: 'Mandates strict policies on training data provenance, data minimization, and prevention of confidential data retention in model artifacts.',
        auditQuestion: 'Is there a formal record of data categories ingested into training and RAG vector stores with privacy compliance signoff?',
        recommendedMitigation: 'Implement automated data classification pipelines and purge procedures for stored embeddings.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 10', 'Article 12', 'Article 53'],
        controlTitles: ['Data and data governance', 'Record-keeping & logging', 'GPAI copyright and confidentiality'],
        requirementSummary: 'Strict data governance obligations requiring data minimization, privacy compliance (GDPR alignment), and prevention of unauthorized personal data disclosure.',
        auditQuestion: 'Does the system prevent personal data re-identification or leakage during inference output generation?',
        recommendedMitigation: 'Enforce real-time output DLP inspection and cryptographic data isolation between user sessions.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-PII-01', 'DSGAI-VEC-02'],
        controlTitles: ['Lückenlose PII-Anonymisierung', 'Vektor-Verschlüsselung & Mandantentrennung'],
        requirementSummary: 'Verlangt automatisierte Schwärzung personenbezogener Daten vor dem Schreiben in Vektorspeicher und bei der Modellausgabe.',
        auditQuestion: 'Sind Ingress- und Egress-DLP-Filter aktiv, um Sozialversicherungsnummern, Passwörter und Klarnamen zu maskieren?',
        recommendedMitigation: 'Integration von Presidio DLP und mandantenspezifischen Verschlüsselungsschlüsseln.'
      },
      'bsi-aic4': {
        frameworkId: 'bsi-aic4',
        coverage: 'FULL',
        controlIds: ['DAT-01', 'DAT-03'],
        controlTitles: ['Datenschutz und Vertraulichkeit', 'Datenlöschkonzept'],
        requirementSummary: 'Verlangt Nachweise über die datenschutzkonforme Verarbeitung von Trainings- und Inferenzdaten in Cloud-Diensten.',
        auditQuestion: 'Liegt ein formelles Datenflussdiagramm mit Klassifizierung der Vertraulichkeitsstufen vor?',
        recommendedMitigation: 'Dokumentation aller Datenspeicherorte und automatisierte Löschfristen.'
      },
      'soc2': {
        frameworkId: 'soc2',
        coverage: 'FULL',
        controlIds: ['C1.1', 'C1.2', 'P1.1', 'P3.1'],
        controlTitles: ['Confidentiality commitments', 'Data disposal & retention', 'Privacy notice', 'Access limitations on PII'],
        requirementSummary: 'Requires confidential information and personal data to be protected against unauthorized disclosure across all data processing phases.',
        auditQuestion: 'Do access logs demonstrate that customer data processed by AI models is segregated and not accessible by unauthorized tenants?',
        recommendedMitigation: 'Tenant isolation at the vector database index level and automated encryption of context caches.'
      },
      'mitre-atlas': {
        frameworkId: 'mitre-atlas',
        coverage: 'FULL',
        controlIds: ['AML.T0053', 'AML.T0024', 'AML.T0040'],
        controlTitles: ['LLM Data Leakage', 'Exfiltration via Model', 'ML IP Extraction'],
        requirementSummary: 'Identifies attack techniques where adversaries prompt models to regurgitate verbatim training chunks or exfiltrate private context.',
        auditQuestion: 'Has membership inference and training data reconstruction testing been performed on deployed models?',
        recommendedMitigation: 'Apply model temperature constraints, output token entropy filters, and regex pattern blocking.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM02:2025'],
        controlTitles: ['Sensitive Information Disclosure'],
        requirementSummary: 'Details risks of exposing PII, proprietary source code, or confidential internal data through generation or context oversharing.',
        auditQuestion: 'Are user permissions rigorously enforced before retrieving documents into the RAG context window?',
        recommendedMitigation: 'Implement authorization-aware retrievers and egress DLP filters.'
      }
    }
  },
  {
    riskId: 'risk-supply-chain',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['GOVERN 2.2', 'MAP 1.4', 'MANAGE 1.2'],
        controlTitles: ['Third-party AI risk governance', 'Supply chain asset inventory', 'Vendor risk mitigation'],
        requirementSummary: 'Establish accountability and rigorous due diligence for third-party foundation models, open-source weights, and external AI service providers.',
        auditQuestion: 'Is an AI Bill of Materials (AIBOM) maintained for all foundation models, LoRA weights, and embedding libraries?',
        recommendedMitigation: 'Require model cards, license reviews, and cryptographic hash verification on all model weight artifacts.'
      },
      'iso-42001': {
        frameworkId: 'iso-42001',
        coverage: 'FULL',
        controlIds: ['A.8.1', 'A.8.2', 'A.8.4'],
        controlTitles: ['Suppliers of AI systems', 'Third-party data sources', 'Integration of external AI components'],
        requirementSummary: 'Formal supplier relationship management covering AI component provenance, security audits, and SLAs for external model APIs.',
        auditQuestion: 'Are third-party foundation model vendors assessed against the organization’s AI security baseline?',
        recommendedMitigation: 'Incorporate AI-specific security clauses in vendor contracts and perform regular vendor risk audits.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 53', 'Article 55', 'Article 25'],
        controlTitles: ['Obligations for GPAI model providers', 'Cooperation along the AI value chain', 'Responsibilities of downstream deployers'],
        requirementSummary: 'General-purpose AI (GPAI) model providers must publish technical documentation, copyright summaries, and facilitate compliance for downstream deployers.',
        auditQuestion: 'Are downstream integration risks and model card specifications fully documented in the technical file?',
        recommendedMitigation: 'Validate model provider documentation compliance before integrating GPAI endpoints.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-SUP-01', 'DSGAI-AVV-02'],
        controlTitles: ['Prüfung von Drittanbieter-Modellen', 'AV-Verträge & Zero-Data-Retention'],
        requirementSummary: 'Verpflichtender Nachweis von Auftragsverarbeitungsverträgen mit Zero-Data-Retention für externe Modellanbieter.',
        auditQuestion: 'Ist sichergestellt, dass externe Modellanbieter die übertragenen Prompts nicht für eigene Trainingszwecke nutzen?',
        recommendedMitigation: 'Abschluss formaler DPA mit Zero-Data-Retention Vereinbarung.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM03:2025'],
        controlTitles: ['Supply Chain Vulnerabilities'],
        requirementSummary: 'Highlights supply chain risks in training data, base models, plugins, MCP servers, and deployment pipelines.',
        auditQuestion: 'Are all model dependencies, tokenizers, and plugins pinned and scanned for known vulnerabilities?',
        recommendedMitigation: 'Maintain signed AIBOMs and verify model artifact checksums against trusted registries.'
      },
      'mitre-atlas': {
        frameworkId: 'mitre-atlas',
        coverage: 'FULL',
        controlIds: ['AML.T0010', 'AML.T0012'],
        controlTitles: ['ML Supply Chain Compromise', 'Compromise Model Repository'],
        requirementSummary: 'Deep catalog of supply chain attack vectors including backdoored models hosted on public hubs.',
        auditQuestion: 'Are model weights scanned for serialized execution exploits prior to cluster deployment?',
        recommendedMitigation: 'Enforce binary safetensors validation and sandboxed artifact staging.'
      }
    }
  },
  {
    riskId: 'risk-data-model-poisoning',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MEASURE 2.1', 'MANAGE 2.2'],
        controlTitles: ['Data integrity evaluation', 'Data quality management'],
        requirementSummary: 'Establish data validation pipelines, continuous data integrity verification, and adversarial backdoor detection protocols.',
        auditQuestion: 'Is training data validated against anomalous distribution shifts and trigger phrase patterns?',
        recommendedMitigation: 'Implement data sanitization pipelines and anomaly clustering.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 10', 'Article 15'],
        controlTitles: ['Data governance', 'Cybersecurity against poisoning'],
        requirementSummary: 'Training, validation and testing datasets must be subject to appropriate data governance practices.',
        auditQuestion: 'Has dataset validation been conducted to identify and eliminate potential biases and poisoned samples?',
        recommendedMitigation: 'Document data curation methodologies and conduct baseline safety benchmarks.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM04:2025'],
        controlTitles: ['Data and Model Poisoning'],
        requirementSummary: 'Focuses on vulnerabilities arising from malicious data injected during pre-training or fine-tuning.',
        auditQuestion: 'Are human feedback (RLHF) and fine-tuning ingestion channels protected from adversarial manipulation?',
        recommendedMitigation: 'Enforce strict verification on feedback channels and rate-limit public contribution endpoints.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-POI-01'],
        controlTitles: ['Integrität von Trainingskorpora'],
        requirementSummary: 'Gewährleistung unmanipulierter Datenquellen zum Schutz der Betroffenen vor fehlerhaften automatisierten Profilings.',
        auditQuestion: 'Werden Trainingsdaten auf unzulässige personenbezogene Verzerrungen geprüft?',
        recommendedMitigation: 'Statistische Ausreißeranalysen und Bias-Audits vor Feintuning.'
      }
    }
  },
  {
    riskId: 'risk-improper-output-handling',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MANAGE 2.4', 'MEASURE 2.7'],
        controlTitles: ['Emergent risk management', 'Downstream impact assessment'],
        requirementSummary: 'Evaluate and mitigate the risks of AI outputs affecting downstream components, automated workflows, and user interfaces.',
        auditQuestion: 'Are all model outputs validated and encoded before consumption by downstream APIs or rendering engines?',
        recommendedMitigation: 'Implement context-aware output encoders and strict response schema enforcers.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 15', 'Article 14'],
        controlTitles: ['Cybersecurity & system resilience', 'Human oversight of output effects'],
        requirementSummary: 'Requires high-risk AI systems to prevent unintended outputs from triggering security failures in connected systems.',
        auditQuestion: 'Are output verification mechanisms in place to prevent automated execution of unsafe commands?',
        recommendedMitigation: 'Integrate automated output safety classifiers and human confirmation gates.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM05:2025'],
        controlTitles: ['Improper Output Handling'],
        requirementSummary: 'Comprehensive guide to downstream vulnerabilities caused by unvalidated LLM output.',
        auditQuestion: 'Is all generative text treated as untrusted user input by downstream parsers?',
        recommendedMitigation: 'Apply context-specific sanitizers (DOMPurify, parameterized queries).'
      }
    }
  },
  {
    riskId: 'risk-excessive-agency',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['GOVERN 1.2', 'MANAGE 2.4'],
        controlTitles: ['Accountability structures', 'Autonomous risk management'],
        requirementSummary: 'Define clear boundaries of autonomous authority and limit blast radius of automated decisions.',
        auditQuestion: 'Are autonomous agent tool permissions constrained to minimum necessary scopes with human review on write actions?',
        recommendedMitigation: 'Enforce Human-in-the-Loop (HITL) confirmation modals for all financial, data deletion, or external communication actions.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 14', 'Article 15'],
        controlTitles: ['Human oversight (Article 14 mandatory)', 'Robustness against autonomous harms'],
        requirementSummary: 'Article 14 legally mandates human oversight enabling operators to understand capacities and override or stop the system at any time.',
        auditQuestion: 'Is the system designed to enable real-time human intervention before irreversible high-impact actions are executed?',
        recommendedMitigation: 'Implement dual-authorization workflows and real-time execution audit dashboards.'
      },
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT01:2026', 'AGENT06:2026'],
        controlTitles: ['Excessive Agency', 'Tool Permission Boundaries'],
        requirementSummary: 'Strikte Begrenzung von Schreibrechten für autonome Agentenwerkzeuge und zwingende 2-Personen-Freigabe.',
        auditQuestion: 'Werden potenziell schädigende Tool-Calls durch ein vorgeschaltetes Policy-Gateway autorisiert?',
        recommendedMitigation: 'Policy-as-Code Kontrollen und kurzlebige Tokens für Tool-Aufrufe.'
      }
    }
  },
  {
    riskId: 'risk-system-prompt-leakage',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'PARTIAL',
        controlIds: ['MAP 1.5', 'MANAGE 2.4'],
        controlTitles: ['Contextual risk identification', 'Incident response for prompt extraction'],
        requirementSummary: 'Identifies intellectual property and model parameter disclosure risks.',
        auditQuestion: 'Are proprietary system instructions protected from extraction through prompt boundary validation?',
        recommendedMitigation: 'Never embed confidential business secrets or API tokens in system prompts.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM07:2025'],
        controlTitles: ['System Prompt Leakage'],
        requirementSummary: 'Dedicated vulnerability category detailing risks of exposing proprietary instructions.',
        auditQuestion: 'Has red-teaming verified that the system prompt cannot be elicited via translation or roleplay?',
        recommendedMitigation: 'Enforce strict separation between code logic and prompt context.'
      }
    }
  },
  {
    riskId: 'risk-vector-rag-weakness',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MAP 3.2', 'MEASURE 2.5'],
        controlTitles: ['Data dependency mapping', 'Retrieval pipeline evaluation'],
        requirementSummary: 'Evaluate the integrity of external knowledge retrieval systems and maintain access boundaries across vector embeddings.',
        auditQuestion: 'Are vector embeddings and metadata filters tested for cross-tenant data contamination?',
        recommendedMitigation: 'Enforce tenant-isolated vector namespaces and cryptographically signed metadata filtering.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-VEC-01', 'DSGAI-RAG-02'],
        controlTitles: ['Mandantenisolierung in Vektordatenbanken', 'RAG-Zugriffskontrollen'],
        requirementSummary: 'Zwingende Durchsetzung von Row-Level Security und ACL-Prüfung bei jeder Vektorsuche.',
        auditQuestion: 'Wird verhindert, dass ein Nutzer Vektor-Ergebnisse aus Dokumenten erhält, für die er keine Leserechte besitzt?',
        recommendedMitigation: 'Dual-Layer ACL-Validierung vor und nach der Vektorähnlichkeitssuche.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM08:2025'],
        controlTitles: ['Vector and Embedding Weaknesses'],
        requirementSummary: 'Details RAG poisoning, embedding inversion, and unauthorized data retrieval.',
        auditQuestion: 'Are document access permissions validated at both the vector retrieval step and raw document fetch step?',
        recommendedMitigation: 'Implement dual-layer ACL verification and document sanitization.'
      }
    }
  },
  {
    riskId: 'risk-misinformation-hallucination',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MEASURE 2.2', 'MEASURE 2.3'],
        controlTitles: ['Factual accuracy measurement', 'Reliability benchmarks'],
        requirementSummary: 'Measure, evaluate, and track model accuracy, reliability, and hallucination rates.',
        auditQuestion: 'Are hallucination rates quantitatively measured using domain-specific ground truth datasets?',
        recommendedMitigation: 'Implement automated citation grounding and factuality verification evaluators.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 13', 'Article 15'],
        controlTitles: ['Transparency & user notice', 'Accuracy & performance requirements'],
        requirementSummary: 'High-risk AI systems must achieve appropriate levels of accuracy and robustness throughout their lifecycle.',
        auditQuestion: 'Are accuracy benchmarks declared in the technical documentation and verified prior to deployment?',
        recommendedMitigation: 'Publish model accuracy metrics and display mandatory AI interaction disclosures.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM09:2025'],
        controlTitles: ['Misinformation & Hallucination'],
        requirementSummary: 'Explores risks of hallucinated outputs, package hallucination (Slopsquatting), and fabricated citations.',
        auditQuestion: 'Does the application employ retrieval grounding (RAG) and automated citation checks?',
        recommendedMitigation: 'Ground responses in authoritative documents and verify package dependencies.'
      }
    }
  },
  {
    riskId: 'risk-unbounded-consumption',
    mappings: {
      'nist-ai-rmf': {
        frameworkId: 'nist-ai-rmf',
        coverage: 'FULL',
        controlIds: ['MANAGE 2.4', 'MEASURE 2.8'],
        controlTitles: ['Emergent resource risk management', 'Availability and resilience testing'],
        requirementSummary: 'Implement safeguards against resource exhaustion, sudden cost spikes, and availability degradation.',
        auditQuestion: 'Are automated rate limits, token quotas, and circuit breakers active to prevent denial of service?',
        recommendedMitigation: 'Enforce per-user token quotas, request timeouts, and spending circuit breakers in the gateway.'
      },
      'owasp-llm': {
        frameworkId: 'owasp-llm',
        coverage: 'FULL',
        controlIds: ['LLM10:2025'],
        controlTitles: ['Unbounded Consumption'],
        requirementSummary: 'Addresses risks where unconstrained resource consumption leads to denial of service or financial loss.',
        auditQuestion: 'Are strict limits imposed on input token length, output token generation, and recursive tool executions?',
        recommendedMitigation: 'Implement multi-tier rate limiting and spend budget circuit breakers.'
      }
    }
  },

  // ==========================================
  // 2. AGENTIC AI TOP 10 (2026 EDITION) MAPPINGS
  // ==========================================
  {
    riskId: 'risk-agent-goal-hijack',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT01:2026'],
        controlTitles: ['Subversion of Agentic Planning & Goal Hijacking'],
        requirementSummary: 'Schutz von planenden KI-Agenten vor Manipulation des übergeordneten Ziel-Stacks durch unbereinigte Zwischendaten.',
        auditQuestion: 'Ist das primäre Wurzelziel (Root Goal) in einem unveränderlichen Speicherbereich geschützt?',
        recommendedMitigation: 'Einsatz eines Supervisor-Agenten zur Validierung jedes Planungsschritts gegen das unveränderliche Primärziel.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 14', 'Article 15'],
        controlTitles: ['Menschliche Aufsicht bei autonomen Agenten', 'Cybersicherheit'],
        requirementSummary: 'Autonome Systeme müssen für den menschlichen Operator transparent bleiben und bei Zielabweichungen notfallmäßig gestoppt werden können.',
        auditQuestion: 'Können Operatoren abweichende Agenten-Teilpläne in Echtzeit einsehen und stoppen?',
        recommendedMitigation: 'Visuelle Darstellung des Zielbaums und Not-Aus-Schalter (Kill Switch).'
      },
      'mitre-atlas': {
        frameworkId: 'mitre-atlas',
        coverage: 'FULL',
        controlIds: ['AML.T0051', 'AML.T0040'],
        controlTitles: ['Subversion of Agentic Planning', 'Adversarial Goal Injection'],
        requirementSummary: 'Angriffstechniken zur Manipulation von Agenten-Planungsschleifen.',
        auditQuestion: 'Werden externe Webinhalte in isolierten Datenkanälen ohne Ausführungsrechte verarbeitet?',
        recommendedMitigation: 'Striktes Sandboxing externer Datenquellen.'
      }
    }
  },
  {
    riskId: 'risk-multi-agent-cascade',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT02:2026'],
        controlTitles: ['Multi-Agent Cascading Infection & Trust Exploitation'],
        requirementSummary: 'Zero-Trust-Architektur für Schwarm- und Multi-Agenten-Systeme.',
        auditQuestion: 'Werden Nachrichten zwischen Agenten kryptografisch signiert und vor Ausführung unabhängig validiert?',
        recommendedMitigation: 'mTLS-Verschlüsselung und JWT-Signaturen für alle Inter-Agenten-Aufrufe.'
      },
      'iso-42001': {
        frameworkId: 'iso-42001',
        coverage: 'PARTIAL',
        controlIds: ['A.6.2.8', 'A.8.4'],
        controlTitles: ['Sicherheit vernetzter KI-Komponenten'],
        requirementSummary: 'Verlangt Risikobehandlungspläne für vernetzte KI-Subsysteme.',
        auditQuestion: 'Sind die Schnittstellen zwischen Agenten-Knoten dokumentiert und durch Sicherheitsrichtlinien geschützt?',
        recommendedMitigation: 'Schema-Validierung für alle internen JSON/RPC-Nachrichten.'
      }
    }
  },
  {
    riskId: 'risk-memory-poisoning',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT03:2026'],
        controlTitles: ['Episodic & Long-Term Memory Poisoning'],
        requirementSummary: 'Schutz des episodischen und semantischen Langzeitgedächtnisses von Agenten vor persistenten Injection-Angriffen.',
        auditQuestion: 'Werden neue Fakten vor der Übernahme ins Langzeitgedächtnis durch Sicherheitsguardrails validiert?',
        recommendedMitigation: 'Revisionssichere Speicher-Audit-Logs und Rollback-Möglichkeit für Gedächtniseinträge.'
      },
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-MEM-01'],
        controlTitles: ['Speicherbegrenzung & Betroffenenrechte im KI-Gedächtnis'],
        requirementSummary: 'Ermöglicht das Einsehen, Korrigieren und Löschen von personenbezogenen Daten im Agenten-Gedächtnis (Art. 17 DSGVO).',
        auditQuestion: 'Können Nutzer ihre im Langzeitgedächtnis gespeicherten Daten jederzeit löschen?',
        recommendedMitigation: 'Nutzer-Dashboard zur Verwaltung und Bereinigung von Memory-Einträgen.'
      }
    }
  },
  {
    riskId: 'risk-sandbox-breakout',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT04:2026'],
        controlTitles: ['Sandbox Breakout & Host Escape'],
        requirementSummary: 'Vollständige Isolierung von Code-Interpretern und Bash-Tools auf MicroVM-Ebene.',
        auditQuestion: 'Werden generierte Skripte in flüchtigen MicroVMs (gVisor/Firecracker) ohne Zugriff auf den Host oder Cloud-Metadaten ausgeführt?',
        recommendedMitigation: 'Blockade des Zugriffs auf 169.254.169.254 und schreibgeschütztes Root-Dateisystem.'
      },
      'csa-ccm-ai': {
        frameworkId: 'csa-ccm-ai',
        coverage: 'FULL',
        controlIds: ['IVS-06', 'AIS-08'],
        controlTitles: ['Container- & Workload-Sicherheit bei KI'],
        requirementSummary: 'Cloud-Virtualisierungskontrollen zur Verhinderung von Privilege Escalation aus Containern.',
        auditQuestion: 'Laufen Code-Interpreter als unprivilegierter Benutzer mit minimalen Linux-Capabilities?',
        recommendedMitigation: 'Minimal-Images und Entzug aller Linux Capabilities (CAP_DROP_ALL).'
      }
    }
  },
  {
    riskId: 'risk-mcp-server-injection',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT05:2026'],
        controlTitles: ['Model Context Protocol (MCP) Security & Tool Server Verification'],
        requirementSummary: 'Signaturprüfung und Whitelisting für MCP-Server zur Abwehr manipulierter Tool-Definitionen.',
        auditQuestion: 'Werden MCP-Server-Plugins kryptografisch verifiziert und auf verdächtige Netzwerkverbindungen überwacht?',
        recommendedMitigation: 'Egress-Firewall für MCP-Instanzen und Vorab-Validierung von Tool-Beschreibungen.'
      },
      'bsi-aic4': {
        frameworkId: 'bsi-aic4',
        coverage: 'FULL',
        controlIds: ['SEC-04'],
        controlTitles: ['Sichere Schnittstellenintegration'],
        requirementSummary: 'BSI-Kriterien für die Einbindung externer Erweiterungsmodule in KI-Cloud-Dienste.',
        auditQuestion: 'Liegen Freigabenachweise für alle angebundenen MCP-Schnittstellen vor?',
        recommendedMitigation: 'Zentrales MCP-Registry-Management mit statischer Code-Analyse.'
      }
    }
  },
  {
    riskId: 'risk-agent-unbounded-privilege',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT06:2026'],
        controlTitles: ['Least Privilege & Tool Authorization Scoping'],
        requirementSummary: 'Vergabe minimaler, kurzlebiger Tokens statt statischer Admin-Schlüssel für Agenten-Tools.',
        auditQuestion: 'Nutzen Agenten aufgabenspezifische, kurzlebige OAuth-Tokens mit strikter Scope-Begrenzung?',
        recommendedMitigation: 'Just-in-Time (JIT) Token-Generierung und Step-Up-Auth für destruktive Aktionen.'
      }
    }
  },
  {
    riskId: 'risk-agent-wallet-drain',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT07:2026'],
        controlTitles: ['Cost Exhaustion & Financial Wallet Drain'],
        requirementSummary: 'Harte Budgetgrenzen und Loop-Erkennung zur Vermeidung exorbitanter Cloud- und API-Kosten.',
        auditQuestion: 'Existieren automatisierte Ausgaben-Caps und maximale Schrittgrenzen (z.B. max. 10 Tool-Steps)?',
        recommendedMitigation: 'Circuit Breaker bei Kostenanomalien und Transaktions-Limits.'
      }
    }
  },
  {
    riskId: 'risk-agent-identity-escalation',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT08:2026'],
        controlTitles: ['Inter-Agent Authentication & Persona Spoofing Prevention'],
        requirementSummary: 'Kryptografische Identitäten für alle Agenten-Knoten zur Verhinderung von Rollen-Fälschung.',
        auditQuestion: 'Werden Agenten-Identitäten über SPIFFE/SPIRE oder signierte JWTs authentifiziert?',
        recommendedMitigation: 'Zentrales Identity- & Access-Management für autonome Software-Akteure.'
      }
    }
  },
  {
    riskId: 'risk-agent-recursive-loop',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT09:2026'],
        controlTitles: ['Recursive Delegation Loop Prevention'],
        requirementSummary: 'Distributed Tracing und Hop-Limits zur Verhinderung zirkulärer Delegationsketten.',
        auditQuestion: 'Wird jede Agenten-Delegation mit einer globalen Trace-ID und einem dekrementierenden Hop-Counter versehen?',
        recommendedMitigation: 'OpenTelemetry Trace Propagation mit max. Hop-Limit (z.B. 5 Hops).'
      }
    }
  },
  {
    riskId: 'risk-agent-covert-egress',
    mappings: {
      'owasp-agentic': {
        frameworkId: 'owasp-agentic',
        coverage: 'FULL',
        controlIds: ['AGENT10:2026'],
        controlTitles: ['Covert Egress & C2 Exfiltration via Tools'],
        requirementSummary: 'Strikte Überwachung und Filterung ausgehender Parameter in Such- und Webhook-Werkzeugen.',
        auditQuestion: 'Werden Tool-Aufruf-Parameter auf Base64-exfiltrierte Daten oder sensible PII gescannt?',
        recommendedMitigation: 'Egress-Proxy mit Entropie- und PII-Filterung für alle ausgehenden Web-Aufrufe.'
      }
    }
  },

  // ==========================================
  // 3. DSGAI 2026 (DATENSCHUTZ & AI SECURITY) MAPPINGS
  // ==========================================
  {
    riskId: 'risk-vector-inversion',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-VEC-01', 'DSGAI-ART32'],
        controlTitles: ['Vektor-Inversions-Schutz & Verschlüsselung', 'Sicherheit der Verarbeitung (Art. 32 DSGVO)'],
        requirementSummary: 'Da semantische Embeddings rekonstruierbar sind, verlangt DSGAI 2026 PII-Scrubbing VOR der Vektorerzeugung.',
        auditQuestion: 'Werden personenbezogene Daten vor der Berechnung von Embeddings vollständig maskiert oder anonymisiert?',
        recommendedMitigation: 'Ingress-DLP-Filterung vor Vektorisierung und Verschlüsselung von Vektor-Indizes.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 10', 'Article 15'],
        controlTitles: ['Data Governance', 'Cybersecurity'],
        requirementSummary: 'Schutz von Trainings- und Inferenzvektoren vor unberechtigter Rekonstruktion.',
        auditQuestion: 'Werden mathematische Inversionsangriffe im Risikomanagementplan adressiert?',
        recommendedMitigation: 'Differential Privacy Rauschen bei geteilten Vektor-Indizes.'
      }
    }
  },
  {
    riskId: 'risk-rag-cross-tenant-leak',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-RAG-01', 'DSGAI-ART24'],
        controlTitles: ['Strikte Mandantentrennung in RAG-Pipelines', 'Verantwortlichkeit des Verantwortlichen'],
        requirementSummary: 'Zwingende kryptografische Mandanten- und Berechtigungsprüfung vor Kontextinjektion.',
        auditQuestion: 'Wird verhindert, dass Vektor-Suchen Dokumente aus anderen Abteilungen oder Mandanten zurückgeben?',
        recommendedMitigation: 'Row-Level Security (RLS) und signierte Tenant-Filter in jeder Vektor-Query.'
      },
      'iso-42001': {
        frameworkId: 'iso-42001',
        coverage: 'FULL',
        controlIds: ['A.6.2.8', 'A.7.4'],
        controlTitles: ['Zugriffskontrolle für KI-Datenbanken', 'Datenschutz-Folgenabschätzung'],
        requirementSummary: 'Formelle Zugriffsbeschränkungen für Wissensdatenbanken in KI-Systemen.',
        auditQuestion: 'Sind Mandantenfilter durch automatisierte Tests gegen ACL-Bypass abgesichert?',
        recommendedMitigation: 'Regelmäßige automatisierte Mandanten-Penetrationstests.'
      }
    }
  },
  {
    riskId: 'risk-model-memorization-pii',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-MEM-02', 'DSGAI-ART5'],
        controlTitles: ['Memorization-Vermeidung & Datenminimierung', 'Grundsätze der Verarbeitung'],
        requirementSummary: 'Verhinderung von wörtlicher Speicherung und Wiedergabe seltener PII-Sequenzen aus Trainingsdaten.',
        auditQuestion: 'Wird das Feintuning mit DP-SGD (Differentially Private SGD) oder Deduplizierung durchgeführt?',
        recommendedMitigation: 'Pre-Training De-Duplizierung und Ausgangs-DLP-Filter gegen PII-Muster.'
      }
    }
  },
  {
    riskId: 'risk-telemetry-prompt-leak',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-LOG-01', 'DSGAI-ART5-1E'],
        controlTitles: ['Datenschutzfreundliches Audit-Logging', 'Speicherbegrenzung'],
        requirementSummary: 'Verschlüsselte Speicherung von Inferenz-Logs mit automatisierter PII-Maskierung und Löschung nach max. 90 Tagen.',
        auditQuestion: 'Werden Nutzer-Prompts vor dem Schreiben in Monitoring-Tools anonymisiert?',
        recommendedMitigation: 'Automatisierte PII-Maskierung vor Log-Ingestion und definierte Haltedauern (TTL).'
      }
    }
  },
  {
    riskId: 'risk-biometric-profiling',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-BIO-01', 'DSGAI-ART9'],
        controlTitles: ['Verbot biometrischer Kategorisierung & Emotionserkennung', 'Besondere Kategorien von Daten'],
        requirementSummary: 'Strikte Durchsetzung des Verbots unzulässiger biometrischer Fernidentifikation und Emotionserkennung.',
        auditQuestion: 'Ist das System frei von verbotener Emotionserkennung am Arbeitsplatz oder im öffentlichen Raum?',
        recommendedMitigation: 'Grundrechte-Folgenabschätzung (FRIA) und technische Sperren gegen Remote Identification.'
      },
      'eu-ai-act': {
        frameworkId: 'eu-ai-act',
        coverage: 'FULL',
        controlIds: ['Article 5', 'Article 6', 'Article 27'],
        controlTitles: ['Verbotene Praktiken (Art. 5)', 'Hochrisiko-Klassifizierung', 'Grundrechte-Folgenabschätzung'],
        requirementSummary: 'Zwingendes Verbot biometrischer Echtzeit-Fernidentifikation im öffentlichen Raum ohne engste Ausnahmen.',
        auditQuestion: 'Liegt bei biometrischer Verarbeitung eine Genehmigung und CE-Zertifizierung vor?',
        recommendedMitigation: 'Konformitätsbewertungsverfahren und zwingende FRIA-Durchführung.'
      }
    }
  },
  {
    riskId: 'risk-shadow-ai-egress',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-SHADOW-01', 'DSGAI-ART44'],
        controlTitles: ['Schatten-KI & Drittlandstransfer-Prävention', 'Internationale Datentransfers'],
        requirementSummary: 'Zentrales Enterprise AI Gateway zur Blockade unautorisierter Cloud-Modellaufrufe.',
        auditQuestion: 'Werden direkte API-Aufrufe an externe LLM-Provider über ein zentrales Sicherheits-Gateway geroutet?',
        recommendedMitigation: 'Domain-Whitelisting und Zero-Data-Retention AV-Verträge nach Art. 28 DSGVO.'
      }
    }
  },
  {
    riskId: 'risk-machine-unlearning-deficit',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-UNLEARN-01', 'DSGAI-ART17'],
        controlTitles: ['Machine Unlearning & Recht auf Löschung', 'Recht auf Löschung (Art. 17)'],
        requirementSummary: 'Fähigkeit zur Entfernung personenbezogener Daten aus Modellgewichten oder LoRA-Adaptern.',
        auditQuestion: 'Ist die Architektur modular aufgebaut (z.B. LoRA / RAG), sodass Daten gelöscht werden können, ohne das Basismodell neu trainieren zu müssen?',
        recommendedMitigation: 'Auslagerung variabler Fakten in RAG-Speicher und verwerfbare LoRA-Adapter.'
      }
    }
  },
  {
    riskId: 'risk-lora-checkpoint-leak',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-CHECK-01'],
        controlTitles: ['Sicherung von Modell-Checkpoints & LoRA-Adaptern'],
        requirementSummary: 'Verschlüsselung und IAM-Zugriffsschutz für Feintuning-Adapter in Modell-Registries.',
        auditQuestion: 'Werden Modellgewichte und LoRA-Checkpoints verschlüsselt und in privaten Repositories gehalten?',
        recommendedMitigation: 'Private Enterprise Registries mit Signaturprüfung (Cosign/Sigstore).'
      }
    }
  },
  {
    riskId: 'risk-prompt-exfiltration-gdpr',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-EXFIL-01', 'DSGAI-ART33'],
        controlTitles: ['Schutz vor automatisierter Massenexfiltration', 'Meldung von Verletzungen'],
        requirementSummary: 'Ratenbegrenzung und Mengengrenzen für PII in Modellausgaben zur Verhinderung von Scraping.',
        auditQuestion: 'Sind Obergrenzen für die Ausgabe personenbezogener Daten pro Inferenz-Antwort aktiv?',
        recommendedMitigation: 'Automatische Alarme und Drosselung bei repetitiven Abfragen nach Personendaten.'
      }
    }
  },
  {
    riskId: 'risk-multimodal-purpose-limitation',
    mappings: {
      'dsgai-2026': {
        frameworkId: 'dsgai-2026',
        coverage: 'FULL',
        controlIds: ['DSGAI-MULTI-01', 'DSGAI-ART5-1B'],
        controlTitles: ['Zweckbindung bei multimodaler Inferenz', 'Zweckbindung'],
        requirementSummary: 'Automatische Vorfilterung (Background Blurring) bei Video- und Audio-Eingaben.',
        auditQuestion: 'Werden nicht zweckrelevante Hintergrundinformationen (z.B. Gesichter im Hintergrund) vor Modellübergabe geschwärzt?',
        recommendedMitigation: 'Privacy by Default Vorfilterung und sofortiges Verwerfen von Rohdaten.'
      }
    }
  }
];
