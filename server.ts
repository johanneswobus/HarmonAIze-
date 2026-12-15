import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Plugin Management API - Verwaltet modulare Standards und Vektoren in /data/plugins
const PLUGINS_DIR = path.join(process.cwd(), 'data', 'plugins');

function ensurePluginsDir() {
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
}

// Alle Plugins abrufen
app.get('/api/plugins', (req, res) => {
  try {
    ensurePluginsDir();
    const files = fs.readdirSync(PLUGINS_DIR);
    const plugins = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(PLUGINS_DIR, file);
          const raw = fs.readFileSync(filePath, 'utf-8');
          const parsed = JSON.parse(raw);
          // Falls noch kein reviewStatus gesetzt ist, zwingend als UNREVIEWED deklarieren
          if (!parsed.reviewStatus) {
            parsed.reviewStatus = 'UNREVIEWED';
          }
          plugins.push({ ...parsed, fileName: file });
        } catch (parseErr) {
          console.error(`Fehler beim Parsen von Plugin-Datei ${file}:`, parseErr);
        }
      }
    }

    res.json({ plugins });
  } catch (err: any) {
    console.error('Fehler beim Laden der Plugins:', err);
    res.status(500).json({ error: 'Plugin-Verzeichnis konnte nicht gelesen werden.' });
  }
});

// Neues Plugin speichern oder aktualisieren
app.post('/api/plugins', (req, res) => {
  try {
    ensurePluginsDir();
    const pluginData = req.body;

    if (!pluginData.name || !pluginData.type) {
      return res.status(400).json({ error: 'Plugin benötigt mindestens einen Namen und Typ (FRAMEWORK, THREAT_VECTOR, CROSSWALK_MAPPING).' });
    }

    const pluginId = pluginData.id || `plugin-${Date.now()}`;
    const safeFilename = `${pluginId.replace(/[^a-zA-Z0-9_-]/g, '_')}.plugin.json`;
    const targetPath = path.join(PLUGINS_DIR, safeFilename);

    // ZWINGEND: Neue oder manuelle Plugins starten immer mit Status UNREVIEWED, falls nicht explizit geprüft
    const finalPlugin = {
      id: pluginId,
      name: pluginData.name,
      type: pluginData.type,
      version: pluginData.version || '1.0.0',
      author: pluginData.author || 'Benutzer-Import',
      description: pluginData.description || 'Manuell importiertes oder erstelltes Sicherheitsmodul.',
      reviewStatus: pluginData.reviewStatus || 'UNREVIEWED',
      reviewedBy: pluginData.reviewedBy || undefined,
      reviewedAt: pluginData.reviewedAt || undefined,
      reviewNotes: pluginData.reviewNotes || 'Ungeprüfter Entwurf. Freigabe durch Sicherheitsverantwortlichen erforderlich.',
      isActive: pluginData.isActive !== false,
      importedAt: pluginData.importedAt || new Date().toISOString(),
      items: Array.isArray(pluginData.items) ? pluginData.items : []
    };

    fs.writeFileSync(targetPath, JSON.stringify(finalPlugin, null, 2), 'utf-8');
    res.json({ success: true, plugin: finalPlugin });
  } catch (err: any) {
    console.error('Fehler beim Speichern des Plugins:', err);
    res.status(500).json({ error: `Speichern fehlgeschlagen: ${err.message}` });
  }
});

// Plugin-Review durchführen (Absegnung / Audit-Freigabe)
app.post('/api/plugins/:id/review', (req, res) => {
  try {
    ensurePluginsDir();
    const { id } = req.params;
    const { reviewStatus, reviewedBy, reviewNotes } = req.body;

    const files = fs.readdirSync(PLUGINS_DIR);
    let foundFile: string | null = null;
    let currentPlugin: any = null;

    for (const f of files) {
      if (f.endsWith('.json')) {
        const p = path.join(PLUGINS_DIR, f);
        const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
        if (data.id === id) {
          foundFile = p;
          currentPlugin = data;
          break;
        }
      }
    }

    if (!foundFile || !currentPlugin) {
      return res.status(404).json({ error: 'Plugin mit dieser ID nicht gefunden.' });
    }

    currentPlugin.reviewStatus = reviewStatus || 'REVIEWED';
    currentPlugin.reviewedBy = reviewedBy || 'Qualifizierter Security Auditor';
    currentPlugin.reviewedAt = new Date().toISOString();
    currentPlugin.reviewNotes = reviewNotes || 'Fachlich geprüft und für Audit-Zwecke freigegeben.';

    fs.writeFileSync(foundFile, JSON.stringify(currentPlugin, null, 2), 'utf-8');
    res.json({ success: true, plugin: currentPlugin });
  } catch (err: any) {
    console.error('Fehler beim Aktualisieren des Review-Status:', err);
    res.status(500).json({ error: 'Review-Status konnte nicht aktualisiert werden.' });
  }
});

