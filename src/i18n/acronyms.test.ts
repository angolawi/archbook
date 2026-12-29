// @ts-expect-error js-yaml has no bundled type declarations in this project
import yaml from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { GLOSSARY_TERMS } from '@/data/glossary';

const RAW_MDX_FILES = import.meta.glob('/src/content/lessons/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

/**
 * Aulas já auditadas pela trava automática de siglas.
 * Novos módulos devem ser adicionados aqui à medida que forem revisados.
 */
const AUDITED_SLUGS = [
  'cti-purple-incident-response',
  'risk-vulnerability-patch',
  'appsec-devsecops-ai-security',
  'cloud-containers-openshift',
  'zero-trust-iam-ad-hardening',
  'crypto-classic-pki-signal',
  'post-quantum-hsm-pam',
  'malware-reverse-engineering',
  'digital-forensics-custody-os',
  'security-architecture-bcm-dr',
  'governance-ppsi-csf-itil',
  'lgpd-anpd-marco-civil-eca',
  'web-apis-languages-translators',
  'databases-sqlite-logs-nosql',
  'ai-ml-dl-nlp-llms',
  'tor-anonymity-network-security',
  'network-defense-soc',
  'network-app-attacks',
  'network-email-security-protocols',
  'wireless-security',
  'coesao-conectores-relacoes-logicas',
  'ortografia-classes-estrutura-frase',
  'periodo-composto-coordenacao-subordinacao-paralelismo',
  'pontuacao-tempos-modos-colocacao',
  'concordancia-regencia-crase',
  'semantica-figuras-reescrita-fgv',
  'tipologia-generos-logica-interpretacao-fgv'
] as const;

/**
 * Siglas organizacionais, marcadores de banca, numerais romanos e palavras
 * enfatizadas em caixa alta que não representam siglas técnicas ausentes.
 */
const NON_TECH_ALLOWLIST = new Set([
  'FGV',
  'CEBRASPE',
  'BACEN',
  'ANPD',
  'NIST',
  'OASIS',
  'MITRE',
  'ABNT',
  'SP',
  'CSF',
  'ERRADO',
  'CERTO',
  'PEGADINHA',
  'BANCA',
  'INVERTIDA',
  'VERIFICAR',
  'ANTES',
  'ALL',
  'MESMO',
  'SEMPRE',
  'PROTECT',
  'CSV',
  'NA',
  'NO',
  'EM',
  'DE',
  'DO',
  'DA',
  'DOS',
  'DAS',
  'II',
  'III',
  'IV',
  'VI',
  'T1021',
  'T1047',
  'T1071',
  'L3',
  'L7',
  'RED',
  'AMBER',
  'STRICT',
  'GREEN',
  'CLEAR',
  'JSON',
  'HTTP',
  'HTTPS',
  'REST',
  'TLS',
  'DNS',
  'AD',
  'RAM',
  'MD5',
  'SHA',
  '256',
  'IP',
  'IPS',
  'SO',
  'OS',
  'TI',
  'IT',
  'P0',
  'P1',
  'QA',
  'CI',
  'CD',
  'SQL',
  'XSS',
  'API',
  'JWT',
  'AWS',
  'IA',
  'AI',
  'eBPF',
  'K8s',
  'CVE-A',
  'CVE-B',
  'A01',
  'A02',
  'A03',
  'A04',
  'A05',
  'A06',
  'A07',
  'A08',
  'A09',
  'A10',
  'LLM01',
  'LLM02',
  'LLM03',
  'LLM08',
  'LLM10',
  'NUNCA',
  'PROIBIDO',
  'PROIBIDOS',
  'QUEBRA',
  'FALSE',
  'SHOR',
  'STATELESS',
  'BF',
  'C1',
  'C2',
  'P1',
  'P2',
  'TF',
  'GF',
  'CN',
  'GB',
  'KB',
  'RP',
  'AVC',
  'CIS',
  'SIM',
  'SMS',
  'TOTP',
  'POP3',
  'SNMP',
  'DHCP',
  'ARP',
  'BGP',
  'MAC',
  'SSH',
  'L2',
  'XML',
  'CPF',
  'CPU',
  'IETF',
  'RFC',
  'CI-CD',
  'S3',
  'ATT',
  'CK',
  'T1027',
  'T1059',
  'T1486',
  'TA0002',
  'TA0005',
  'TA0040',
  'HTML',
  'UDP',
  'FTP',
  'NAT',
  'OSPF',
  'MIB-II',
  'SD',
  'D8',
  'FF',
  'INSUFICIENTE',
  'MENOR',
  'B2B',
  'PT',
  'N1',
  'N3',
  'SN',
  'ANO',
  'MESES',
  'SEM',
  'TODOS',
  'VEDA',
  'IX',
  'SI',
  'APLICA',
  'CONEX',
  'NF',
  'MONTADOR',
  'SOBRESCRITA',
  'DOCTYPE',
  'CHECK',
  'KEY',
  'PRIMARY',
  'FOREIGN',
  'UNIQUE',
  'SELECT',
  'INSERT',
  'UPDATE',
  'CREATE',
  'ALTER',
  'DROP',
  'GRANT',
  'REVOKE',
  'BEGIN',
  'AND',
  'ON',
  'OFF',
  'SLICE',
  'PIVOT',
  'ROLL-UP',
  'DRILL-DOWN',
  'T1',
  'T2',
  'OVERFITTING',
  'UNDERFITTING',
  'SUPERVISIONADO',
  'TREINAMENTO',
  'K1',
  'K2',
  'K3',
  'L7',
  'DELETE',
  'IEEE',
  'DISPONIBILIDADE',
  'NAVEGADOR',
  'BD',
  'FROM',
  'MAIL',
  'BR',
  'T1190',
  'T1566',
  'UNION',
  'CORRETA',
  'ERRADA',
  'MAS',
  'EMBORA',
  'DUAS',
  'ATIVO',
  'PASSIVO',
  'NUNCA',
  'PROIBIDO',
  'DISSO',
  'DEPOIS',
  'MEIO',
  'SE',
  'TEM',
  'CERTO',
  'COM',
  'SEM',
  'TODOS',
  'APENAS',
  'OS',
  'QUE',
  'NÃO',
  'ALTERA',
  'FACULTATIVA',
  'ADAPTADA',
  'AFRFB',
  'CGU',
  'DESACORDO',
  'DITA',
  'ESTILO',
  'IN',
  'Q1',
  'Q2',
  'Q3',
  'Q5',
  'Q6',
  'Q4',
  'Q7',
  'Q8',
  'Q11',
  'Q13',
  'Q14',
  'Q15',
  'Q20',
  'Q24',
  'Q27',
  'Q30',
  'Q36',
  'Q37',
  'Q38',
  'Q44',
  'Q49',
  'Q51',
  'Q52',
  'Q54',
  'Q58',
  'Q61',
  'Q64',
  'Q75',
  'Q77',
  'Q80',
  'Q89',
  'Q90',
  'Q91',
  'Q92',
  'Q93',
  'Q95',
  'Q96',
  'Q97',
  'Q98',
  'Q100',
  'Q104',
  'Q111',
  'RFB',
  'OFICIAL',
  'ALE-RO',
  'ALERJ',
  'AMBAS',
  'AUXILIAR',
  'BA',
  'BANESTES',
  'CRONOL',
  'DPE-RJ',
  'ES',
  'FUNSA',
  'GICA',
  'IBGE',
  'IMBEL',
  'INADEQUADA',
  'LIMITA',
  'MP-AL',
  'MP-RJ',
  'MPC',
  'MPE-BA',
  'MPE-RJ',
  'NCIA',
  'POSITIVAS',
  'RJ',
  'SEFAZ',
  'SEFIN-RO',
  'SEQU',
  'SIMULTANEAMENTE',
  'TCE-AM',
  'TJ-AL',
  'TJ-CE',
  'TJ-RO',
  'TJ-RS',
  'TJ-SC',
  'VOLP',
  'ADITIVO',
  'ADVERSATIVO',
  'ALTERNATIVO',
  'CONCESSIVA',
  'CONSECUTIVO',
  'EXCLUSIVO',
  'Leste',
  'Oeste'
]);

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'url' || k === 'id' || k === 'slug' || k === 'moduleId' || k === 'language' || k === 'code') {
        continue;
      }
      collectStrings(v, out);
    }
  }
  return out;
}

