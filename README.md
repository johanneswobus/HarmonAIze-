# HarmonAIze: AI Governance & Codebase Threat Harmonizer

> **Enterprise-Plattform zur automatisierten Prüfung, Harmonisierung und Behebung von KI-Sicherheitsrisiken und regulatorischen Compliance-Lücken.**  
> Unterstützt **EU AI Act**, **DSGVO (GDPR)**, **OWASP Top 10 for LLMs (2025)**, **ISO/IEC 42001**, **NIST AI RMF**, **MITRE ATLAS**, **NIS-2** und **Cyber Resilience Act (CRA)**.

---

## 📌 Was ist HarmonAIze?

**HarmonAIze** ist eine modulare, kompromisslose Sicherheits- und Governance-Plattform für Entwickler, MLOps-Engineers, IT-Sicherheitsbeauftragte und Compliance-Verantwortliche. Sie prüft KI-gestützte Codebasen, RAG-Pipelines, Agenten-Frameworks (LangChain, LlamaIndex, AutoGen etc.) und MLOps-Workflows auf Sicherheitslücken und regulatorische Compliance-Verstöße.

Die Plattform identifiziert kritische Schwachstellen (wie Prompt Injections, unmaskierte PII-Kundendaten, fehlende Human-in-the-Loop-Schranken oder ungesicherte Tool-Execution) und liefert **präzise, sofort anwendbare Code-Patches (Diffs)** sowie Handlungsanweisungen zur Schließung der Lücken.

---

## 🌟 Kernfunktionen im Detail

### 1. 🛡️ Gnadenloser Codebase- & Repository-Audit (30+ Prüfszenarien)
- Umfassende Prüfprofile für:
  - **OWASP LLM Top 10 (2025)** (z. B. LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM06 Excessive Agency / Unsafe Tool Execution)
  - **EU AI Act** (Art. 9 Risikomanagement, Art. 10 Data Governance, Art. 13 Transparenz, Art. 14 Human Oversight, Art. 50 Kennzeichnung von KI-Inhalten)
  - **DSGVO / GDPR** (Art. 17 Recht auf Vergessenwerden in Vektor-DBs, Art. 25 Privacy by Design, Schrems II US-Cloud-Transfers)
  - **Klassische Code-Sicherheit** (CWE-502 unsicheres Pickle-Loading, ungesicherte API-Key-Hardcodings, SSRF via Retrieval-URLs)

### 2. ⚡ Intelligente Token-Chunking-Engine (Kontext-Limit-Schutz)
- **Problem gelöst:** Lokale Open-Source-Modelle (wie *DeepSeek-Coder*, *Qwen 2.5 Coder* oder *Llama 3.3*) scheitern bei großen Quellcodedateien oft an strengen Context-Windows (z. B. 8192 Tokens).
- **Lösung:** Große Quellcodedateien werden intern intelligent in handhabbare Chunks (z. B. 4000 Tokens) zerlegt.
- **Transparente Zusammenführung:** Alle Teilbefunde werden sequentiell analysiert, dedupliziert und zu einem konsistenten Gesamtreport zusammengeführt – ohne Codekürzungen oder Informationsverluste.

### 3. 🔍 Klickbare Dateipfade & Code-Referenzen
- Jede Schwachstelle im Audit-Report ist mit einem direkten, klickbaren Dateipfad und Zeilenbezug (z. B. `src/agent/executor.py:42`) versehen.
- Klick auf einen Pfad springt direkt zur entsprechenden Stelle im Code-Explorer.

### 4. 🔀 Interaktiver Code-Diff-Viewer (`CodeDiffViewer`)
- **Vorher vs. Nachher:** Gegenüberstellung des verwundbaren Ist-Zustands (rot) und des geprüften, gehärteten Soll-Zustands (grün).
- **Split-View & Unified-Diff:** Umschaltbar zwischen Side-by-Side-Vergleich und kompakter Unified-Ansicht.
- **1-Klick-Kopierfunktion:** Schnelles Übernehmen des gehärteten Codes direkt in die IDE.
- **Remediation-Leitfaden:** Detaillierte Begründungen, TOMs (Technisch-Organisatorische Maßnahmen) und realistische Behebungszeiten (z. B. *15–20 Min.*).