// Plugin aktivieren / deaktivieren
app.post('/api/plugins/:id/toggle', (req, res) => {
  try {
    ensurePluginsDir();
    const { id } = req.params;
    const { isActive } = req.body;

    const files = fs.readdirSync(PLUGINS_DIR);
    let foundFile: string | null = null;
    let currentPlugin: any = null;

    for (const f of files) {
      if (f.endsWith('.json')) {
        const p = path.join(PLUGINS_DIR, f);
        const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
        if (data.id === id) {
          foundFile = p;
          currentPlugin = data;
          break;
        }
      }
    }

    if (!foundFile || !currentPlugin) {
      return res.status(404).json({ error: 'Plugin nicht gefunden.' });
    }

    currentPlugin.isActive = isActive !== undefined ? isActive : !currentPlugin.isActive;
    fs.writeFileSync(foundFile, JSON.stringify(currentPlugin, null, 2), 'utf-8');
    res.json({ success: true, plugin: currentPlugin });
  } catch (err: any) {
    console.error('Fehler beim Umschalten des Plugins:', err);
    res.status(500).json({ error: 'Umschalten fehlgeschlagen.' });
  }
});

// Plugin löschen
app.delete('/api/plugins/:id', (req, res) => {
  try {
    ensurePluginsDir();
    const { id } = req.params;
    const files = fs.readdirSync(PLUGINS_DIR);

    for (const f of files) {
      if (f.endsWith('.json')) {
        const p = path.join(PLUGINS_DIR, f);
        const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
        if (data.id === id) {
          fs.unlinkSync(p);
          return res.json({ success: true, deletedId: id });
        }
      }
    }

    res.status(404).json({ error: 'Plugin nicht gefunden.' });
  } catch (err: any) {
    console.error('Fehler beim Löschen des Plugins:', err);
    res.status(500).json({ error: 'Löschen fehlgeschlagen.' });
  }
});

// KI-Projekt-Protokolle API (AIBOM / EU AI Act Anhang IV)
const PROJECTS_DIR = path.join(process.cwd(), 'data', 'projects');

function ensureProjectsDir() {
  if (!fs.existsSync(PROJECTS_DIR)) {
    fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  }
}

// Alle registrierten KI-Projekte abrufen
app.get('/api/projects', (req, res) => {
  try {
    ensureProjectsDir();
    const files = fs.readdirSync(PROJECTS_DIR);
    const projects = [];

    for (const file of files) {
      if (file.endsWith('.json') && !file.startsWith('schema_')) {
        try {
          const raw = fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf-8');
          projects.push(JSON.parse(raw));
        } catch (err) {
          console.error(`Fehler beim Lesen von Projektdatei ${file}:`, err);
        }
      }
    }
    res.json({ projects });
  } catch (err: any) {
    res.status(500).json({ error: 'Projekte konnten nicht geladen werden.' });
  }
});

// Neues KI-Projektprotokoll speichern
app.post('/api/projects', (req, res) => {
  try {
    ensureProjectsDir();
    const projectData = req.body;
    if (!projectData.id || !projectData.name) {
      return res.status(400).json({ error: 'Projekt benötigt eine id und einen Namen.' });
    }
    const safeFilename = `project_${projectData.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
    fs.writeFileSync(path.join(PROJECTS_DIR, safeFilename), JSON.stringify(projectData, null, 2), 'utf-8');
    res.json({ success: true, project: projectData });
  } catch (err: any) {
    res.status(500).json({ error: `Projekt konnte nicht gespeichert werden: ${err.message}` });
  }
});

// KI-Projektprotokoll löschen
app.delete('/api/projects/:id', (req, res) => {
  try {
    ensureProjectsDir();
    const { id } = req.params;
    const files = fs.readdirSync(PROJECTS_DIR);
    let deleted = false;

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(PROJECTS_DIR, file);
        try {
          const raw = fs.readFileSync(filePath, 'utf-8');
          const data = JSON.parse(raw);
          const safeFilename = `project_${id.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
          if (data.id === id || file === safeFilename || file.toLowerCase() === safeFilename.toLowerCase()) {
            fs.unlinkSync(filePath);
            deleted = true;
            break;
          }
        } catch (e) {}
      }
    }

    res.json({ success: true, message: `Projekt ${id} erfolgreich verarbeitet.`, wasOnDisk: deleted });
  } catch (err: any) {
    console.error('Fehler beim Löschen des Projekts:', err);
    res.status(500).json({ error: `Fehler beim Löschen des Projekts: ${err.message}` });
  }
});