function extractAcronyms(text: string): string[] {
  const matches = text.match(/\b[A-Z][A-Z0-9]{1,}(?:-[A-Z0-9]+)?\b/g);
  return matches ?? [];
}

function buildGlossaryAcronymSet(): Set<string> {
  const set = new Set<string>();
  for (const entry of GLOSSARY_TERMS) {
    for (const tok of extractAcronyms(entry.term)) {
      set.add(tok);
    }
    if (entry.aliases) {
      for (const alias of entry.aliases) {
        for (const tok of extractAcronyms(alias)) {
          set.add(tok);
        }
        if (/^[A-Z0-9&-]+$/i.test(alias)) {
          set.add(alias);
        }
      }
    }
  }
  return set;
}

describe('Trava automática de siglas (Glossário & Pré-requisitos)', () => {
  const glossaryAcronyms = buildGlossaryAcronymSet();

  for (const slug of AUDITED_SLUGS) {
    it(`todas as siglas técnicas em "${slug}" existem no glossário ou nos pré-requisitos`, () => {
      const raw = RAW_MDX_FILES[`/src/content/lessons/${slug}.mdx`] ?? '';
      expect(raw.length, `MDX não encontrado para ${slug}`).toBeGreaterThan(0);
      const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const fmRaw = fmMatch?.[1] ?? '';
      const fm = yaml.load(fmRaw) as Record<string, unknown>;

      const prereqAcronyms = new Set<string>();
      const prereqs = Array.isArray(fm.prerequisites) ? fm.prerequisites : [];
      for (const pre of prereqs) {
        for (const s of collectStrings(pre)) {
          for (const tok of extractAcronyms(s)) {
            prereqAcronyms.add(tok);
          }
        }
      }

      const contentFields = {
        title: fm.title,
        subtitle: fm.subtitle,
        theory: fm.theory,
        comparativeTables: fm.comparativeTables,
        normativeRefs: fm.normativeRefs,
        appliedScenario: fm.appliedScenario,
        tradeoffs: fm.tradeoffs,
        failureModes: fm.failureModes,
        quiz: fm.quiz,
        discursivas: fm.discursivas,
        interviewQuestions: fm.interviewQuestions
      };

      const usedAcronyms = new Set<string>();
      for (const text of collectStrings(contentFields)) {
        for (const tok of extractAcronyms(text)) {
          usedAcronyms.add(tok);
        }
      }

      const missing = Array.from(usedAcronyms)
        .filter(
          (acr) =>
            !NON_TECH_ALLOWLIST.has(acr) &&
            !glossaryAcronyms.has(acr) &&
            !prereqAcronyms.has(acr)
        )
        .sort();

      expect(
        missing,
        `Siglas sem entrada no glossário nem nos pré-requisitos em ${slug}: ${missing.join(', ')}`
      ).toEqual([]);
    });
  }
});
