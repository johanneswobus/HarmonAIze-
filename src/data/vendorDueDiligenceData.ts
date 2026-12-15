import { VendorDueDiligenceProfile } from '../types';

export const INITIAL_VENDOR_PROFILES: VendorDueDiligenceProfile[] = [
  {
    id: 'vendor_google_vertex_eu',
    vendorName: 'Google Cloud Platform (Vertex AI)',
    vendorType: 'CLOUD_FOUNDATION_PROVIDER',
    headquarters: 'Dublin, Irland / Mountain View, USA',
    serviceName: 'Gemini 2.5 Flash & Pro on Vertex AI (europe-west3 Frankfurt)',
    criticality: 'CRITICAL_HIGH',
    overallScore: 96,
    approvedForProduction: true,
    nextAuditDate: '2027-03-31',
    checks: [
      {
        id: 'chk_gcp_iso42001',
        category: 'CERTIFICATIONS',
        title: 'ISO/IEC 42001:2023 & BSI C5 Testat',
        standardReference: 'ISO/IEC 42001 & BSI Cloud Computing C5',
        description: 'Vorliegen unabhängiger Konformitätszertifikate für KI-Managementsysteme und IT-Grundschutz.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Google Cloud Compliance Reports Manager (Certificate #42001-2025-EU)',
        notes: 'Zertifikat gültig bis Dezember 2027.'
      },
      {
        id: 'chk_gcp_data_residency',
        category: 'DATA_RESIDENCY',
        title: 'EU Data Residency & Kein Drittstaatentransfer',
        standardReference: 'DSGVO Art. 44 ff. / Schrems II',
        description: 'Vollständige Datenverarbeitung und temporäre Speicherung im Rechenzentrum Frankfurt (europe-west3).',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Enterprise Data Processing Addendum (DPA) Clause 7',
        notes: 'Kein Logging oder Backup-Transfer außerhalb des EWR.'
      },
      {
        id: 'chk_gcp_training_opt_out',
        category: 'TRAINING_OPT_OUT',
        title: 'Garantierter Ausschluss von Kundendaten im Modelltraining',
        standardReference: 'EU AI Act Art. 53 & Betriebsgeheimnisgesetz',
        description: 'Eingaben (Prompts), RAG-Kontexte und Modellausgaben werden weder für Foundation Models noch für Fine-Tuning verwendet.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Vertex AI Customer Data Commitment Terms § 2.4',
        notes: 'Zero Data Retention (ZDR) aktiv.'
      },
      {
        id: 'chk_gcp_sla',
        category: 'INCIDENT_SLA',
        title: 'SLA & 24/7 Security Incident Notification',
        standardReference: 'EU AI Act Art. 73 & ISO 27001 A.16',
        description: 'Verpflichtung zur unverzüglichen Meldung von Sicherheitsvorfällen binnen maximal 24 Stunden.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Service Level Agreement for Cloud AI Services',
        notes: 'Dedizierter Technical Account Manager für Compliance-Incidents.'
      }
    ]
  },
  {
    id: 'vendor_anthropic_aws_bedrock',
    vendorName: 'Anthropic PBC (via AWS Bedrock EU)',
    vendorType: 'CLOUD_FOUNDATION_PROVIDER',
    headquarters: 'San Francisco, USA / AWS EMEA SARL Luxemburg',
    serviceName: 'Claude 3.5 Sonnet on AWS Bedrock (eu-central-1 Frankfurt)',
    criticality: 'CRITICAL_HIGH',
    overallScore: 94,
    approvedForProduction: true,
    nextAuditDate: '2027-02-15',
    checks: [
      {
        id: 'chk_anthropic_soc2',
        category: 'CERTIFICATIONS',
        title: 'SOC 2 Type II & ISO 27001 Zertifizierung',
        standardReference: 'AICPA SOC 2 Trust Services Criteria',
        description: 'Regelmäßiges Audit der physischen und logischen Sicherheitskontrollen.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'AWS Artifact SOC 2 Type II Bedrock Report 2025/2026',
        notes: 'Prüfbericht ohne relevante Abweichungen.'
      },
      {
        id: 'chk_anthropic_residency',
        category: 'DATA_RESIDENCY',
        title: 'Verarbeitung innerhalb des AWS-VPC in Frankfurt',
        standardReference: 'DSGVO / EU-US Data Privacy Framework',
        description: 'Inferenz läuft isoliert im Kunden-VPC ohne Datenaustausch mit externen Servern.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'AWS Bedrock VPC Endpoint Security Whitepaper',
        notes: 'VPC-Peering und PrivateLink aktiviert.'
      },
      {
        id: 'chk_anthropic_training',
        category: 'TRAINING_OPT_OUT',
        title: 'Kein Training mit Kundendaten über API',
        standardReference: 'Anthropic Commercial Terms of Service',
        description: 'Kommerzielle API-Kunden sind standardmäßig vom Modelltraining ausgeschlossen.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Anthropic Data Privacy Policy for Enterprise Users',
        notes: 'Bestätigt durch DPA Zusatzvereinbarung.'
      },
      {
        id: 'chk_anthropic_liability',
        category: 'LEGAL_LIABILITY',
        title: 'IP-Freistellungsklausel (Intellectual Property Indemnity)',
        standardReference: 'EU AI Act Art. 53 Abs. 1 lit. c (Urheberrecht)',
        description: 'Hersteller übernimmt Haftung bei Urheberrechtsverletzungen durch generierte Ausgaben.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Anthropic Enterprise Copyright Shield Policy',
        notes: 'Vollständige Freistellung bei Einhaltung der Nutzungsbedingungen.'
      }
    ]
  },
  {
    id: 'vendor_pinecone_vector_db',
    vendorName: 'Pinecone Systems Inc.',
    vendorType: 'VECTOR_DATABASE_HOST',
    headquarters: 'New York, USA / AWS Frankfurt eu-central-1',
    serviceName: 'Pinecone Serverless Vector Database',
    criticality: 'MEDIUM',
    overallScore: 88,
    approvedForProduction: true,
    nextAuditDate: '2026-11-30',
    checks: [
      {
        id: 'chk_pinecone_encryption',
        category: 'DATA_RESIDENCY',
        title: 'Verschlüsselung At-Rest (KMS) & In-Transit (TLS 1.3)',
        standardReference: 'BSI TR-02102 & ISO 27001 A.10',
        description: 'Customer Managed Encryption Keys (CMEK) für Vektor-Indizes.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Pinecone Security Whitepaper v4',
        notes: 'AWS KMS Key wird vom Unternehmen verwaltet.'
      },
      {
        id: 'chk_pinecone_iso42001',
        category: 'CERTIFICATIONS',
        title: 'ISO/IEC 42001 Zertifikat',
        standardReference: 'ISO/IEC 42001:2023',
        description: 'Spezifische KI-Managementsystem-Zertifizierung des Vektordatenbank-Hosters.',
        status: 'NEEDS_CLARIFICATION',
        evidenceDoc: 'Zertifizierungsprozess läuft (Q4 2026)',
        notes: 'Aktuell nur SOC 2 Type II vorhanden, ISO 42001 im Zertifizierungsprozess.'
      },
      {
        id: 'chk_pinecone_sla',
        category: 'INCIDENT_SLA',
        title: 'Hochverfügbarkeits-SLA (99.95%) & Desaster Recovery',
        standardReference: 'ISO 22301 / Business Continuity',
        description: 'Multi-AZ Replikation mit Recovery Time Objective (RTO) < 15 Min.',
        status: 'VERIFIED_COMPLIANT',
        evidenceDoc: 'Pinecone Enterprise Service Level Agreement',
        notes: 'Verfügbarkeit im Vorjahr lag bei 99.99%.'
      }
    ]
  }
];