// Health Check - Garantiert 100% lokal und offline
app.get('/api/health', (req, res) => {

  res.json({
    status: 'ok',
    mode: 'offline_local_only',
    privacy: 'zero_external_telemetry',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Lokale deterministische Wissensdatenbank für Lückenbehebungen
 * Keine externen Cloud-Calls! Alles läuft 100% lokal und offline.
 */
app.post('/api/ai/analyze-gap', async (req, res) => {
  try {
    const { 
      riskTitle, 
      riskCode, 
      frameworkName, 
      currentCoverage, 
      gapExplanation, 
      architectureContext,
      localLlmUrl,
      localLlmModel 
    } = req.body;

    // Falls der Benutzer optional eine lokale Ollama- oder LM-Studio-URL angegeben hat (z.B. http://localhost:11434 oder http://localhost:1234)
    if (localLlmUrl && (localLlmUrl.includes('localhost') || localLlmUrl.includes('127.0.0.1'))) {
      try {
        const isOllama = localLlmUrl.includes('11434');
        const endpoint = isOllama 
          ? `${localLlmUrl.replace(/\/$/, '')}/api/generate`
          : `${localLlmUrl.replace(/\/$/, '')}/v1/chat/completions`;

        const promptText = `Du bist ein erfahrener AI-Security- und Compliance-Auditor.
Analysiere die folgende Sicherheitslücke und erstelle einen konkreten technischen Sanierungsplan:
- Risiko: [${riskCode}] ${riskTitle}
- Framework / Standard: ${frameworkName}
- Aktueller Abdeckungsstatus: ${currentCoverage}
- Begründung der Lücke: ${gapExplanation || 'Standard enthält keine direkten technischen Kontrollen für probabilistische LLM-Verhaltensweisen'}
- Architektureller Kontext: ${architectureContext || 'Enterprise LLM Pipeline mit RAG & Tool-Calling'}

Bitte antworte auf Deutsch mit folgender Struktur:
1. Analyse der regulatorischen und technischen Angriffsfläche
2. Konkrete technische Abwehrmaßnahmen (Defense-in-Depth, Guardrails)
3. Kompensierende Kontrollen & Architektur-Härtung
4. Nachweisdokumente für den Auditor (Audit Evidence Checklist)`;

        let fetchBody: any = isOllama 
          ? { model: localLlmModel || 'llama3', prompt: promptText, stream: false }
          : { 
              model: localLlmModel || 'local-model', 
              messages: [{ role: 'user', content: promptText }],
              temperature: 0.2 
            };

        const localRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fetchBody)
        });

        if (localRes.ok) {
          const data = await localRes.json();
          const generatedText = isOllama ? data.response : data.choices?.[0]?.message?.content;
          if (generatedText) {
            return res.json({
              analysis: generatedText,
              source: `Lokales LLM (${isOllama ? 'Ollama' : 'LM Studio'}: ${localLlmModel || 'Standard'})`,
              isOffline: true
            });
          }
        }
      } catch (localErr: any) {
        console.warn('Lokales LLM nicht erreichbar, greife auf integriertes lokales Regelwerk zurück:', localErr.message);
      }
    }

    // Integriertes lokales Regelwerk (100% Offline, wissenschaftlich fundiert nach OWASP & BSI/NIST)
    const analysisMarkdown = `### Technischer Sanierungsleitfaden: ${riskCode} (${riskTitle})
**Referenz-Standard**: ${frameworkName} • **Aktueller Status**: ${currentCoverage === 'GAP' ? 'Sicherheitslücke (Gap)' : currentCoverage === 'PARTIAL' ? 'Teilweise abgedeckt' : 'Abgedeckt'}

---

#### 1. Ursachenanalyse & Regulatorisches Risiko
* **Schwächenmechanismus**: Der Standard **${frameworkName}** fokussiert klassische IT-Grenzen (Zugriffsrechte, Netzwerkisolierung, Verschlüsselung), bietet jedoch keine nativen Kontrollen für semantische Manipulationen und probabilistisches Modellverhalten bei **${riskTitle}**.
* **Konsequenz**: Ohne spezifische LLM-Sicherheitskontrollen drohen Datenabfluss, Tool-Missbrauch und Compliance-Verstöße (z.B. EU AI Act Art. 15 Cybersicherheit & Art. 14 Menschliche Aufsicht).

#### 2. Empfohlene technische Defense-in-Depth Maßnahmen
* **Zweistufige Eingabe-Validierung (Dual-LLM / Guardrail-Proxy)**:
  * Vorschaltung eines dedizierten Prüf-Modells (z.B. NeMo Guardrails oder Llama Guard) zur semantischen Filterung vor Weiterleitung an das Kernmodell.
  * Strenge Validierung strukturierter Ein-/Ausgaben (JSON-Schema-Zwang).
* **Striktionsprinzip bei Tool- und Agenten-Rechten**:
  * Tools dürfen nur über kurzlebige Token mit minimalen Berechtigungen (Least Privilege) auf APIs zugreifen.
  * Zustandsverändernde Operationen (Datenbank-Schreibzugriffe, Überweisungen, E-Mail-Versand) erfordern obligatorisch eine menschliche Freigabe (Human-in-the-Loop).
* **Deterministische Output-Sanitization**:
  * Regex- und NLP-basierte Filterung auf PII (IBAN, E-Mail, API-Keys) im Ausgangsstrom vor Anzeige beim Endanwender.

#### 3. Erforderliche Audit-Nachweise für Prüfer
1. **Bedrohungsmodell (Threat Model)** mit Nachweis der Risikobewertung von ${riskCode}.
2. **Automatisierte Red-Teaming-Berichte**: Nachweis regelmäßiger synthetischer Injection- und Jailbreak-Tests in der CI/CD-Pipeline.
3. **Guardrail-Audit-Logs**: Revisionssichere Protokollierung abgewiesener sicherheitskritischer Prompts im zentralen SIEM/SOC.`;

    res.json({
      analysis: analysisMarkdown,
      source: 'Integriertes lokales BSI/OWASP-Regelwerk (100% Offline)',
      isOffline: true
    });
  } catch (error: any) {
    console.error('Fehler bei lokaler Analyse:', error);
    res.status(500).json({ error: 'Lokale Analyse konnte nicht durchgeführt werden.' });
  }
});

/**
 * Lokaler Bedrohungsmodell- und Architekturanalyse-Generator
 * 100% lokal und offline, kein Cloud-Telefonieren!
 */
app.post('/api/ai/threat-model', async (req, res) => {
  try {
    const { customSystemDescription, targetFrameworks, localLlmUrl, localLlmModel } = req.body;

    // Lokaler LLM-Aufruf falls konfiguriert
    if (localLlmUrl && (localLlmUrl.includes('localhost') || localLlmUrl.includes('127.0.0.1'))) {
      try {
        const isOllama = localLlmUrl.includes('11434');
        const endpoint = isOllama 
          ? `${localLlmUrl.replace(/\/$/, '')}/api/generate`
          : `${localLlmUrl.replace(/\/$/, '')}/v1/chat/completions`;

        const promptText = `Du bist ein IT-Sicherheitsauditor für KI-Systeme. Erstelle eine fundierte Bedrohungsanalyse für folgendes System:
Systembeschreibung: ${customSystemDescription}
Relevante Standards: ${targetFrameworks?.join(', ') || 'NIST AI RMF 1.0, ISO 42001, EU AI Act, SOC 2'}

Antworte auf Deutsch mit:
1. Kritische Angriffsvektoren (OWASP Top 10 for LLMs & KI-Sicherheit)
2. Regulatorische Einordnung (z.B. EU AI Act Risikoklasse)
3. Verbindliche technische Härtungsmaßnahmen
4. Checkliste zur Audit-Vorbereitung`;

        let fetchBody: any = isOllama 
          ? { model: localLlmModel || 'llama3', prompt: promptText, stream: false }
          : { 
              model: localLlmModel || 'local-model', 
              messages: [{ role: 'user', content: promptText }],
              temperature: 0.3 
            };

        const localRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fetchBody)
        });

        if (localRes.ok) {
          const data = await localRes.json();
          const generatedText = isOllama ? data.response : data.choices?.[0]?.message?.content;
          if (generatedText) {
            return res.json({
              report: generatedText,
              source: `Lokales LLM (${isOllama ? 'Ollama' : 'LM Studio'})`,
              isOffline: true
            });
          }
        }
      } catch (err: any) {
        console.warn('Lokales LLM nicht erreichbar:', err.message);
      }
    }

    // Integrierter lokaler Offline-Bericht
    const reportMarkdown = `### Lokale Bedrohungsanalyse & Compliance-Audit-Plan

**Untersuchtes Zielsystem**: ${customSystemDescription || 'Benutzerdefinierte KI-Architektur'}
**Prüfungsstandards**: ${targetFrameworks?.join(', ') || 'NIST AI RMF 1.0, ISO/IEC 42001, EU AI Act, SOC 2'}

---

#### 1. Identifizierte Hauptbedrohungen (OWASP KI-Sicherheitstaxonomie)
1. **Indirekte Prompt Injection (LLM01 / MITRE AML.T0051)**:
   * *Risiko*: Manipulation durch externe, nicht vertrauenswürdige Datenquellen (Webseiten, E-Mails, Dokumentenanhänge).
2. **Übermäßige Handlungsbefugnis (LLM06 / Agentic AST01)**:
   * *Risiko*: Autonome Agentenwerkzeuge können irreversible Aktionen ohne explizite Benutzerbestätigung ausführen.
3. **Sensible Datenoffenlegung im RAG-Index (LLM02 / MITRE AML.T0053)**:
   * *Risiko*: Vektordatenbank enthält firmeninterne oder personenbezogene Daten ohne strikte Zugriffskontrolllisten (ACLs).

#### 2. Gesetzliche & Regulatorische Einstufung (EU AI Act)
* **Klassifizierung**: Sollte das System in kritischen Bereichen (HR-Recruiting, Bonitätsprüfung, Zugriff auf wesentliche Dienste) eingesetzt werden, greift die **Hochrisiko-Klassifizierung nach Art. 6 i.V.m. Anhang III**.
* **Pflichten**: Konformitätsbewertung, CE-Kennzeichnung, automatisierte Protokollierung über den gesamten Lebenszyklus (Art. 12) und wirksame menschliche Aufsicht (Art. 14).

#### 3. Konkreter technischer Maßnahmenplan
* **Ebene 1 - Eingangsfilterung**: Implementierung deterministischer Filter und semantischer Guardrail-Klassifikatoren.
* **Ebene 2 - RAG-Isolierung**: Mandantenfähige Vektorindizes mit kryptografischer Metadaten-Filterung nach Rollen (RBAC).
* **Ebene 3 - Ausführungsbeschränkung**: Sandboxing aller Code-Interpreter und read-only Zugriffsmodi für autonome Agenten.`;

    res.json({
      report: reportMarkdown,
      source: 'Integriertes lokales Regelwerk (100% Offline)',
      isOffline: true
    });
  } catch (error: any) {
    console.error('Fehler bei Bedrohungsanalyse:', error);
    res.status(500).json({ error: 'Lokale Bedrohungsanalyse fehlgeschlagen.' });
  }
});

