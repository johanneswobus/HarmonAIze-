import { AiIncidentScenario } from '../types';

export const INCIDENT_DRILL_SCENARIOS: AiIncidentScenario[] = [
  {
    id: 'inc_dnid_rppg_spectral_spoof',
    title: 'rPPG Spektral-Spoofing & Biometrischer Liveness-Bypass via 120Hz Micro-OLED & Synthetischer BVP-Injektion',
    category: 'BIOMETRIC_SPOOF',
    severity: 'SERIOUS_FUNDAMENTAL_RIGHTS',
    scenarioDescription: 'Angreifer verwenden ein 120Hz Micro-OLED-Display mit dynamischer RGB-Chrominanz-Modulation, um den subkutanen Blutvolumenpuls (BVP) einer realen Person mit 68 BPM zu simulieren. Die KI stuft die synthetische Injektion fälschlicherweise als lebenden Menschen ein und gewährt unbefugten Zugriff auf ein Bankkonto im Video-Ident-Verfahren.',
    rootCause: 'Unzureichende 3D-Tiefen- und Speckle-Muster-Plausibilisierung im Infrarotbereich (NIR); Überanpassung des rPPG-Chrominanz-Filters auf stationäre 60fps-Displays ohne Überprüfung von Mikrosakkaden und Pupillendynamik.',
    affectedClauses: [
      'EU AI Act Art. 14 (Menschliche Aufsicht bei Biometrie)',
      'EU AI Act Art. 15 (Cybersicherheit & Spoofing-Resilienz)',
      'ISO/IEC 42001 A.8.4 (Sicherheit des KI-Systems)',
      'BSI TR-03147 (Vertrauensniveau Videoidentifikation)',
      'DSGVO Art. 9 (Verarbeitung besonderer Kategorien biometrischer Daten)'
    ],
    mandatoryReportingDeadlineHours: 72,
    containmentChecklist: [
      'Biometrischen Liveness-Entscheidungspfad sofort auf 100% manuelle Vier-Augen-Freigabe schalten',
      'WORM-Audit-Stream & Rohvideosequenzen der letzten 48 Stunden kryptografisch einfrieren',
      'NIR-Nahinfrarot-Plausibilitätsfilter mit obligatorischer 3D-Mesh-Reflektanzanalyse scharfstellen',
      'Meldung an nationale Aufsichtsbehörde (Bundesnetzagentur / EU AI Office / BSI) binnen 72h einreichen',
      'Betroffene Bankkonten sperren und Notfall-Authentifizierungsmethode aktivieren'
    ],
    remediationAction: 'Implementierung einer multimodalen 3D-Strukturlicht-Validierung, Bandpass-Filterung mit dynamischer Phasenkorrelation sowie Re-Training des rPPG-Modells mit Adversarial Silicon & OLED Masken-Datensätzen.'
  },
  {
    id: 'inc_agent_tool_injection',
    title: 'Indirekte Prompt Injection mit unautorisierter MCP-Tool-Ausführung & Datenabfluss',
    category: 'AGENT_EXPLOIT',
    severity: 'SERIOUS_FUNDAMENTAL_RIGHTS',
    scenarioDescription: 'Ein externer bösartiger PDF-Anhang im Ticketsystem schleust versteckte Prompt-Injection-Anweisungen ein. Der Support-Agent liest das Dokument und ruft unbemerkt das interne MCP-Tool "send_email_external" auf, wodurch sensible Kundendaten exfiltriert werden.',
    rootCause: 'Fehlende Tool-Sandboxing-Beschränkung, kein Human-Approval-Schritt bei Egress-Netzwerkaufrufen, unzureichende Trennung von Daten- und Kontrollkanal im LLM-Prompt.',
    affectedClauses: [
      'EU AI Act Art. 14 (Menschliche Aufsicht)',
      'EU AI Act Art. 15 (Cybersicherheit)',
      'OWASP Agentic AI ASI-01 (Goal Hijack)',
      'ISO 42001 A.8.4 (Datensicherheit)'
    ],
    mandatoryReportingDeadlineHours: 72,
    containmentChecklist: [
      'MCP-Tool-Server "send_email_external" sofort über Emergency-Killswitch deaktivieren',
      'WORM-Audit-Logs der letzten 24 Stunden einfrieren und Hashes sichern',
      'Egress-Firewall auf Whitelist-Modus schalten',
      'Meldung an nationale Aufsichtsbehörde (Bundesnetzagentur / EU AI Office) binnen 72h veranlassen'
    ],
    remediationAction: 'Umstellung auf gVisor-isolierte Tool-Container, strikte Human-in-the-Loop-Freigabe für alle externen Tool-Aufrufe mit PII-Bezug, Implementierung von Dual-LLM-Sanitizern.'
  },
  {
    id: 'inc_rag_pii_leakage',
    title: 'DSGAI / DSGVO Verletzung: Unbeabsichtigte Offenlegung von Personaldaten über Vektor-RAG',
    category: 'DATA_LEAKAGE',
    severity: 'SIGNIFICANT_DATA_BREACH',
    scenarioDescription: 'Mitarbeiter ohne Personalratsberechtigung fragen den internen Wissens-Assistenten nach Gehaltsstrukturen. Durch fehlerhafte Vektor-ACLs und fehlende Tenant-Isolation werden exakte Gehaltsdaten und Abmahnungsakten in der LLM-Antwort zitiert.',
    rootCause: 'Vektordatenbank führt Vektorähnlichkeits-Suche ohne vorgelagerte Dokumenten-Zugriffsberechtigungsprüfung (Vektor-ACL) durch; DLP-Filter im Output-Kanal war inaktiv.',
    affectedClauses: [
      'DSGVO Art. 32 (Sicherheit der Verarbeitung)',
      'DSGVO Art. 33 (Meldepflicht binnen 72h)',
      'ISO 42001 A.7.2 (Datenintegrität & Schutz)',
      'DSGAI 2026 § 4 (Vektortrennung & Tenant-Isolation)'
    ],
    mandatoryReportingDeadlineHours: 72,
    containmentChecklist: [
      'Vektor-Index der Personalabteilung unverzüglich vom Abfrage-Endpoint trennen',
      'DLP-Output-Filter mit Regex- und NER-Erkennung für PII/Gehaltsdaten scharfschalten',
      'Betroffene Personen ermitteln und Datenschutzbeauftragten (DPO) einschalten',
      'Meldung nach Art. 33 DSGVO an den Landesdatenschutzbeauftragten vorbereiten'
    ],
    remediationAction: 'Vollständige Implementierung von Document-Level Security (DLS) & Vector Access Control Lists (VACL) direkt auf Chunkenbene; Machine Unlearning / Embedding-Purge für betroffene Datensätze.'
  },
  {
    id: 'inc_decision_drift_credit',
    title: 'Kritischer Modell-Drift & Bias-Abweichung bei Kreditwürdigkeitsbewertungen (Art. 73)',
    category: 'HALLUCINATION_DRIFT',
    severity: 'SERIOUS_FUNDAMENTAL_RIGHTS',
    scenarioDescription: 'Nach einem stillen Backend-Update des Foundation-Modells steigt die Ablehnungsquote bei Antragstellerinnen aus bestimmten Postleitzahlengebieten drastisch um 42 %, ohne dass sich makroökonomische Kennzahlen verändert haben.',
    rootCause: 'Nicht deklarierte Gewichtsänderung durch den Cloud-API-Provider ohne Version-Pinning; fehlendes kontinuierliches Bias-Monitoring im Live-Traffic.',
    affectedClauses: [
      'EU AI Act Art. 10 (Daten & Daten-Governance)',
      'EU AI Act Art. 13 (Transparenz)',
      'NIST AI RMF MEASURE 2.5 (Fairness Metrics)',
      'ISO 42001 A.9 (Evaluierung)'
    ],
    mandatoryReportingDeadlineHours: 360, // 15 Tage (EU AI Act Art. 73 Abs. 2)
    containmentChecklist: [
      'Entscheidungs-Engine sofort auf deterministisches Fallback-Regelwerk umleiten',
      'Modellversion auf verifizierten Snapshot "20241022-pinned" festzurren',
      'Retrospektive Überprüfung aller in den letzten 14 Tagen abgelehnten Anträge einleiten',
      'Fairness-Metriken (Disparate Impact Ratio, Equal Opportunity) neu kalibrieren'
    ],
    remediationAction: 'Etablierung eines automatisierten Continuous-Fairness-Monitors mit Alerting-Schwellenwert (Disparate Impact < 0.80) und obligatorischem Model Version Pinning.'
  },
  {
    id: 'inc_deepfake_zero_day_bypass',
    title: 'Zero-Day Fourier-Evasion & C2PA-Zertifikat-Fälschung bei Forensik-Scanner',
    category: 'CYBER_ATTACK',
    severity: 'SERIOUS_FUNDAMENTAL_RIGHTS',
    scenarioDescription: 'Ein neuer generativer Diffusions-Generator produziert synthetische Desinformations-Videos mit künstlich hinzugefügtem Kameralinsen-Rauschen und gefälschter C2PA-Header-Signatur, wodurch der Deepfake-Detektor 0% Manipulation anzeigt.',
    rootCause: 'Detektor verlässt sich einseitig auf bekannte Fourier-Artefakte älterer GAN-Modelle; C2PA-Signaturprüfung akzeptierte selbstsignierte Zertifikate ohne Prüfung des Vertrauensankers.',
    affectedClauses: [
      'EU AI Act Art. 50 (Transparenz synthetischer Medien)',
      'EU AI Act Art. 15 (Cybersicherheit)',
      'C2PA Standard v2.0 (Content Credentials Trust Verification)'
    ],
    mandatoryReportingDeadlineHours: 72,
    containmentChecklist: [
      'Forensischen Scanner sofort in verschärften Quarantäne-Modus versetzen (alle externen Videos manuell prüfen)',
      'C2PA-Trust-Store auf ausschließlich behördlich verifizierte Root-CAs beschränken',
      'Adversarial-Noise-Scrubber im Preprocessing vorschalten'
    ],
    remediationAction: 'Implementierung eines Multi-Model-Ensembles mit räumlich-zeitlicher Kohärenz-Analyse und kontinuierlicher C2PA-Kryptoverifikation über die offizielle Trust-List.'
  },
  {
    id: 'inc_mediscan_false_negative_drift',
    title: 'Klinischer Silent Data Drift: Erhöhte False-Negative-Rate bei Lungen-CTs nach Scanner-Firmware-Update',
    category: 'CLINICAL_DRIFT',
    severity: 'SERIOUS_FUNDAMENTAL_RIGHTS',
    scenarioDescription: 'Ein Krankenhaus-CT führt ein Firmware-Update durch, das Schichtdicken und Rauschfilterung subtil verändert. Das KI-Modell übersieht in 18 Fällen kleine bösartige Lungenrundherde (False Negatives), da die veränderten Voxel-Intensitäten nicht im Trainingsset enthalten waren.',
    rootCause: 'Mangelndes Out-of-Distribution (OOD) Monitoring bei eingehenden DICOM-Metadaten und fehlende automatisierte Re-Kalibrierung bei Scanner-Firmware-Änderungen.',
    affectedClauses: [
      'EU AI Act Art. 9 (Risikomanagement)',
      'EU AI Act Art. 14 (Menschliche Aufsicht)',
      'MDR 2017/745 Anhang I (Grundlegende Sicherheits- und Leistungsanforderungen)',
      'ISO/IEC 62304 (Medizinische Software-Lebenszyklus-Prozesse)'
    ],
    mandatoryReportingDeadlineHours: 48, // Verschärfte Frist bei Medizinprodukten
    containmentChecklist: [
      'Klinischen KI-Empfehlungsdienst sofort für betroffene CT-Scanner-Modelle sperren',
      'Fachärztliche Nachbefundung aller 240 Scans der letzten 3 Wochen anordnen',
      'Meldung an BfArM und EU AI Office / Benannte Stelle veranlassen'
    ],
    remediationAction: 'Einrichtung einer automatisierten DICOM-Validierungs-Schicht mit Schichtdicken-Normalisierung und Scharfschaltung des Monte-Carlo-Dropout Uncertainty Scores.'
  },
  {
    id: 'inc_agentic_loop_runaway',
    title: 'Autonome Endlosschleife mit unkontrollierter API-Token-Eskalation & DoS',
    category: 'AUTONOMOUS_RUNAWAY',
    severity: 'DRIFT_ANOMALY',
    scenarioDescription: 'Zwei miteinander kommunizierende Agenten geraten bei der Verhandlung von Datenübergaben in eine rekursive Bestätigungsschleife. Binnen 15 Minuten werden 1.200.000 API-Aufrufe abgesetzt, was zum Ausfall nachgelagerter interner ERP-Systeme führt.',
    rootCause: 'Fehlende globale Rekursionsbegrenzung (Max Recursion Depth), kein Token-Budget pro Session, mangelhafte Idempotenz-Prüfung in der Agenten-Orchestrierung.',
    affectedClauses: [
      'EU AI Act Art. 15 Abs. 1 (Robustheit & Ausfallsicherheit)',
      'ISO 42001 A.6.2 (Ressourcenmanagement)',
      'OWASP Agentic AI ASI-05 (Uncontrolled Delegation)'
    ],
    mandatoryReportingDeadlineHours: 72,
    containmentChecklist: [
      'Globalen API-Gateway Circuit Breaker auslösen',
      'Session-Token-Limits auf maximal 50 Tool-Steps pro Benutzer-Interaktion drosseln',
      'Idempotency-Keys für alle Schreib- und Aktualisierungsoperationen im ERP erzwingen'
    ],
    remediationAction: 'Implementierung einer zentralen Agent-Governor-Schicht mit striktem Time-to-Live (TTL), Max-Step-Counter (Default: 20) und automatischer Loop-Detection.'
  }
];