### 5. 🔥 Visuelle Audit-Heatmap & Treemap (`AuditHeatmap`)
- **Interaktive Treemap-Matrix:** Visuelle Darstellung aller analysierten Dateien im Repository. Kacheln sind nach Risikodichte (Rot = Blocker, Orange = High, Gelb = Medium, Grün = Konform) und Zeilenumfang skaliert.
- **Gruppiertes Balkendiagramm:** Schnelle Übersicht über die Verteilung von Severity-Leveln (Critical, High, Medium, Low) je Dateityp oder Modul.
- **Interaktive Filter:** Klick auf eine Datei in der Heatmap filtert sofort die Befundliste.

### 6. 🏛️ Automatische Framework-Klausel-Zuordnung
- Jedes gefundene Risiko wird automatisch mit den entsprechenden Klauseln relevanter Normen verknüpft:
  - **ISO/IEC 42001** (A.6.1, A.6.2, A.8.4, A.9.3 etc.)
  - **EU AI Act** (Art. 9, Art. 10, Art. 14, Art. 15, Art. 50)
  - **NIST AI RMF** (MAP 1.5, MEASURE 2.7, MANAGE 2.4 etc.)
  - **OWASP LLM Top 10**

### 7. 📄 Dedizierter Client-Side PDF-Report-Export
- Exportiert den vollständigen Audit-Report auf Knopfdruck als professionelles, revisionssicheres PDF.
- Enthält Scorecards, Heatmaps, Schwachstellen-Details, Code-Referenzen, Diffs und regulatorische Zuordnungen.
- Exportformate: **PDF-Audit-Bericht**, **Markdown-Dossier**, **JSON-Manifest** und **CSV-Matrix**.

### 8. 🧰 Zusätzliche Governance- & Compliance-Module
- **EU DoC Generator:** Automatische Generierung der EU-Konformitätserklärung nach Art. 47 EU AI Act.
- **FRIA Assessment:** Grundrechte-Folgenabschätzung (Fundamental Rights Impact Assessment).
- **Incident Simulator:** Simulation von KI-Sicherheitsvorfällen (z. B. Datenabfluss, Jailbreaks) zur Überprüfung von Notfallplänen.
- **Red Team Playground:** Interaktive Jailbreak- und Prompt-Injection-Szenarien.
- **Remediation Kanban:** Task-Board zur Nachverfolgung behobener und offener Schwachstellen.
- **CI/CD Pipeline Generator:** Exportiert fertige GitHub Actions, GitLab CI oder Azure DevOps Workflows für automatisierte Pre-Commit- und Build-Audits.

---

## 🚀 Schnellstart & Installation

### Voraussetzungen
- **Node.js**: Version 18.0.0 oder höher (Empfohlen: Node.js 20 LTS oder 22)
- **npm** (in Node.js enthalten), **pnpm** oder **yarn**
- Moderner Browser (Chrome, Firefox, Safari, Edge)

---

### 1. Repository öffnen / klonen

```bash
cd harmonaize
```

---

### 2. Abhängigkeiten installieren

```bash
npm install
```

---

### 3. Umgebungsvariablen (Optional)

```bash
cp .env.example .env
```

> **Hinweis:** Für den Offline-Modus oder die Anbindung an lokale Inferenz-Server (LM Studio / Ollama) ist **kein** externer API-Schlüssel notwendig.

---

### 4. Entwicklungsserver starten

```bash
npm run dev
```

Die Anwendung ist im Browser erreichbar unter:  
👉 **`http://localhost:3000`**

---

### 5. Produktions-Build

```bash
# Frontend und Server bündeln
npm run build

# Produktionsserver starten
npm start
```

---

## 🧠 Lokale KI-Inferenz (100% Offline & On-Premise)

HarmonAIze unterstützt lokale Open-Source-LLMs ohne Datenabfluss an externe Server.

