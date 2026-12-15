import { CodeAuditFinding } from '../types';

export interface FrameworkClauseDetail {
  id: string;
  title: string;
  shortLabel: string;
  category: string;
  norm: 'ISO_42001' | 'EU_AI_ACT' | 'OWASP_LLM' | 'NIST_RMF';
}

export interface ComprehensiveFrameworkMapping {
  isoClause: FrameworkClauseDetail;
  euArticle: FrameworkClauseDetail;
  owaspRef: FrameworkClauseDetail;
  nistRef: FrameworkClauseDetail;
}

/**
 * Mappt einen beliebigen Audit-Befund präzise auf die entsprechenden Klauseln von
 * ISO 42001, EU AI Act, OWASP LLM/Agentic Top 10 und NIST AI RMF.
 */
export function getFrameworkMapping(finding: CodeAuditFinding): ComprehensiveFrameworkMapping {
  const matchedKey = (finding.matchedControlKey || finding.clauseId || '').toLowerCase();
  const lowerTitle = (finding.title + ' ' + finding.plainLanguageExplanation + ' ' + (finding.clauseId || '')).toLowerCase();

  // 1. Human-in-the-Loop & Oversight
  if (
    matchedKey.includes('human') ||
    matchedKey.includes('oversight') ||
    matchedKey.includes('hashumanintheloop') ||
    lowerTitle.includes('human') ||
    lowerTitle.includes('aufsicht') ||
    lowerTitle.includes('art. 14') ||
    matchedKey.includes('a.8.2')
  ) {
    return {
      isoClause: {
        id: 'A.8.2',
        title: 'Menschliche Steuerung & Not-Aus (Human Oversight)',
        shortLabel: 'ISO 42001 A.8.2',
        category: 'Betrieb & Lebenszyklus',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 14',
        title: 'Menschliche Aufsicht (Human Oversight)',
        shortLabel: 'EU AI Act Art. 14',
        category: 'Kapitel III Abschnitt 2',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM08',
        title: 'Excessive Agency & Autonomous Execution',
        shortLabel: 'OWASP LLM08',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'GOVERN 2.1',
        title: 'Human-in-the-Loop Oversight Boundaries',
        shortLabel: 'NIST GOVERN 2.1',
        category: 'Governance & Culture',
        norm: 'NIST_RMF'
      }
    };
  }

  // 2. Adversarial Defense, Prompt Injection & Robustness
  if (
    matchedKey.includes('adversarial') ||
    matchedKey.includes('hasadversarialdefense') ||
    lowerTitle.includes('injection') ||
    lowerTitle.includes('jailbreak') ||
    lowerTitle.includes('art. 15') ||
    lowerTitle.includes('llm01') ||
    matchedKey.includes('a.9.2')
  ) {
    return {
      isoClause: {
        id: 'A.9.2',
        title: 'Robustheitstests & Adversarial Defense',
        shortLabel: 'ISO 42001 A.9.2',
        category: 'Leistungsbewertung & Red-Teaming',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 15',
        title: 'Genauigkeit, Robustheit & Cybersicherheit',
        shortLabel: 'EU AI Act Art. 15',
        category: 'Kapitel III Abschnitt 2',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM01',
        title: 'Direct & Indirect Prompt Injection',
        shortLabel: 'OWASP LLM01',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'MEASURE 2.4',
        title: 'Adversarial Robustness & Penetration Testing',
        shortLabel: 'NIST MEASURE 2.4',
        category: 'Measurement & Evaluation',
        norm: 'NIST_RMF'
      }
    };
  }

  // 3. Continuous Logging & Audit-Trail
  if (
    matchedKey.includes('logging') ||
    matchedKey.includes('hascontinuouslogging') ||
    lowerTitle.includes('protokoll') ||
    lowerTitle.includes('log') ||
    lowerTitle.includes('art. 12') ||
    lowerTitle.includes('llm09') ||
    matchedKey.includes('a.8.4')
  ) {
    return {
      isoClause: {
        id: 'A.8.4',
        title: 'Laufende Protokollierung & Continuous Auditing',
        shortLabel: 'ISO 42001 A.8.4',
        category: 'Betrieb & Überwachung',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 12',
        title: 'Protokollierung & Nachvollziehbarkeit (Automated Logs)',
        shortLabel: 'EU AI Act Art. 12',
        category: 'Kapitel III Abschnitt 2',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM09',
        title: 'Overreliance & Lack of Traceability Audit',
        shortLabel: 'OWASP LLM09',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'MANAGE 2.2',
        title: 'Continuous System Logging & Traceability',
        shortLabel: 'NIST MANAGE 2.2',
        category: 'Risk Management',
        norm: 'NIST_RMF'
      }
    };
  }

  // 4. Data Protection, PII Scrubbing & Data Governance
  if (
    matchedKey.includes('pii') ||
    matchedKey.includes('dlp') ||
    matchedKey.includes('hasdlppiiscrubbing') ||
    lowerTitle.includes('pii') ||
    lowerTitle.includes('datenschutz') ||
    lowerTitle.includes('dsgvo') ||
    lowerTitle.includes('art. 10') ||
    lowerTitle.includes('llm02') ||
    matchedKey.includes('a.7.2')
  ) {
    return {
      isoClause: {
        id: 'A.7.2',
        title: 'Daten-Governance, Anonymisierung & PII-Schutz',
        shortLabel: 'ISO 42001 A.7.2',
        category: 'Ressourcen & Datenqualität',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 10',
        title: 'Daten-Governance & Verwaltung von Trainings-/Testdaten',
        shortLabel: 'EU AI Act Art. 10',
        category: 'Kapitel III Abschnitt 2',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM02',
        title: 'Sensitive Information Disclosure',
        shortLabel: 'OWASP LLM02',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'GOVERN 1.3',
        title: 'Data Privacy & PII Scrubbing Compliance',
        shortLabel: 'NIST GOVERN 1.3',
        category: 'Privacy & Governance',
        norm: 'NIST_RMF'
      }
    };
  }

  // 5. C2PA Support, Watermarking & Transparency
  if (
    matchedKey.includes('c2pa') ||
    matchedKey.includes('hasc2pasupport') ||
    lowerTitle.includes('transparenz') ||
    lowerTitle.includes('wasserzeichen') ||
    lowerTitle.includes('art. 50') ||
    matchedKey.includes('a.10.1')
  ) {
    return {
      isoClause: {
        id: 'A.10.1',
        title: 'Kennzeichnung synthetischer Inhaltsmedien',
        shortLabel: 'ISO 42001 A.10.1',
        category: 'Externe Anforderungen & Dritte',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 50',
        title: 'Transparenzpflichten für KI-Erzeugnisse & C2PA',
        shortLabel: 'EU AI Act Art. 50',
        category: 'Kapitel IV Transparenz',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM09',
        title: 'Lack of Synthetic Media Authenticity Provenance',
        shortLabel: 'OWASP LLM09',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'GOVERN 3.1',
        title: 'Content Provenance & Transparency Labeling',
        shortLabel: 'NIST GOVERN 3.1',
        category: 'Trust & Transparency',
        norm: 'NIST_RMF'
      }
    };
  }

  // 6. Sandboxing & Code Execution
  if (
    matchedKey.includes('sandbox') ||
    matchedKey.includes('hassandboxedtools') ||
    lowerTitle.includes('sandbox') ||
    lowerTitle.includes('exec') ||
    lowerTitle.includes('eval') ||
    matchedKey.includes('a.8.3')
  ) {
    return {
      isoClause: {
        id: 'A.8.3',
        title: 'Betriebssicherheit & Tool-Isolierung',
        shortLabel: 'ISO 42001 A.8.3',
        category: 'Betrieb & Lebenszyklus',
        norm: 'ISO_42001'
      },
      euArticle: {
        id: 'Art. 15',
        title: 'Sichere Tool-Ausführung & Laufzeit-Sandboxing',
        shortLabel: 'EU AI Act Art. 15',
        category: 'Kapitel III Abschnitt 2',
        norm: 'EU_AI_ACT'
      },
      owaspRef: {
        id: 'LLM08',
        title: 'Excessive Agency & Unsafe Code Execution',
        shortLabel: 'OWASP LLM08',
        category: 'OWASP Top 10 LLM',
        norm: 'OWASP_LLM'
      },
      nistRef: {
        id: 'MANAGE 2.3',
        title: 'Execution Environment Sandboxing & Hardening',
        shortLabel: 'NIST MANAGE 2.3',
        category: 'System Hardening',
        norm: 'NIST_RMF'
      }
    };
  }

  // Fallback Standard Mapping (ISO 42001 A.6.1 & EU AI Act Art. 9)
  return {
    isoClause: {
      id: 'A.6.1',
      title: 'Systematische KI-Risikobewertung',
      shortLabel: 'ISO 42001 A.6.1',
      category: 'Risikomanagement',
      norm: 'ISO_42001'
    },
    euArticle: {
      id: 'Art. 9',
      title: 'Risikomanagementsystem nach EU AI Act',
      shortLabel: 'EU AI Act Art. 9',
      category: 'Kapitel III Abschnitt 2',
      norm: 'EU_AI_ACT'
    },
    owaspRef: {
      id: 'LLM01',
      title: 'Top 10 LLM Security Vulnerability',
      shortLabel: 'OWASP LLM Top 10',
      category: 'Sicherheitsstandard',
      norm: 'OWASP_LLM'
    },
    nistRef: {
      id: 'GOVERN 1.2',
      title: 'Risk Identification & Governance Mapping',
      shortLabel: 'NIST GOVERN 1.2',
      category: 'Risk Assessment',
      norm: 'NIST_RMF'
    }
  };
}