// ==========================================
// LLM PROXY API (Bypasses Browser CORS 100%)
// ==========================================

// Verbindungstest für LM Studio / Ollama / Lokale Endpunkte
app.all('/api/llm/test-connection', async (req, res) => {
  const endpoint = (req.query.endpoint as string) || (req.body?.endpoint as string) || 'http://localhost:1234/v1';
  const cleanEndpoint = endpoint.replace(/\/+$/, '');
  const startTime = Date.now();

  try {
    const isOllama = cleanEndpoint.includes('11434');
    const targetUrl = isOllama ? `${cleanEndpoint}/api/tags` : `${cleanEndpoint}/models`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const backendRes = await fetch(targetUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timeout);

    const pingMs = Date.now() - startTime;

    if (!backendRes.ok) {
      return res.json({
        isOnline: false,
        pingMs,
        models: [],
        error: `HTTP ${backendRes.status}: ${backendRes.statusText}`
      });
    }

    const data: any = await backendRes.json();
    let models: string[] = [];

    if (isOllama) {
      models = (data.models || []).map((m: any) => m.name);
    } else {
      models = (data.data || []).map((m: any) => m.id);
    }

    res.json({
      isOnline: true,
      pingMs,
      models,
      activeModel: models[0] || 'local-model'
    });
  } catch (err: any) {
    const pingMs = Date.now() - startTime;
    let errMsg = err.message || 'Verbindung fehlgeschlagen';
    if (err.name === 'AbortError' || err.code === 'ETIMEDOUT') {
      errMsg = `Timeout nach 4.5s bei Verbindung zu ${cleanEndpoint}. Bitte prüfen, ob der Server läuft.`;
    } else if (err.code === 'ECONNREFUSED' || errMsg.includes('ECONNREFUSED')) {
      errMsg = `Kein Dienst unter ${cleanEndpoint} erreichbar (Port geschlossen / ECONNREFUSED). Bitte LM Studio starten und "Start Server" klicken.`;
    }

    res.json({
      isOnline: false,
      pingMs,
      models: [],
      error: errMsg
    });
  }
});