### Option A: LM Studio Setup
1. **[LM Studio](https://lmstudio.ai/)** installieren und starten.
2. Ein Coding- oder Security-Modell laden (z. B. `Qwen/Qwen2.5-Coder-14B-Instruct-GGUF` oder `deepseek-ai/DeepSeek-Coder-V2-Lite-Instruct`).
3. Den **Developer Server** (Tab `<->`) öffnen.
4. **CORS** aktivieren.
5. Server starten (Standardadresse: `http://localhost:1234/v1`).
6. In HarmonAIze in den LLM-Einstellungen auswählen:
   - **Provider:** `LM Studio (Lokal)`
   - **Base URL:** `http://localhost:1234/v1`

### Option B: Ollama Setup
1. **[Ollama](https://ollama.ai/)** installieren.
2. Modell starten:
   ```bash
   ollama run qwen2.5-coder:14b
   ```
3. In HarmonAIze:
   - **Provider:** `Ollama (Lokal)`
   - **Base URL:** `http://localhost:11434/v1`

---

## 🛠️ Verfügbare Befehle

| Befehl | Beschreibung |
| :--- | :--- |
| `npm run dev` | Startet den Entwicklungsserver mit Vite-HMR auf Port 3000 |
| `npm run build` | Bündelt das React-Frontend mit Vite und den Express-Server mit esbuild |
| `npm start` | Startet den gebündelten Produktionsserver (`node server.ts` bzw. `dist/server.cjs`) |
| `npm run lint` | Führt eine strikte TypeScript-Typprüfung ohne Emit durch (`tsc --noEmit`) |
| `npm run preview` | Lokale Vorschau des erstellten Produktions-Builds |

---

## 📂 Projektstruktur

```text
├── index.html                   # HTML5 Einstiegspunkt & Metadaten
├── metadata.json                # AI Studio Metadaten & Capabilities
├── package.json                 # Skripte, Bibliotheken & Abhängigkeiten
├── server.ts                    # Express-Server mit Vite-Middleware
├── tsconfig.json                # TypeScript Konfiguration
├── src/
│   ├── main.tsx                 # React Einstiegspunkt
│   ├── App.tsx                  # Haupt-Applikation & Navigation
│   ├── index.css                # Tailwind CSS v4 Styling
│   ├── types.ts                 # Zentrale TypeScript-Typdefinitionen
│   ├── components/
│   │   ├── CodebaseAuditView.tsx        # Hauptansicht für Codebase-Audits & Reports
│   │   ├── AuditHeatmap.tsx             # Visuelle Treemap & Balkendiagramm-Heatmap
│   │   ├── CodeDiffViewer.tsx           # Side-by-Side & Unified Diff-Viewer
│   │   ├── AuditPdfReportModal.tsx      # Client-Side PDF-Report-Generator
│   │   ├── CrosswalkMatrix.tsx          # Multi-Standard Harmonisierungsmatrix
│   │   ├── FrameworkExplorer.tsx        # Interaktiver Standard-Katalog
│   │   ├── EuDoCGeneratorModal.tsx      # EU DoC Konformitätserklärungs-Generator
│   │   ├── FriaAssessmentModal.tsx      # Grundrechte-Folgenabschätzung (FRIA)
│   │   ├── IncidentSimulatorModal.tsx   # KI-Sicherheits- und Incident-Simulator
│   │   ├── RedTeamPlaygroundModal.tsx   # Red-Teaming & Prompt Injection Playground
│   │   ├── RemediationKanbanModal.tsx   # Remediation-Tracking Kanban Board
│   │   └── CiCdPipelineGeneratorModal.tsx # CI/CD Export für GitHub & GitLab
│   ├── data/
│   │   ├── auditPrompts.ts              # System-Prompts & Persona-Definitionen
│   │   ├── auditRemediations.ts         # Härtungs-Code-Diffs & Behebungsleitfäden
│   │   └── frameworksData.ts            # Normenkatalog (ISO, NIST, EU AI Act, OWASP)
│   └── utils/
│       ├── codeAuditEngine.ts           # 30+ Heuristik- und RegEx-Prüfungen
│       └── pdfExport.ts                 # Hilfsfunktionen für Dokumenten-Export
```

---

## 🔒 Datenschutz & Offline-Garantie

- **100% Client-Side / On-Premise:** Die Heuristik-Prüfungen laufen direkt im Browser ab.
- **Keine unautorisierte Datenübertragung:** Weder Quellcode noch Audit-Ergebnisse werden an Dritte oder Cloud-Dienste übertragen.
- **DSGVO / GDPR:** Konform mit den Grundsätzen des *Privacy by Design* und *Privacy by Default* (Art. 25 DSGVO).

---

## 📜 Lizenz & Rechtlicher Hinweis

Dieses Werkzeug dient der technischen Unterstützung von Entwicklern und Sicherheitsprüfern. Es stellt keine Rechtsberatung im Sinne des Rechtsdienstleistungsgesetzes (RDG) dar. Die finale Einstufung und Konformitätsbewertung nach dem EU AI Act obliegt den zuständigen Stellen und benannten Stellen (Notified Bodies).
