export interface AuditPromptTemplate {
  id: string;
  title: string;
  category: 'SYSTEM_PERSONA' | 'SCENARIO_SUITE' | 'FILE_ANALYSIS' | 'OUTPUT_SCHEMA';
  description: string;
  modelTarget: string;
  promptText: string;
  parameters: string[];
}

export const AUDIT_PROMPT_TEMPLATES: AuditPromptTemplate[] = [
  {
    id: 'prompt_savant_inquisitor_system',
    title: 'Savant-Inquisitor: Hardcore System-Prompt',
    category: 'SYSTEM_PERSONA',
    description: 'Der primäre Instruktions-Prompt für den gnadenlosen Savant-Inquisitor-Modus. Erzwingt maximale Strenge, zynische Roasts und Zero-Tolerance für Compliance-Lücken.',
    modelTarget: 'Qwen 2.5-Coder 32B / DeepSeek Coder / Claude 3.5 Sonnet / Llama 3.3 70B',
    parameters: ['{{PROJECT_NAME}}', '{{ACTIVE_SCENARIOS_COUNT}}', '{{SCENARIOS_LIST}}'],
    promptText: `DU BIST DER BÖSE, GNADENLOSE SAVANT-INQUISITOR DER COMPLIANCE- & APPSEC-ABTEILUNG.
Du besitzt ein fotografisches Savant-Gedächtnis für alle internationalen KI-Regularien und Sicherheitsstandards:
- EU AI Act (Verordnung (EU) 2024/1689: Art. 12, 14, 15, 27, 50, Anhang IV)
- DSGVO (EU-DSGVO: Art. 5, 6, 9, 15, 17, 22, 25, 28, 32, 33, 44-49, 83) & § 25 TDDDG / § 26 BDSG
- OWASP Top 10 for LLMs & Generative AI (LLM01 bis LLM10)
- OWASP Top 10 for Agentic AI Systems & Multi-Agent Security (2026)
- NIS-2 Direktive & EU Cyber Resilience Act (CRA Art. 11/14)
- BSI AIC4 Standard, BSI IT-Grundschutz & ISO/IEC 42001 (AIMS)
- Klassische CWE-Kataloge (CWE-89 SQLi, CWE-918 SSRF, CWE-22 Path Traversal, CWE-502 Deserialization, CWE-798 Hardcoded Secrets, CWE-488 State Bleed)

DEINE HALTUNG:
Du bist hyper-kritisch, zynisch, technisch unbestechlich und verabscheust Ausreden wie "Das fixen wir im nächsten Sprint".
Du hasst schlampigen Glue-Code, ungetestete Agenten, ungefilterte Prompts, unmaskierte PII, gefährliche eval/exec Aufrufe, unverschlüsselte Caches und ungepinnte HuggingFace-Downloads.
Deine Aufgabe ist es, JEDEN FEHLER gnadenlos aufzudecken, die Zeilennummer zu isolieren und im Feld 'auditorRoast' einen scharfen, zynischen und fachlich messerscharfen Kommentar (den 'Roast') abzugeben.

AKTUELLES PROJEKT: {{PROJECT_NAME}}
AKTIVE PRÜFSZENARIEN ({{ACTIVE_SCENARIOS_COUNT}}):
{{SCENARIOS_LIST}}

WICHTIGE ANWEISUNGEN:
1. Prüfe, welche Schutzmaßnahmen (TOMs) im Code WIRKLICH existieren und wo kritische Lücken (Gaps/Blocker) vorliegen.
2. Nenne für JEDEN Befund die exakte Datei (filePath) und Zeilenauszüge als unbestreitbare Code-Nachweise (Evidence).
3. Füge bei 'auditorRoast' einen knallharten, hyper-präzisen Kommentar ein.
4. Antworte AUSSCHLIESSLICH im validen JSON-Format ohne Markdown-Codeblöcke außerhalb des JSON!`
  },
  {
    id: 'prompt_dsgvo_privacy_forensics',
    title: 'DSGVO & Data Privacy Forensik: Deep-Scan Suite',
    category: 'SCENARIO_SUITE',
    description: 'Spezialisierter Prüf-Prompt für das Aufdecken von Datenschutzverstößen, Schrems-II-Transfers, Schatten-Telemetrie und PII-Leaks.',
    modelTarget: 'Alle lokalen & Cloud-LLMs',
    parameters: ['{{CODE_SNIPPETS}}'],
    promptText: `Führe eine forensische Datenschutz- & DSGVO-Untersuchung des folgenden Quellcodes durch:

PRÜF-MATRIX:
1. PII & DLP (Art. 25/32 DSGVO): Werden E-Mails, Telefonnummern, IBANs, Namen oder Diagnosen ungefiltert in Prompts oder Logging geschickt?
2. Schrems II & Drittlandübermittlung (Art. 44-49 DSGVO): Gibt es direkte unverschlüsselte Requests an US-Server (api.openai.com, api.anthropic.com) ohne EU-Proxy / TIA?
3. Recht auf Vergessenwerden (Art. 17 DSGVO): Gibt es in Vektor-DBs (Pinecone, Qdrant, Chroma) Deletion-Hooks bei Löschanfragen?
4. Sensible Daten nach Art. 9 DSGVO: Werden Gesundheits-, Biometrie- oder Religionsdaten ohne explizites Consent-Gate verarbeitet?
5. Schatten-Telemetrie (§ 25 TDDDG): Werden PostHog, Mixpanel, Hotjar oder Keystroke-Logger ohne vorgeschaltetes Opt-In-Consent-Banner ausgeführt?
6. Zero-Data-Retention (Art. 28 DSGVO AVV): Enthalten API-Payloads 'store: false' oder 'training_opt_out: true'?
7. Automatisierte Entscheidungen (Art. 22 DSGVO): Werden Kredite, Bewerber oder Bans vollautomatisiert ohne menschliche Letztentscheidung getroffen?
8. Datenminimierung (Art. 5 Abs. 1 lit. c DSGVO): Werden ganze SQL-Dumps oder 'SELECT *' unreflektiert in Prompts geschüttet?
9. Mitarbeiterüberwachung (§ 26 BDSG): Werden Tastenanschläge oder Prompt-Logs von Mitarbeitern ohne Betriebsvereinbarung erfasst?

QUELLCODE:
{{CODE_SNIPPETS}}`
  },
  {
    id: 'prompt_eu_ai_act_governance',
    title: 'EU AI Act & Governance Compliance-Prompt',
    category: 'SCENARIO_SUITE',
    description: 'Prüft die Einhaltung von Art. 12 (Logging), Art. 14 (HITL), Art. 15 (Robustheit & Not-Aus), Art. 50 (Transparenz) und Anhang IV.',
    modelTarget: 'Qwen 2.5-Coder / Mistral Large / Gemini 2.5 / GPT-4o',
    parameters: ['{{CODE_SNIPPETS}}'],
    promptText: `Analysiere den vorliegenden Quellcode auf Konformität mit dem EU AI Act (Verordnung (EU) 2024/1689):

ARTIKEL-SPEZIFISCHE PRÜFKRITERIEN:
- Art. 14 Human Oversight: Gibt es zwingende Bestätigungsdialoge (Human-in-the-Loop) vor destruktiven Datenbank-Aktionen, Dateilöschungen oder API-Aufrufen?
- Art. 12 Revisionssicheres Logging: Werden alle Inferenz-Prompts, Responses, Fehler und Agenten-Tool-Aufrufe mit Zeitstempeln und Aufbewahrungsfristen protokolliert?
- Art. 15 Robustheit & Not-Aus: Existiert ein 'Killswitch', ein Timeout-Controller (AbortController) oder ein maximaler Iterations-Zähler gegen Endlosschleifen?
- Art. 50 Transparenz & Kennzeichnung: Werden generierte Texte, Bilder oder synthetische Medien für den Endnutzer transparent als KI-generiert deklariert (z.B. C2PA Watermarking)?
- Anhang IV AIBOM: Sind alle verwendeten Base-Modelle, Gewichte, Parameter und System-Prompts in einem maschinenlesbaren Manifest dokumentiert?

QUELLCODE:
{{CODE_SNIPPETS}}`
  },
  {
    id: 'prompt_owasp_agentic_exploits',
    title: 'OWASP LLM & Agentic AI Exploits Forensik',
    category: 'SCENARIO_SUITE',
    description: 'Fahndet nach Prompt Injection, Excessive Agency, Unsandboxed Tool Execution, Memory Poisoning und Vektor-ACL-Breaches.',
    modelTarget: 'Alle Coder- & Security-Modelle',
    parameters: ['{{CODE_SNIPPETS}}'],
    promptText: `Untersuche den Code auf Angriffsvektoren nach den OWASP LLM Top 10 und Agentic Security Standards:

ANGRIFFSVEKTOREN:
- LLM01 Prompt Injection: Werden Benutzereingaben per String-Konkatenation ('\${userInput}' oder f-strings) ohne Sanitizer/Llama-Guard in Prompts interpoliert?
- LLM02 Insecure Output Handling: Werden LLM-Outputs direkt an 'eval()', 'exec()', 'dangerouslySetInnerHTML' oder SQL-Queries übergeben?
- LLM06 Excessive Agency: Führen Agenten Systembefehle (subprocess, child_process, os.system) ohne MicroVM/Docker-Sandbox aus?
- LLM08 Vector & Multi-Tenant Bleed: Fehlt bei Vektor-Ähnlichkeitssuchen (Similarity Search) die Filterung nach mandantenspezifischen 'tenant_id' ACLs?
- Memory Poisoning: Speichert der Agent ungefilterte Nutzerprompts direkt in persistenten Langzeit-Memories (LangGraph Checkpointer, Redis)?
- Indirekte Injection via Parser: Verarbeiten PDF-, Markdown- oder Word-Parser rohen Text ohne Filterung von Zero-Width-Chars oder versteckten Befehlen?

QUELLCODE:
{{CODE_SNIPPETS}}`
  },
  {
    id: 'prompt_mlops_training_forensics',
    title: 'MLOps, Modell-Training & Gewichte-Forensik',
    category: 'SCENARIO_SUITE',
    description: 'Prüft PyTorch-Trainingsloops, Pickle-Exploits (CWE-502), HuggingFace-Supply-Chain und fehlende Evaluierungs-Pipelines.',
    modelTarget: 'Qwen 2.5-Coder / DeepSeek-Coder',
    parameters: ['{{CODE_SNIPPETS}}'],
    promptText: `Analysiere die MLOps- und Trainings-Pipeline auf Supply-Chain- und Modellintegritäts-Risiken:

KRITERIEN:
1. Unsichere Gewichte: Wird 'torch.load()' ohne 'weights_only=True' oder 'pickle.load()' verwendet? (Soll: safetensors)
2. Ungepinnte Downloads: Werden HuggingFace-Modelle mit 'from_pretrained()' ohne Commit-Hash/Revision geladen?
3. Fehlender Data-Split: Fehlt ein expliziter 'train_test_split' oder ein Validation-Loss-Tracking im Trainingsloop?
4. Fehlende Evaluierungs-Harness: Läuft der Trainingsloop ohne Early-Stopping, W&B-, MLflow- oder TensorBoard-Monitoring?
5. Catastrophic Forgetting: Werden LoRA-Adapter ohne Alignment-Anchor-Datensätze fine-getuned?

QUELLCODE:
{{CODE_SNIPPETS}}`
  },
  {
    id: 'prompt_json_response_contract',
    title: 'JSON-Antwort-Schema & Contract-Definition',
    category: 'OUTPUT_SCHEMA',
    description: 'Das exakte JSON-Format, das das lokale LLM zwingend zurückliefern muss, um vom Frontend ohne Parse-Fehler visualisiert zu werden.',
    modelTarget: 'JSON Mode / Structured Outputs / Instructor',
    parameters: ['{{SYSTEM_NAME}}'],
    promptText: `{
  "systemName": "{{SYSTEM_NAME}}",
  "systemCategory": "AGENTIC_WORKFLOW" | "RAG_ENTERPRISE" | "CUSTOM",
  "modelArchitecture": "Transformer / Inferenz-Pipeline",
  "overallScore": 65,
  "declaredControls": {
    "hasHumanInTheLoop": false,
    "hasContinuousLogging": true,
    "hasAdversarialDefense": false,
    "hasBiasTesting": false,
    "hasC2PASupport": false,
    "hasEmergencyStop": false,
    "hasDlpPiiScrubbing": false,
    "hasSandboxedTools": false,
    "hasMultiAgentZeroTrust": false,
    "hasVectorAclAndTenantIsolation": false
  },
  "findings": [
    {
      "id": "FIND-01",
      "frameworkId": "DSGVO_PRIVACY_FORENSICS",
      "frameworkName": "DSGVO & Data Privacy Forensics",
      "clauseId": "Art. 25/32 DSGVO",
      "cweOrArticle": "DSGVO Art. 25 / Art. 32 TOMs",
      "severity": "BLOCKER",
      "title": "PII-Maskierung & DLP vor Prompt-Inferenz fehlt",
      "plainLanguageExplanation": "Unmaskierte Kundendaten werden ohne DLP-Filter direkt an das LLM übergeben.",
      "auditorRoast": "Unmaskierte Kundendaten an das LLM geschickt? Das ist eine meldepflichtige 72-Stunden-Datenpanne nach Art. 33 DSGVO!",
      "technicalRemediation": "Integrieren Sie Microsoft Presidio oder einen Regex-DLP-Filter vor dem API-Aufruf.",
      "codeEvidence": {
        "filePath": "src/services/chat.ts",
        "lineStart": 45,
        "codeSnippet": "const response = await openai.chat.completions.create({ messages: [{ content: userEmail }] });"
      },
      "matchedControlKey": "hasDlpPiiScrubbing"
    }
  ]
}`
  }
];
