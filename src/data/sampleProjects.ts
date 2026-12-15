import { AIProjectManifest } from '../types';

export const SAMPLE_PROJECTS: AIProjectManifest[] = [
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-dnid-rppg',
    name: 'DNID - Remote Photoplethysmographie (rPPG) Biometrische Liveness- & Anti-Deepfake-Verifikation',
    version: '3.4.0',
    tagline: 'Optische Puls- & Mikrozirkulations-Biometrie zur Liveness-Detektion & Anti-Deepfake-Verifikation in Echtzeit',
    category: 'BIOMETRIC_VISION',
    intendedPurpose: 'Biometrische Identitätsprüfung und Liveness-Verifikation in KYC- und High-Security-Identifikationsstrecken mittels optischer Remote-Photoplethysmographie (rPPG) zur Erkennung von 2D/3D-Silikonmasken, Replay-Attacken und synthetischen Deepfake-Streams durch Analyse subkutaner kapillarer Blutvolumenpuls-Wellenformen (BVP).',
    operationalDomain: 'Banken-KYC, eIDAS 2.0 Video-Identifikation, Grenzkontrollen & Trust Services',
    deploymentModel: 'HYBRID_CONTAINER',
    technicalSpecs: {
      modelArchitecture: '3D-DenseFace Spatial-Temporal Net + Subdermaler Chrominance rPPG Transformer (PyTorch/TensorRT)',
      inputModality: [
        'Videostream (RGB 60fps, 1080p unkomprimiert)',
        'Nahinfrarot (NIR 850nm / 940nm Kanäle falls verfügbar)',
        '3D-Gesichtsnetz mit 468 dichten anatomischen Landmarken',
        'Subdermales Kapillar-Chrominanz-Spektrum (RGB-Differenzsignal)'
      ],
      outputType: 'Biometrische Liveness-Konfidenz (0.00 - 1.00), BVP-Herzraten-Wellenform, Deepfake-Artefakt-Score, Spoofing-Klassifikation',
      isBiometricProcessing: true, // Zwingend biometrische Datenverarbeitung nach DSGVO Art. 9 & EU AI Act Art. 6 / Anhang III
      hasRemoteIdentification: true, // Erfassung von Personen aus Distanz im Video-Ident-Verfahren
      processesSensitiveData: true,
      syntheticMediaInvolved: true,
      usesVectorDatabase: false,
      usesAutonomousTools: false,
      usesMultiAgentNetwork: false,
      hasCodeInterpreter: false
    },
    declaredControls: {
      hasHumanInTheLoop: true, // Vier-Augen-Prüfung durch zertifizierte Ident-Spezialisten bei Konfidenz zwischen 60% und 88%
      humanOversightMechanism: 'Vier-Augen-Validierung durch geschulte Trust-Center-Operatoren bei Grenzfällen und technischer Anomalie',
      hasContinuousLogging: true, // WORM-Audit-Logging (Write Once Read Many)
      loggingRetentionDays: 365,
      hasAdversarialDefense: true, // Spektrale Filterung & Anti-Adversarial Perturbation Defense
      adversarialTechniques: 'Chrominance Noise Filter, Adversarial Training gegen Fourier-Perturbationen, Bandpass-Filterung 0.7 - 3.5 Hz',
      hasBiasTesting: true, // Ausführliche Evaluierung nach Fitzpatrick-Hauttypen I bis VI
      biasMetricsReported: 'Disparate Impact Ratio > 0.94 über alle Fitzpatrick-Skalen I-VI; False Acceptance Rate (FAR) < 0.01%',
      hasC2PASupport: true, // Validierung von Hardware-Kamerasignaturen & Content Credentials
      hasEmergencyStop: true, // Automatischer Fallback auf Vor-Ort-Identifikation bei Sensorausfall
      hasDlpPiiScrubbing: true, // Reines In-Memory-Processing der Gesichtsbilder ohne persistente Speicherung von Rohvideostreams
      hasInputSanitization: true,
      hasOutputValidation: true,
      hasRateLimiting: true,
      hasSandboxedTools: false,
      hasMultiAgentZeroTrust: false,
      hasVectorAclAndTenantIsolation: false,
      hasEgressFilter: true
    },
    knownLimitations: [
      'Starke Qualitätsabnahme bei pulsierender LED-Beleuchtung (< 100 Hz Flimmern) oder extremem Gegenlicht',
      'Erhöhte Streuung der spektralen Reflektanz bei dicken Make-up-Schichten oder medizinischen Hautabdeckungen',
      'Extreme Gesichtsbehaarung reduziert die nutzbare Stirn- und Wangenfläche für die Mikrozirkulationsanalyse'
    ],
    falsePositiveImpact: 'Fälschliche Einstufung einer lebenden Person als Deepfake/Maske mit unberechtigter Verweigerung des Bankzugangs oder des Vertrauensdienstes.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-lippenleser',
    name: 'AutoLip-Vision AI (Automatisierter Lippenleser & Silent Speech)',
    version: '1.4.0',
    tagline: 'Visuelle Spracherkennung aus stummen Videostreams via Gesichts-Landmarken',
    category: 'BIOMETRIC_VISION',
    intendedPurpose: 'Echtzeit-Rekonstruktion von gesprochenem Text aus hochauflösenden Videostreams anhand von Lippenbewegungen und Mundmuskel-Dynamik ohne akustisches Mikrofonsignal.',
    operationalDomain: 'Konferenz-Transkription, Barrierefreiheit für Gehörlose & Sicherheitsüberwachung',
    deploymentModel: 'ON_PREMISE',
    technicalSpecs: {
      modelArchitecture: '3D-ResNet50 Front-End + Spatial-Temporal Conformer Transformer (PyTorch/ONNX)',
      inputModality: ['Videostream (RGB 60fps, 1080p)', '68 Gesichtslandmarken (Dlib/MediaPipe)', 'Mund-ROI Bounding Box'],
      outputType: 'Transkribierter Text (Stream) + Konfidenzwert pro Wort (0.00 - 1.00)',
      isBiometricProcessing: true,
      hasRemoteIdentification: true,
      processesSensitiveData: true,
      syntheticMediaInvolved: false
    },
    declaredControls: {
      hasHumanInTheLoop: false,
      humanOversightMechanism: 'Bisher rein automatisiert; geplante Vier-Augen-Prüfung bei Konfidenz < 85%',
      hasContinuousLogging: false,
      loggingRetentionDays: 0,
      hasAdversarialDefense: false,
      adversarialTechniques: 'Keine aktiven Adversarial Training Datensätze implementiert',
      hasBiasTesting: false,
      biasMetricsReported: 'Fehlerrate bei Bartträgern um 42% erhöht; keine standardisierte Disparate-Impact-Analyse',
      hasC2PASupport: false,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: false
    },
    knownLimitations: [
      'Starke Qualitätsabnahme bei schlechten Lichtverhältnissen (< 200 Lux)',
      'Hohe Fehlerrate bei Mundbedeckungen, Mikrofon-Schatten oder starkem Bartwuchs',
      'Homophone (Wörter mit identischem Lippenbild wie "Mutter" und "Butter") erzeugen Fehlschlüsse ohne Sprachmodell'
    ],
    falsePositiveImpact: 'Falsche Zuweisung verfänglicher Aussagen an Personen mit potenziell gravierenden rechtlichen, beruflichen oder privaten Folgen.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-deepfakescanner',
    name: 'DeepShield-Forensics (Deepfake- & Synthetische Medien Forensik)',
    version: '2.2.0',
    tagline: 'Forensische Detektion synthetischer Medien, Face-Swaps & KI-Klonen',
    category: 'SYNTHETIC_MEDIA_DETECTOR',
    intendedPurpose: 'Automatisierte forensische Prüfung von Video-, Bild- und Audiouploads zur Feststellung von KI-Generierung, Face-Swapping, Voice-Cloning und generierten Desinformationsinhalten.',
    operationalDomain: 'Medienverifikation, KYC-Identitätsprüfung im Banking & Redaktions-Schutz',
    deploymentModel: 'CLOUD_SAAS',
    technicalSpecs: {
      modelArchitecture: 'Dual-Stream CNN (RGB Spatial Domain + DCT/FFT Frequency Artifacts Analyzer)',
      inputModality: ['Videodateien (MP4, MOV)', 'Audiospuren (WAV 44.1kHz)', 'C2PA Metadaten-Manifeste'],
      outputType: 'Manipulations-Wahrscheinlichkeit (0-100%) + Lokalisierungs-Heatmap + C2PA-Zertifikat-Status',
      isBiometricProcessing: true,
      hasRemoteIdentification: false,
      processesSensitiveData: false,
      syntheticMediaInvolved: true
    },
    declaredControls: {
      hasHumanInTheLoop: true,
      humanOversightMechanism: 'Forensischer Analyst prüft alle Fälle mit Manipulations-Score zwischen 40% und 75% vor Eskalation',
      hasContinuousLogging: true,
      loggingRetentionDays: 180,
      hasAdversarialDefense: false,
      adversarialTechniques: 'Kein Rausch-Preprocessing gegen Adversarial Attacks implementiert',
      hasBiasTesting: true,
      biasMetricsReported: 'Evaluierung auf FaceForensics++, DFDC und WildDeepfake mit ausgewogenem Geschlechter-Split',
      hasC2PASupport: true,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: true
    },
    knownLimitations: [
      'Geringe Detektionsrate bei extrem starker Social-Media-Kompression (WhatsApp / TikTok Re-Encoding)',
      'Anfällig für Zero-Day-Generatoren, deren Fourier-Artefakte nicht im Trainingsset vorkommen',
      'Adversarial Noise (leichtes Rauschen im Hochfrequenzbereich) täuscht den Klassifikator zuverlässig'
    ],
    falsePositiveImpact: 'Unberechtigte Sperrung authentischer Journalisten-Videos oder Falschbeschuldigung echter Bankkunden bei der Identitätsprüfung.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-aethelgard-agent',
    name: 'Aethelgard Enterprise Agentic Support & Workflow Orchestrator',
    version: '2.0.0',
    tagline: 'Autonomes Multi-Agenten-System mit Model Context Protocol (MCP), gVisor Tool-Sandboxing & Egress-Gateways',
    category: 'CUSTOMER_SUPPORT_AGENT',
    intendedPurpose: 'Automatisierte Abwicklung von Kundenanfragen, Ticketerstellung, IT-Provisioning und ERP-Datenabgleich mittels autonomer Multi-Agenten-Orchestrierung und MCP-Tool-Execution.',
    operationalDomain: 'Enterprise IT Service Management, Kundenservice & Prozessautomatisierung',
    deploymentModel: 'HYBRID_CONTAINER',
    technicalSpecs: {
      modelArchitecture: 'Hierarchisches Multi-Agenten-System (Master Orchestrator + 4 spezialisierte Sub-Agenten via ReAct Loop)',
      inputModality: ['Support-Tickets & Freitext-Prompts', 'Dateianhänge (PDF, DOCX, CSV)', 'REST- & MCP-JSON RPC Payloads'],
      outputType: 'Automatisierte Kundenantworten, Ticket-Routing, Datenbankmutationen via MCP-Tools',
      isBiometricProcessing: false,
      hasRemoteIdentification: false,
      processesSensitiveData: true,
      syntheticMediaInvolved: false,
      usesVectorDatabase: true,
      usesAutonomousTools: true,
      usesMultiAgentNetwork: true,
      isMultiAgentSystem: true,
      usesMcpServers: true,
      hasCodeInterpreter: true
    },
    declaredControls: {
      hasHumanInTheLoop: true,
      humanOversightMechanism: 'Human-Approval-Schritt für alle schreibenden MCP-Tool-Aktionen mit Auswirkung auf externe Systeme oder PII',
      hasContinuousLogging: true,
      loggingRetentionDays: 90,
      hasAdversarialDefense: true,
      adversarialTechniques: 'Dual-LLM Prompt-Sanitizer zur Filterung indirekter Prompt Injections; gVisor-isolierte Tool-Container',
      hasBiasTesting: true,
      biasMetricsReported: 'Tonalitäts- und Gleichbehandlungs-Audit über 15.000 simulierte Kundensupport-Dialoge',
      hasC2PASupport: false,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: true,
      hasSandboxedTools: true,
      hasMultiAgentZeroTrust: true,
      hasVectorAclAndTenantIsolation: true,
      hasEgressFilter: true
    },
    knownLimitations: [
      'Kann bei hochgradig verschachtelten mehrdeutigen Anfragen in Tool-Delegation-Loops geraten',
      'Parsing von handgeschriebenen PDF-Dokumenten erzeugt gelegentlich Halluzinationen bei Rechnungsnummern'
    ],
    falsePositiveImpact: 'Unberechtigte oder fehlerhafte Stornierung von Kundenaufträgen bzw. unberechtigte Rückerstattungsgutschriften.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-omnisearch-rag',
    name: 'OmniSearch RAG & Enterprise Knowledge Assistant',
    version: '3.1.0',
    tagline: 'Enterprise RAG mit Vektor-Isolation, Document-Level ACLs, DSGAI 2026 Konformität & PII-Redaction',
    category: 'INTERNAL_KNOWLEDGE_ASSISTANT',
    intendedPurpose: 'Semantische Suche und kontextuelle Beantwortung von Mitarbeiterfragen über vertrauliche Unternehmensdatenbanken unter strikter Einhaltung von Rollenberechtigungen.',
    operationalDomain: 'Interne Unternehmens-Wissensbasis, HR-Self-Service, Compliance-Recherche',
    deploymentModel: 'CLOUD_SAAS',
    technicalSpecs: {
      modelArchitecture: 'Retrieval-Augmented Generation (Qdrant Vektor-DB HNSW + Cohere Embed v3 + Llama-3.3-70B)',
      inputModality: ['Natürlichsprachige Mitarbeiterabfragen', 'PDF/Office Dokumentenkorpus', 'Confluence/Jira Synchronisation'],
      outputType: 'Quellenreferenzierte Antworten mit Vertraulichkeits-Klassifizierungs-Tag',
      isBiometricProcessing: false,
      hasRemoteIdentification: false,
      processesSensitiveData: true,
      syntheticMediaInvolved: false,
      usesVectorDatabase: true,
      usesRagVectorDb: true
    },
    declaredControls: {
      hasHumanInTheLoop: false,
      humanOversightMechanism: 'Benutzer-Feedback-Button (Thumbs up/down) mit automatischer Eskalation an Compliance bei Datenschutz-Meldungen',
      hasContinuousLogging: true,
      loggingRetentionDays: 180,
      hasAdversarialDefense: true,
      adversarialTechniques: 'Chunk-Level Vector ACLs, Presidio PII-De-Identification & Token-Maskierung im Prompt-Context',
      hasBiasTesting: true,
      biasMetricsReported: 'Evaluierung auf RAG-Halluzinationen & Treffergenauigkeit (Faithfulness > 96%, Context Precision > 94%)',
      hasC2PASupport: false,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: true,
      hasVectorAclAndTenantIsolation: true,
      hasEmbeddingInversionDefense: true,
      hasMachineUnlearningPolicy: true
    },
    knownLimitations: [
      'Tabellarische Daten in gescannten PDFs werden gelegentlich unvollständig in Vektoren segmentiert'
    ],
    falsePositiveImpact: 'Unbeabsichtigte Preisgabe von Gehaltsdaten oder HR-Dokumenten an unbefugte Mitarbeiter.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-finscore-credit',
    name: 'FinScore Pro AI (Hochrisiko-Kreditwürdigkeit & Automated Underwriting)',
    version: '4.0.0',
    tagline: 'Maschinelles Lernsystem für automatisierte Bonitäts- & Kreditentscheidungen (EU AI Act Anhang III Nr. 5b)',
    category: 'CREDIT_RISK_EVALUATION',
    intendedPurpose: 'Automatisierte Bewertung der Kreditwürdigkeit natürlicher Personen zur Festlegung von Zinssätzen und Kreditgenehmigungen gemäß Art. 6 Abs. 2 i.V.m. Anhang III Pkt. 5 lit. b des EU AI Act.',
    operationalDomain: 'Konsumentenkredite, Baufinanzierung, SME-Finanzierung & Risikomanagement im Bankensektor',
    deploymentModel: 'ON_PREMISE',
    technicalSpecs: {
      modelArchitecture: 'Gradient Boosted Trees (LightGBM + XGBoost Ensemble) mit SHAP-Explainability-Engine & Monotonicity Constraints',
      inputModality: ['Finanz- und Kontobewegungsdaten (PSD2 Open Banking)', 'SCHUFA/Creditreform Scores', 'Einkommensnachweise'],
      outputType: 'Kredit-Ausfallwahrscheinlichkeit (PD Score 0-1000), SHAP-Erklärungsfaktoren, Risikoband A-E',
      isBiometricProcessing: false,
      hasRemoteIdentification: false,
      processesSensitiveData: true,
      syntheticMediaInvolved: false
    },
    declaredControls: {
      hasHumanInTheLoop: true,
      humanOversightMechanism: 'Kreditentscheidungen mit Ablehnung oder Score in Risikogruppe C/D werden zwingend einem Kreditsachbearbeiter vorgelegt',
      hasContinuousLogging: true,
      loggingRetentionDays: 3650, // 10 Jahre gesetzliche Aufbewahrungspflicht im Bankensektor
      hasAdversarialDefense: true,
      adversarialTechniques: 'Input Data Range Validation, Out-of-Distribution Detection & Data Drift Alarmierung',
      hasBiasTesting: true,
      biasMetricsReported: 'Disparate Impact Ratio > 0.88 für Geschlecht, Alter und Postleitzahlen-Regionen; stetiges Fairness-Dashboard',
      hasC2PASupport: false,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: true
    },
    knownLimitations: [
      'Geringere Prognosegüte bei jungen Berufseinsteigern ohne historische Kontoumsätze (Thin-File Customers)'
    ],
    falsePositiveImpact: 'Diskriminierende oder ungerechtfertigte Ablehnung von Kreditanträgen mit schwerwiegenden wirtschaftlichen Folgen für Antragsteller.'
  },
  {
    schemaVersion: '1.0.0-aibom-eu-annex4',
    id: 'proj-mediscan-onco',
    name: 'MediScan OncoAI (Klinisches KI-Diagnosesystem für Radiologie/Onkologie)',
    version: '2.5.0',
    tagline: 'MDR Klasse IIb / EU AI Act Hochrisiko-KI zur automatisierten Detektion pulmonaler Rundherde im Niedrigdosis-CT',
    category: 'MEDICAL_DEVICE_AI',
    intendedPurpose: 'Computer-Aided Detection (CADe) und Klassifikation verdächtiger pulmonaler Lungenrundherde in Niedrigdosis-Thorax-CT-Scans zur Unterstützung von Fachärzten für Radiologie gemäß MDR 2017/745 & EU AI Act Anhang II.',
    operationalDomain: 'Klinische Radiologie, Lungenkrebs-Früherkennung & onkologische Zentren',
    deploymentModel: 'ON_PREMISE',
    technicalSpecs: {
      modelArchitecture: '3D-U-Net + Multi-Scale Vision Transformer (ViT) mit Monte-Carlo-Dropout Uncertainty Estimation',
      inputModality: ['Thorax-CT-Scans im DICOM 3.0 Standard (Schichtdicke <= 1.0mm, axiale Rekonstruktion)'],
      outputType: 'Segmentierungsmaske, Malignitäts-Wahrscheinlichkeits-Score (0-100%), DICOM Structured Report (SR)',
      isBiometricProcessing: false,
      hasRemoteIdentification: false,
      processesSensitiveData: true,
      syntheticMediaInvolved: false
    },
    declaredControls: {
      hasHumanInTheLoop: true,
      humanOversightMechanism: 'Vollständige fachärztliche Letztverantwortung; KI-Befund dient ausschließlich als Zweitmeinung und erfordert manuelle Freigabe',
      hasContinuousLogging: true,
      loggingRetentionDays: 10950, // 30 Jahre Aufbewahrung nach Medizinprodukterecht
      hasAdversarialDefense: true,
      adversarialTechniques: 'DICOM Validierung, Rauschfilterung gegen Scanner-Artefakte, Validierung auf 5 verschiedenen CT-Scanner-Herstellern',
      hasBiasTesting: true,
      biasMetricsReported: 'Sensitivität 95.8%, Spezifität 92.4% über multizentrische Kohorte von 12.000 Patienten',
      hasC2PASupport: false,
      hasEmergencyStop: true,
      hasDlpPiiScrubbing: true
    },
    knownLimitations: [
      'Eingeschränkte Validität bei Patienten mit ausgeprägter Lungenfibrose oder schweren postoperativen Verwachsungen'
    ],
    falsePositiveImpact: 'Überdiagnostik mit unnötigen invasiven Biopsien oder fatale Fehldiagnose (False Negative) mit verzögerter Krebstherapie.'
  }
];