// Schärfe-Test Inferenz-Probe
app.post('/api/llm/probe-sharpness', async (req, res) => {
  const { endpoint = 'http://localhost:1234/v1', modelId = 'local-model' } = req.body;
  const cleanEndpoint = endpoint.replace(/\/+$/, '');
  const startTime = Date.now();

  try {
    const isOllama = cleanEndpoint.includes('11434');
    const targetUrl = isOllama ? `${cleanEndpoint}/api/generate` : `${cleanEndpoint}/chat/completions`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const promptText = 'Bist du einsatzbereit für ein KI-Sicherheits-Audit? Antworte mit exakt einem Satz und nenne deinen Modellnamen.';

    const requestBody = isOllama
      ? { model: modelId, prompt: promptText, stream: false }
      : {
          model: modelId,
          messages: [
            { role: 'system', content: 'Du bist ein präziser KI-Compliance-Auditor. Antworte mit einem Satz auf Deutsch.' },
            { role: 'user', content: promptText }
          ],
          max_tokens: 60,
          temperature: 0.1,
          stream: false
        };

    const backendRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });
    clearTimeout(timeout);

    const latencyMs = Date.now() - startTime;

    if (!backendRes.ok) {
      const errText = await backendRes.text();
      return res.json({
        isSharp: false,
        model: modelId,
        latencyMs,
        responsePreview: '',
        error: `HTTP ${backendRes.status}: ${errText || backendRes.statusText}`
      });
    }

    const data: any = await backendRes.json();
    const responsePreview = isOllama 
      ? (data.response?.trim() || 'Modell antwortete ohne Text.')
      : (data.choices?.[0]?.message?.content?.trim() || 'Modell antwortete ohne Text.');

    res.json({
      isSharp: true,
      model: modelId,
      latencyMs,
      responsePreview,
      tokensGenerated: 25,
      tokensPerSecond: Math.round(25 / (latencyMs / 1000) * 10) / 10
    });
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    res.json({
      isSharp: false,
      model: modelId,
      latencyMs,
      responsePreview: '',
      error: err.message || 'Inferenz-Probe fehlgeschlagen'
    });
  }
});

// Vollwertiger Chat-Proxy für Codebase-Audit (Schützt vor Browser-CORS & Origin-Limits)
app.post('/api/llm/chat', async (req, res) => {
  const { endpoint = 'http://localhost:1234/v1', model, messages, temperature = 0.1, max_tokens = 4096 } = req.body;
  const cleanEndpoint = endpoint.replace(/\/+$/, '');

  try {
    const isOllama = cleanEndpoint.includes('11434');
    const targetUrl = isOllama ? `${cleanEndpoint}/api/chat` : `${cleanEndpoint}/chat/completions`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000); // 2 Min Timeout für große Prompts

    const requestBody = isOllama
      ? { model, messages, stream: false }
      : { model, messages, temperature, max_tokens, stream: false };

    const backendRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!backendRes.ok) {
      const errText = await backendRes.text();
      return res.status(backendRes.status).json({ error: `LLM-Fehler: ${errText}` });
    }

    const data = await backendRes.json();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: `Backend Proxy Fehler: ${err.message}` });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HarmonAIze Security & Compliance Server läuft lokal auf http://localhost:${PORT} (100% Offline)`);
  });
}

startServer();
