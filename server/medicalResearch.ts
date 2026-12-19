import { GoogleGenAI } from '@google/genai';
import type {
  AnatomyStatusMap,
  BiologicalSex,
  DiagnosticTier,
  DifferentialSummary,
  EvidenceAnalysisRow,
  MedicalResearchReport,
  PossibleCondition,
  ReproductiveHistoryInput,
  ResearchReference,
} from '../src/types/health.ts';
import {
  analyzeClinicalPresentation,
  buildEvidenceAnalysisTable,
  extractComprehensiveClinicalSignals,
  extractStructuredSymptomProfile,
  getTierDisplayLabel,
  MATCH_SCORE_SIMILARITY_DISCLAIMER,
  performReportQualityControl,
  RARE_DIFFERENTIAL_FRAMING,
  synthesizeAccurateDiseaseReport,
} from './clinicalDiseaseMatcher.ts';
import type { ExtractedClinicalSignals } from './clinicalDiseaseMatcher.ts';
import { evaluateEmergencySigns } from '../src/utils/emergencyScreening.ts';
import { detectMultilingualFields } from '../src/utils/multilingualNormalizer.ts';

export interface AnonymizedClinicalInput {
  ageYears: number;
  biologicalSex?: BiologicalSex;
  anatomyStatus?: AnatomyStatusMap;
  reproductiveHistory?: ReproductiveHistoryInput;
  anatomicalNotes?: string;
  weightKg: number;
  heightCm: number;
  sleepHours: number;
  region: 'head' | 'torso' | 'lower_body' | 'whole_body';
  subLocationId: string;
  subLocationLabel: string;
  bodyView: 'front' | 'back';
  selectedSymptoms: string[];
  freeTextDescription: string;
  severity: 'mild' | 'moderate' | 'severe';
  onset: string;
  symptomFrequency?: string;
  medicalHistory: string;
  conditionsAndAllergies: string;
  medications?: string;
  familyHistory?: string;
}

export function normalizeClinicalInputPayload(
  body: Partial<AnonymizedClinicalInput> | null | undefined
): { valid: true; input: AnonymizedClinicalInput } | { valid: false; error: string } {
  if (
    !body ||
    typeof body.ageYears !== 'number' ||
    typeof body.weightKg !== 'number' ||
    typeof body.heightCm !== 'number' ||
    typeof body.sleepHours !== 'number' ||
    !body.region ||
    !body.subLocationId ||
    !Array.isArray(body.selectedSymptoms)
  ) {
    return {
      valid: false,
      error: 'Invalid or incomplete clinical assessment payload.',
    };
  }

  const validRegion: AnonymizedClinicalInput['region'] =
    body.region === 'head' ||
    body.region === 'torso' ||
    body.region === 'lower_body' ||
    body.region === 'whole_body'
      ? body.region
      : 'head';

  const validSex: BiologicalSex =
    body.biologicalSex === 'male' ||
    body.biologicalSex === 'female' ||
    body.biologicalSex === 'prefer_not_to_say'
      ? body.biologicalSex
      : 'prefer_not_to_say';

  const validOrgans = new Set([
    'uterus',
    'ovaries',
    'cervix',
    'vagina',
    'penis',
    'testicles',
    'prostate',
  ]);
  const rawAnatomy = (body.anatomyStatus || {}) as Record<string, unknown>;
  const anatomyStatus: AnatomyStatusMap = {};
  for (const [organ, status] of Object.entries(rawAnatomy)) {
    if (
      validOrgans.has(organ) &&
      (status === 'present' || status === 'absent' || status === 'not_sure')
    ) {
      anatomyStatus[organ as keyof AnatomyStatusMap] = status;
    }
  }

  const rawRepro = (body.reproductiveHistory || {}) as Record<string, unknown>;
  const reproductiveHistory: ReproductiveHistoryInput = {
    hasMenstrualPeriods:
      rawRepro.hasMenstrualPeriods === 'yes' ||
      rawRepro.hasMenstrualPeriods === 'no' ||
      rawRepro.hasMenstrualPeriods === 'not_sure'
        ? rawRepro.hasMenstrualPeriods
        : '',
    lastPeriodText: String(rawRepro.lastPeriodText || '').slice(0, 120),
    pregnancyPossible:
      rawRepro.pregnancyPossible === 'yes' ||
      rawRepro.pregnancyPossible === 'no' ||
      rawRepro.pregnancyPossible === 'not_sure' ||
      rawRepro.pregnancyPossible === 'not_applicable'
        ? rawRepro.pregnancyPossible
        : '',
    reproductiveOrGenderAffirmingSurgery: String(
      rawRepro.reproductiveOrGenderAffirmingSurgery || ''
    ).slice(0, 300),
  };

  return {
    valid: true,
    input: {
      biologicalSex: validSex,
      anatomyStatus,
      reproductiveHistory,
      anatomicalNotes: String(body.anatomicalNotes || '').slice(0, 400),
      ageYears: Math.min(120, Math.max(1, body.ageYears)),
      weightKg: Math.min(350, Math.max(10, body.weightKg)),
      heightCm: Math.min(250, Math.max(50, body.heightCm)),
      sleepHours: Math.min(24, Math.max(0, body.sleepHours)),
      region: validRegion,
      subLocationId: String(body.subLocationId).slice(0, 64),
      subLocationLabel: String(body.subLocationLabel || body.subLocationId).slice(0, 100),
      bodyView: body.bodyView === 'back' ? 'back' : 'front',
      selectedSymptoms: body.selectedSymptoms
        .slice(0, 20)
        .map((s) => String(s).slice(0, 140)),
      freeTextDescription: String(body.freeTextDescription || '').slice(0, 1500),
      severity:
        body.severity === 'mild' ||
        body.severity === 'moderate' ||
        body.severity === 'severe'
          ? body.severity
          : 'moderate',
      onset: String(body.onset || '1_3_days').slice(0, 40),
      symptomFrequency: String(body.symptomFrequency || '').slice(0, 120),
      medicalHistory: String(body.medicalHistory || '').slice(0, 800),
      medications: String(body.medications || '').slice(0, 500),
      familyHistory: String(body.familyHistory || '').slice(0, 500),
      conditionsAndAllergies: String(body.conditionsAndAllergies || '').slice(0, 800),
    },
  };
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildClinicalSearchTerms(
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals,
  primaryConditionName: string
): {
  pubmedQuery: string;
  medlineQuery: string;
  europePmcQuery: string;
  nlmQuery: string;
  rareCaseQuery: string;
  openDifferentialQuery: string;
  clinicalTrialsQuery: string;
  queriesUsed: string[];
} {
  const regionMap: Record<string, string> = {
    head: 'headache OR eye OR ear OR nose OR mouth OR neck OR sinus OR throat',
    torso: 'chest OR heart OR abdominal OR stomach OR bowel OR pelvic OR menstrual OR ovarian OR testicular OR prostate OR urinary OR back OR respiratory',
    lower_body: 'knee OR hip OR leg OR ankle OR foot OR heel OR toe OR musculoskeletal',
    whole_body: 'hematology OR anemia OR lymphoma OR leukemia OR myeloma OR blood OR systemic OR internal malignancy OR autoimmune',
  };

  const cleanSubLoc = input.subLocationLabel
    .replace(/&/g, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();

  const genericFillers = new Set([
    'with', 'mild', 'moderate', 'severe', 'when', 'from', 'that', 'under',
    'after', 'worse', 'better', 'started', 'feeling', 'around', 'having',
    'getting', 'hours', 'days', 'weeks', 'months', 'years', 'today', 'none',
    'daily', 'sometimes', 'often', 'other', 'symptom', 'symptoms', 'little',
  ]);

  const symptomKeywords = input.selectedSymptoms
    .slice(0, 5)
    .map((s) =>
      s
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3 && !genericFillers.has(w.toLowerCase()))
        .slice(0, 3)
        .join(' ')
    )
    .filter(Boolean);

  // Pull high-signal clinical keywords from patient narrative, medical history, medications & allergies
  const ownWordsTokens = signals.allMeaningfulUserTokens
    .filter((t) => !genericFillers.has(t.toLowerCase()))
    .slice(0, 7);
  const cleanPrimary = primaryConditionName.replace(/\(.*?\)/g, '').trim();
  const hasParadox = signals.detectedParadoxClues.length > 0;
  const isNegatedPlaceholder = (raw: string) =>
    /^(none|no|n\/a|na|nil|nothing|no\s+known|not\s+applicable|not\s+sure|no\s+allerg)/i.test(
      raw.trim()
    );
  const stripNegated = (raw: string) =>
    raw
      .replace(
        /\b(?:no|not|without|never|denies|none|no\s+known|negative\s+for)\s+(?:(?!\b(?:but|however|except|although|though)\b)[^,;.\n])+/gi,
        ' '
      )
      .replace(/\s+/g, ' ')
      .trim();
  const safeMeds = input.medications && !isNegatedPlaceholder(input.medications)
    ? stripNegated(input.medications)
    : '';
  const medToken = safeMeds
    ? safeMeds
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .split(/\s+/)
        .find(
          (w) =>
            w.length > 4 &&
            !genericFillers.has(w.toLowerCase()) &&
            ![
              'daily', 'tablet', 'capsule', 'twice', 'taking', 'without',
              'medication', 'medications', 'medicine', 'medicines', 'pills',
              'currently', 'current', 'prescription',
            ].includes(w.toLowerCase())
        ) || ''
    : '';
  const safeAllergyText = input.conditionsAndAllergies
    ? stripNegated(input.conditionsAndAllergies)
    : '';
  const allergyFirst =
    safeAllergyText && !isNegatedPlaceholder(safeAllergyText)
      ? safeAllergyText.split(/[,;]/)[0]?.trim() || ''
      : '';
  const safeFamily = input.familyHistory ? stripNegated(input.familyHistory) : '';
  const familyFirst =
    safeFamily && !isNegatedPlaceholder(safeFamily)
      ? safeFamily
          .replace(/[^a-zA-Z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter(
            (w) =>
              w.length > 4 &&
              !genericFillers.has(w.toLowerCase()) &&
              !['family', 'history', 'mother', 'father', 'sister', 'brother'].includes(w.toLowerCase())
          )
          .slice(0, 2)
          .join(' ')
      : '';
  const ageContext =
    input.ageYears < 18
      ? 'pediatric'
      : input.ageYears >= 65
        ? 'elderly'
        : '';
  const bmiContext =
    signals.bmiCategory === 'elevated'
      ? 'obesity'
      : signals.bmiCategory === 'underweight'
        ? 'underweight'
        : '';
  const sleepContext =
    signals.sleepStatus === 'deprived' ? 'sleep deprivation' : '';
  const safeHistory = input.medicalHistory ? stripNegated(input.medicalHistory) : '';
  const historyFirst =
    safeHistory && !isNegatedPlaceholder(safeHistory)
      ? safeHistory
          .replace(/[^a-zA-Z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter(
            (w) =>
              w.length > 4 &&
              !genericFillers.has(w.toLowerCase()) &&
              !['history', 'prior', 'known', 'diagnosis'].includes(w.toLowerCase())
          )
          .slice(0, 2)
          .join(' ')
      : '';
  const freqContext =
    input.symptomFrequency && !isNegatedPlaceholder(input.symptomFrequency)
      ? /\b(intermittent|episodic|cyclic|periodic)\b/i.test(input.symptomFrequency)
        ? 'intermittent'
        : /\b(constant|persistent|progressive|worsening)\b/i.test(input.symptomFrequency)
          ? 'chronic persistent'
          : ''
      : '';

  const combinedTermList = Array.from(
    new Set([
      ...(hasParadox ? [cleanPrimary] : []),
      ...ownWordsTokens.slice(0, 4),
      ...symptomKeywords.slice(0, 3),
      cleanSubLoc,
      ...(ageContext ? [ageContext] : []),
      ...(medToken ? [medToken] : []),
      ...(bmiContext ? [bmiContext] : []),
    ])
  ).filter(Boolean);

  const primaryTerms = combinedTermList.join(' ').slice(0, 150);
  const humanClinicalFilter =
    'NOT (mice[Title] OR mouse[Title] OR rat[Title] OR rats[Title] OR murine[Title] OR xenograft[Title] OR "in vitro"[Title])';

  const pubmedQuery =
    hasParadox
      ? `(${cleanPrimary} OR ${ownWordsTokens.slice(0, 3).join(' ')}) AND (diagnosis[Title/Abstract] OR clinical[Title/Abstract] OR review[Publication Type]) ${humanClinicalFilter}`
      : ownWordsTokens.length > 0 || symptomKeywords.length > 0
        ? `(${primaryTerms}) AND (diagnosis[Title/Abstract] OR clinical[Title/Abstract] OR guideline[Publication Type] OR review[Publication Type]) ${humanClinicalFilter}`
        : `(${cleanSubLoc} OR ${regionMap[input.region] || 'symptom'}) AND (diagnosis[Title/Abstract] OR review[Publication Type]) ${humanClinicalFilter}`;

  // MedlinePlus healthTopics works sharpest with concise 2-4 word condition or anatomical phrases
  const medlineQuery = [
    cleanPrimary || cleanSubLoc,
    ownWordsTokens[0] || symptomKeywords[0] || '',
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 80);

  const europePmcQuery = [
    cleanPrimary,
    ...ownWordsTokens.slice(0, 3),
    ...symptomKeywords.slice(0, 2),
    medToken,
    historyFirst,
    allergyFirst,
    familyFirst,
    sleepContext,
    bmiContext,
    freqContext,
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 160);

  const nlmQuery = [
    cleanPrimary,
    ...ownWordsTokens.slice(0, 2),
    ...symptomKeywords.slice(0, 2),
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 100);

  const rareSignalTerms = [...ownWordsTokens.slice(0, 4), ...symptomKeywords.slice(0, 2)]
    .filter(Boolean)
    .join(' ');
  const rareCaseQuery = rareSignalTerms
    ? `(${rareSignalTerms}) AND (rare[Title/Abstract] OR syndrome[Title/Abstract] OR "case report"[Publication Type] OR "differential diagnosis"[Title/Abstract]) ${humanClinicalFilter}`
    : `(${cleanPrimary}) AND ("differential diagnosis"[Title/Abstract] OR rare[Title/Abstract]) ${humanClinicalFilter}`;

  // Purely symptom & narrative-driven query WITHOUT seeding baseline primaryConditionName to prevent tunnel vision
  const openTokens = Array.from(
    new Set([
      ...ownWordsTokens.slice(0, 5),
      ...symptomKeywords.slice(0, 3),
      medToken,
      cleanSubLoc,
    ])
  )
    .filter(Boolean)
    .slice(0, 7)
    .join(' ');
  const openDifferentialQuery = openTokens
    ? `(${openTokens}) AND ("differential diagnosis"[Title/Abstract] OR etiology[Title/Abstract] OR diagnosis[Title/Abstract]) ${humanClinicalFilter}`
    : `(${cleanSubLoc || regionMap[input.region] || 'clinical symptom'}) AND ("differential diagnosis"[Title/Abstract]) ${humanClinicalFilter}`;

  // Anchor clinical trials strictly to suspected disease + main location to avoid unrelated drug trials
  const clinicalTrialsQuery = (cleanPrimary || `${cleanSubLoc} ${ownWordsTokens.slice(0, 2).join(' ')}`)
    .trim()
    .slice(0, 80);

  return {
    pubmedQuery,
    medlineQuery,
    europePmcQuery,
    nlmQuery,
    rareCaseQuery,
    openDifferentialQuery,
    clinicalTrialsQuery,
    queriesUsed: [
      medlineQuery,
      pubmedQuery,
      openDifferentialQuery,
      rareCaseQuery,
      europePmcQuery,
      clinicalTrialsQuery,
    ].filter(Boolean),
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(fallback);
      });
  });
}

async function fetchPubMedArticles(
  query: string,
  fallbackTerm: string,
  allowFallbackSearch = true
): Promise<ResearchReference[]> {
  try {
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
      query
    )}&retmax=5&sort=relevance&retmode=json`;

    const searchRes = await fetch(searchUrl, {
      signal: AbortSignal.timeout(3500),
      headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
    });

    if (!searchRes.ok) return [];
    const searchJson = (await searchRes.json()) as {
      esearchresult?: { idlist?: string[] };
    };
    let pmids = searchJson?.esearchresult?.idlist || [];

    if (pmids.length === 0 && allowFallbackSearch && fallbackTerm) {
      const fallbackUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
        fallbackTerm
      )}&retmax=4&sort=relevance&retmode=json`;
      const fbRes = await fetch(fallbackUrl, {
        signal: AbortSignal.timeout(3000),
        headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
      });
      if (fbRes.ok) {
        const fbJson = (await fbRes.json()) as {
          esearchresult?: { idlist?: string[] };
        };
        pmids = fbJson?.esearchresult?.idlist || [];
      }
    }

    if (pmids.length === 0) return [];
    const idParam = pmids.slice(0, 5).join(',');

    const [summaryRes, fetchRes] = await Promise.all([
      fetch(
        `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idParam}&retmode=json`,
        {
          signal: AbortSignal.timeout(3500),
          headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
        }
      ),
      fetch(
        `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${idParam}&retmode=xml`,
        {
          signal: AbortSignal.timeout(3500),
          headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
        }
      ),
    ]);

    const summaryData = summaryRes.ok
      ? ((await summaryRes.json()) as {
          result?: Record<
            string,
            {
              title?: string;
              fulljournalname?: string;
              source?: string;
              pubdate?: string;
            }
          >;
        })
      : null;

    const xmlText = fetchRes.ok ? await fetchRes.text() : '';
    const abstractMap = new Map<string, string>();
    if (xmlText) {
      const articleBlocks = xmlText.split('<PubmedArticle>');
      for (const block of articleBlocks) {
        const pmidMatch = block.match(/<PMID[^>]*>(\d+)<\/PMID>/);
        if (!pmidMatch) continue;
        const abstractMatches = [
          ...block.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g),
        ];
        if (abstractMatches.length > 0) {
          const combined = abstractMatches
            .map((m) => decodeXmlEntities(m[1]))
            .join(' ')
            .slice(0, 650);
          abstractMap.set(pmidMatch[1], combined);
        }
      }
    }

    const refs: ResearchReference[] = [];
    for (const pmid of pmids.slice(0, 5)) {
      const meta = summaryData?.result?.[pmid];
      if (!meta || !meta.title) continue;
      refs.push({
        id: `PMID-${pmid}`,
        source: 'PubMed',
        pmid,
        title: decodeXmlEntities(meta.title).replace(/\.$/, ''),
        journalOrOrg: meta.fulljournalname || meta.source || 'PubMed Indexed Journal',
        publishedDate: meta.pubdate || 'Recent',
        url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
        snippet:
          abstractMap.get(pmid) ||
          'PubMed indexed biomedical article retrieved for clinical symptom context.',
      });
    }
    return refs;
  } catch {
    return [];
  }
}

async function fetchMedlinePlusTopics(
  query: string
): Promise<ResearchReference[]> {
  try {
    const url = `https://wsearch.nlm.nih.gov/ws/query?db=healthTopics&term=${encodeURIComponent(
      query
    )}&retmax=3`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(3500),
      headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const docs = [...xml.split('<document ')].slice(1);
    const refs: ResearchReference[] = [];

    docs.forEach((doc, idx) => {
      const urlMatch = doc.match(/url="([^"]+)"/);
      const titleMatch = doc.match(
        /<content name="title">([\s\S]*?)<\/content>/
      );
      const summaryMatch = doc.match(
        /<content name="FullSummary">([\s\S]*?)<\/content>/
      );
      if (urlMatch && titleMatch) {
        const cleanUrl = urlMatch[1];
        if (!cleanUrl.startsWith('https://')) return;
        refs.push({
          id: `MEDLINE-${idx + 1}`,
          source: 'MedlinePlus',
          title: decodeXmlEntities(titleMatch[1]),
          journalOrOrg: 'MedlinePlus · U.S. National Library of Medicine',
          publishedDate: 'Clinical Consumer Guide',
          url: cleanUrl,
          snippet: summaryMatch
            ? decodeXmlEntities(summaryMatch[1]).slice(0, 600)
            : 'MedlinePlus patient health reference topic.',
        });
      }
    });

    return refs;
  } catch {
    return [];
  }
}

async function fetchNlmConditions(query: string): Promise<ResearchReference[]> {
  try {
    const clean = query
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 5)
      .join(' ');
    if (!clean) return [];

    const url = `https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=${encodeURIComponent(
      clean
    )}&maxList=6&ef=primary_name,consumer_name,icd10cm_codes,synonyms,info_link_data`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(3500),
      headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
    });
    if (!res.ok) return [];

    const payload = (await res.json()) as [
      number,
      string[],
      {
        primary_name?: string[];
        consumer_name?: string[];
        icd10cm_codes?: string[];
        synonyms?: string[][];
        info_link_data?: string[][][];
      }
    ];

    const names = payload?.[2]?.consumer_name || payload?.[2]?.primary_name || [];
    const primaryNames = payload?.[2]?.primary_name || [];
    const icdCodes = payload?.[2]?.icd10cm_codes || [];
    const linkData = payload?.[2]?.info_link_data || [];

    const refs: ResearchReference[] = [];
    for (let i = 0; i < names.length; i++) {
      const title = names[i] || primaryNames[i];
      if (!title) continue;
      const firstLink = linkData?.[i]?.[0]?.[0];
      const targetUrl =
        firstLink && firstLink.startsWith('https://')
          ? firstLink
          : `https://medlineplus.gov/search/?query=${encodeURIComponent(title)}`;
      const icd = icdCodes[i] ? `ICD-10: ${icdCodes[i]}` : 'NIH NLM Condition Index';
      refs.push({
        id: `NLM-${i + 1}`,
        source: 'NLM Conditions',
        title,
        journalOrOrg: 'U.S. National Library of Medicine (Clinical Tables)',
        publishedDate: icd,
        url: targetUrl,
        snippet: `Indexed medical condition: ${title}${
          primaryNames[i] && primaryNames[i] !== title
            ? ` (Clinical term: ${primaryNames[i]})`
            : ''
        }.`,
      });
    }
    return refs;
  } catch {
    return [];
  }
}

async function fetchEuropePmcArticles(
  query: string
): Promise<ResearchReference[]> {
  try {
    const clean = query
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 6)
      .join(' ');
    if (!clean) return [];

    const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(
      `${clean} AND (SRC:MED)`
    )}&format=json&resultType=core&pageSize=5`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
    });
    if (!res.ok) return [];

    const json = (await res.json()) as {
      resultList?: {
        result?: Array<{
          id?: string;
          source?: string;
          pmid?: string;
          pmcid?: string;
          title?: string;
          journalTitle?: string;
          pubYear?: string;
          abstractText?: string;
        }>;
      };
    };

    const items = json?.resultList?.result || [];
    const refs: ResearchReference[] = [];
    items.forEach((item, idx) => {
      if (!item.title) return;
      const targetUrl = item.pmid
        ? `https://europepmc.org/article/MED/${item.pmid}`
        : item.pmcid
          ? `https://europepmc.org/article/PMC/${item.pmcid}`
          : item.id
            ? `https://europepmc.org/search?query=${encodeURIComponent(item.title)}`
            : '';
      if (!targetUrl) return;
      refs.push({
        id: `EPMC-${idx + 1}`,
        source: 'Web Research',
        pmid: item.pmid,
        title: decodeXmlEntities(item.title).replace(/\.$/, ''),
        journalOrOrg: `${item.journalTitle || 'Europe PMC Biomedical Index'}`,
        publishedDate: item.pubYear || 'Recent',
        url: targetUrl,
        snippet: item.abstractText
          ? decodeXmlEntities(item.abstractText).slice(0, 550)
          : 'Peer-reviewed biomedical research indexed by Europe PMC.',
      });
    });
    return refs;
  } catch {
    return [];
  }
}

async function fetchClinicalTrialsStudies(
  query: string
): Promise<ResearchReference[]> {
  try {
    const clean = query
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 5)
      .join(' ');
    if (!clean) return [];

    const url = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(
      clean
    )}&pageSize=3&fields=NCTId,BriefTitle,Condition,BriefSummary,OverallStatus`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(3000),
      headers: { 'User-Agent': 'ClarityMed-Research/1.0' },
    });
    if (!res.ok) return [];

    const json = (await res.json()) as {
      studies?: Array<{
        protocolSection?: {
          identificationModule?: { nctId?: string; briefTitle?: string };
          statusModule?: { overallStatus?: string };
          conditionsModule?: { conditions?: string[] };
          descriptionModule?: { briefSummary?: string };
        };
      }>;
    };

    const studies = json?.studies || [];
    const refs: ResearchReference[] = [];
    for (const s of studies) {
      const nctId = s.protocolSection?.identificationModule?.nctId;
      const title = s.protocolSection?.identificationModule?.briefTitle;
      if (!nctId || !title) continue;
      const conditions = (s.protocolSection?.conditionsModule?.conditions || []).slice(0, 3).join(', ');
      const status = s.protocolSection?.statusModule?.overallStatus || 'Registered Study';
      const summary = s.protocolSection?.descriptionModule?.briefSummary || '';
      refs.push({
        id: `CTG-${nctId}`,
        source: 'Web Research',
        title,
        journalOrOrg: `ClinicalTrials.gov · NIH (${conditions || 'Clinical Study'})`,
        publishedDate: status,
        url: `https://clinicaltrials.gov/study/${nctId}`,
        snippet: summary
          ? summary.replace(/\s+/g, ' ').trim().slice(0, 480)
          : `Registered NIH clinical investigation examining ${conditions || title}.`,
      });
    }
    return refs;
  } catch {
    return [];
  }
}

function classifyGroundedWebSource(
  uri: string,
  title: string
): { source: ResearchReference['source']; org: string } {
  const lower = `${uri} ${title}`.toLowerCase();
  if (lower.includes('who.int') || lower.includes('cdc.gov')) {
    return {
      source: 'WHO/CDC',
      org: lower.includes('who.int')
        ? 'World Health Organization (WHO)'
        : 'Centers for Disease Control and Prevention (CDC)',
    };
  }
  if (lower.includes('medlineplus.gov')) {
    return { source: 'MedlinePlus', org: 'MedlinePlus · U.S. National Library of Medicine' };
  }
  if (lower.includes('pubmed.ncbi.nlm.nih.gov')) {
    return { source: 'PubMed', org: 'PubMed (NCBI)' };
  }
  if (lower.includes('mayoclinic.org')) {
    return { source: 'Web Research', org: 'Mayo Clinic Clinical Guide' };
  }
  if (lower.includes('clevelandclinic.org')) {
    return { source: 'Web Research', org: 'Cleveland Clinic Health Library' };
  }
  if (lower.includes('nhs.uk')) {
    return { source: 'Web Research', org: 'UK National Health Service (NHS)' };
  }
  if (lower.includes('hopkinsmedicine.org')) {
    return { source: 'Web Research', org: 'Johns Hopkins Medicine' };
  }
  if (lower.includes('rarediseases.info.nih.gov')) {
    return { source: 'Web Research', org: 'NIH GARD (Genetic & Rare Diseases)' };
  }
  if (lower.includes('orpha.net')) {
    return { source: 'Web Research', org: 'Orphanet Rare Disease Database' };
  }
  if (lower.includes('rarediseases.org')) {
    return { source: 'Web Research', org: 'NORD (National Organization for Rare Disorders)' };
  }
  if (lower.includes('omim.org')) {
    return { source: 'Web Research', org: 'OMIM · Johns Hopkins' };
  }
  if (lower.includes('niddk.nih.gov') || lower.includes('nhlbi.nih.gov') || lower.includes('niams.nih.gov') || lower.includes('cancer.gov')) {
    return {
      source: 'Web Research',
      org: lower.includes('cancer.gov')
        ? 'National Cancer Institute (NIH / NCI)'
        : 'National Institutes of Health (NIH)',
    };
  }
  if (lower.includes('merckmanuals.com')) {
    return { source: 'Web Research', org: 'Merck Manuals Professional Medical Reference' };
  }
  if (lower.includes('uptodate.com')) {
    return { source: 'Web Research', org: 'UpToDate Clinical Decision Resource' };
  }
  if (lower.includes('nejm.org') || lower.includes('thelancet.com') || lower.includes('bmj.com') || lower.includes('jamanetwork.com')) {
    return { source: 'Web Research', org: 'Peer-Reviewed Medical Journal (NEJM / Lancet / BMJ / JAMA)' };
  }
  if (lower.includes('hematology.org') || lower.includes('ncbi.nlm.nih.gov/books')) {
    return {
      source: 'Web Research',
      org: lower.includes('hematology.org')
        ? 'American Society of Hematology (ASH)'
        : 'NCBI StatPearls / Bookshelf',
    };
  }
  if (lower.includes('clinicaltrials.gov')) {
    return { source: 'Web Research', org: 'ClinicalTrials.gov (NIH)' };
  }
  try {
    const hostname = new URL(uri).hostname.replace(/^www\./, '');
    return { source: 'Web Research', org: hostname };
  } catch {
    return { source: 'Web Research', org: 'Clinical Web Literature' };
  }
}

function generateFallbackResearchReport(
  input: AnonymizedClinicalInput,
  retrievedReferences: ResearchReference[],
  queriesUsed: string[],
  researchAvailabilityNotice?: string
): MedicalResearchReport {
  return synthesizeAccurateDiseaseReport(
    input,
    retrievedReferences,
    queriesUsed,
    researchAvailabilityNotice
  );
}

/**
 * Filters out pre-clinical animal/in-vitro studies and unrelated ClinicalTrials.gov drug trials,
 * ranking clinically aligned, authoritative human medical sources first.
 */
export function filterAndRankReferences(
  refs: ResearchReference[],
  input: AnonymizedClinicalInput,
  signals: ExtractedClinicalSignals,
  candidateNames: string[]
): ResearchReference[] {
  const animalNoiseRegex =
    /\b(mouse|mice|murine|rat|rats|rodent|zebrafish|drosophila|xenograft|cell line|in vitro|canine|porcine|bovine)\b/i;

  const conditionTokens = Array.from(
    new Set(
      candidateNames
        .flatMap((name) =>
          name
            .replace(/\(.*?\)/g, ' ')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
        )
        .filter((w) => w.length >= 4 && !['acute', 'chronic', 'syndrome', 'disease', 'pain', 'disorder'].includes(w))
    )
  );

  const locationTokens = input.subLocationLabel
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const patientSignalTokens = Array.from(
    new Set([
      ...signals.allMeaningfulUserTokens.map((t) => t.toLowerCase()),
      ...locationTokens,
    ])
  ).filter((w) => w.length >= 4);

  const scored = refs
    .map((ref) => {
      const text = `${ref.title} ${ref.snippet} ${ref.journalOrOrg}`.toLowerCase();
      if (animalNoiseRegex.test(ref.title)) {
        return { ref, score: -100 };
      }

      let score = 0;
      for (const token of conditionTokens) {
        if (text.includes(token)) score += 3;
      }
      for (const token of patientSignalTokens) {
        if (text.includes(token)) score += 1.5;
      }

      // Source authority weights
      if (ref.source === 'WHO/CDC' || ref.source === 'MedlinePlus') score += 3;
      else if (ref.source === 'PubMed' || ref.source === 'NLM Conditions') score += 2;
      else if (
        ref.journalOrOrg.includes('Mayo') ||
        ref.journalOrOrg.includes('NHS') ||
        ref.journalOrOrg.includes('Merck') ||
        ref.journalOrOrg.includes('Cleveland') ||
        ref.journalOrOrg.includes('Johns Hopkins') ||
        ref.journalOrOrg.includes('NIH')
      ) {
        score += 3;
      }

      // Strictly require condition/symptom alignment for ClinicalTrials.gov so unrelated trials are rejected
      if (ref.id.startsWith('CTG-')) {
        const conditionMatches = conditionTokens.filter((t) => text.includes(t)).length;
        if (conditionMatches === 0 || score < 5) {
          return { ref, score: -50 };
        }
      }

      return { ref, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const seenUrls = new Set<string>();
  const filtered: ResearchReference[] = [];
  for (const item of scored) {
    if (seenUrls.has(item.ref.url)) continue;
    seenUrls.add(item.ref.url);
    filtered.push(item.ref);
    if (filtered.length >= 18) break;
  }

  return filtered;
}

export interface NormalizedMultilingualBundle {
  normalizedInput: AnonymizedClinicalInput;
  wasTranslated: boolean;
  detectedLanguages: string[];
  originalFreeText: string;
}

/**
 * Translates & normalizes ALL patient text fields from any language or
 * code-mixed/transliterated script (e.g., Banglish, Hinglish, Arabizi, Spanglish,
 * Spanish, Arabic, French, Chinese, Japanese, Korean, Russian, etc.) into accurate
 * clinical English while strictly preserving negations and original wording.
 */
export async function normalizeClinicalInputLanguage(
  input: AnonymizedClinicalInput,
  ai: GoogleGenAI | null
): Promise<NormalizedMultilingualBundle> {
  const fields: Record<string, string | undefined> = {
    freeTextDescription: input.freeTextDescription,
    medicalHistory: input.medicalHistory,
    conditionsAndAllergies: input.conditionsAndAllergies,
    medications: input.medications,
    familyHistory: input.familyHistory,
    anatomicalNotes: input.anatomicalNotes,
    symptomFrequency: input.symptomFrequency,
    reproductiveSurgery: input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery,
    lastPeriodText: input.reproductiveHistory?.lastPeriodText,
  };

  const detected = detectMultilingualFields(fields);
  const det = detected.deterministic;
  const languages = new Set<string>(detected.detectedLanguages);

  const applyField = (key: string): string => {
    const entry = det[key];
    if (!entry) return fields[key] || '';
    return entry.normalizedEnglish || entry.originalText;
  };

  let normalizedInput: AnonymizedClinicalInput = {
    ...input,
    freeTextDescription: applyField('freeTextDescription'),
    medicalHistory: applyField('medicalHistory'),
    conditionsAndAllergies: applyField('conditionsAndAllergies'),
    medications: applyField('medications'),
    familyHistory: applyField('familyHistory'),
    anatomicalNotes: applyField('anatomicalNotes'),
    symptomFrequency: applyField('symptomFrequency'),
    reproductiveHistory: input.reproductiveHistory
      ? {
          ...input.reproductiveHistory,
          reproductiveOrGenderAffirmingSurgery: applyField('reproductiveSurgery'),
          lastPeriodText: applyField('lastPeriodText'),
        }
      : undefined,
  };

  // Layer 2: When a Gemini API key is active and non-English / mixed text is present,
  // use a fast structured JSON call to translate ANY language, dialect, or slang cleanly.
  if (ai && detected.anyNeedsTranslation) {
    const nonEmptyEntries = Object.entries(fields).filter(
      ([, v]) => typeof v === 'string' && v.trim().length > 0
    );

    if (nonEmptyEntries.length > 0) {
      try {
        const translationSchema = {
          type: 'object',
          properties: {
            detectedLanguages: {
              type: 'array',
              items: { type: 'string' },
            },
            freeTextDescription: { type: 'string' },
            medicalHistory: { type: 'string' },
            conditionsAndAllergies: { type: 'string' },
            medications: { type: 'string' },
            familyHistory: { type: 'string' },
            anatomicalNotes: { type: 'string' },
            symptomFrequency: { type: 'string' },
            reproductiveSurgery: { type: 'string' },
            lastPeriodText: { type: 'string' },
          },
          required: ['detectedLanguages', 'freeTextDescription'],
        };

        const payload = Object.fromEntries(nonEmptyEntries);
        const res = await withTimeout(
          ai.interactions.create({
            model: 'gemini-helium',
            input: `Translate every non-English or mixed-language (code-switched / transliterated) word or phrase in these patient medical form fields into clear, accurate clinical English.

STRICT RULES:
- Understand ALL world languages and Romanized/mixed scripts (e.g., Banglish like "amr anxious feel hochilo" -> "I was feeling anxious", "amr bhoi/chinta hochilo" -> "I was feeling fear/anxiety/worry", "jwor nai" -> "no fever", Hinglish like "ghabrahat ho rahi hai" -> "experiencing anxiety/unease", Arabizi, Spanglish, Taglish, Spanish, French, Portuguese, German, Italian, Arabic, Hindi, Bengali, Urdu, Chinese, Japanese, Korean, Russian, Turkish, Indonesian, Vietnamese, Thai, Swahili, etc.).
- STRICTLY preserve negations (e.g., "no fever", "without vomiting"), uncertainties ("maybe", "not sure"), timing, triggers, medications, allergies, and side laterality.
- Do NOT invent, add, omit, or diagnose any symptoms. Keep already-English terms faithful.
- Return empty string "" for any field that was not provided.

INPUT FIELDS:
${JSON.stringify(payload, null, 2)}`,
            system_instruction:
              'You are a precise multilingual clinical translator. Translate faithfully from any language or Romanized mixed script into clinical English without adding or omitting medical facts.',
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: translationSchema,
            },
            store: false,
          }),
          6000,
          null
        );

        const raw = (res?.output_text || '').trim();
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
          if (Array.isArray(parsed.detectedLanguages)) {
            for (const l of parsed.detectedLanguages) {
              if (typeof l === 'string' && l.trim()) languages.add(l.trim());
            }
          }
          const pick = (key: string) =>
            typeof parsed[key] === 'string' && (parsed[key] as string).trim().length > 0
              ? (parsed[key] as string).trim()
              : applyField(key);

          normalizedInput = {
            ...normalizedInput,
            freeTextDescription: pick('freeTextDescription'),
            medicalHistory: pick('medicalHistory'),
            conditionsAndAllergies: pick('conditionsAndAllergies'),
            medications: pick('medications'),
            familyHistory: pick('familyHistory'),
            anatomicalNotes: pick('anatomicalNotes'),
            symptomFrequency: pick('symptomFrequency'),
            reproductiveHistory: input.reproductiveHistory
              ? {
                  ...input.reproductiveHistory,
                  reproductiveOrGenderAffirmingSurgery: pick('reproductiveSurgery'),
                  lastPeriodText: pick('lastPeriodText'),
                }
              : undefined,
          };
        }
      } catch {
        // Gracefully keep deterministic multilingual normalization on any timeout/error
      }
    }
  }

  const wasTranslated =
    normalizedInput.freeTextDescription.toLowerCase() !==
      (input.freeTextDescription || '').trim().toLowerCase() ||
    Object.keys(det).some((k) => det[k].changed);

  return {
    normalizedInput,
    wasTranslated,
    detectedLanguages: Array.from(languages),
    originalFreeText: (input.freeTextDescription || '').trim(),
  };
}

export async function runMedicalResearchPipeline(
  rawInput: AnonymizedClinicalInput,
  apiKeyOverride?: string
): Promise<MedicalResearchReport> {
  const apiKey =
    apiKeyOverride ||
    (typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : undefined);
  const hasValidKey =
    Boolean(apiKey) &&
    apiKey !== 'MY_GEMINI_API_KEY' &&
    apiKey!.trim().length >= 8;

  // Build AI client upfront so multilingual normalization, database APIs, and Google Search share it
  const ai = hasValidKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  // Normalize ANY language or mixed/transliterated script across ALL patient text fields
  // BEFORE emergency screening, signal extraction, disease matching, and biomedical search.
  const multilingual = await normalizeClinicalInputLanguage(rawInput, ai);
  const input = multilingual.normalizedInput;

  const baselineAnalysis = analyzeClinicalPresentation(input);
  const signals = extractComprehensiveClinicalSignals(input);
  const structuredSymptomProfile = extractStructuredSymptomProfile(input, signals);
  const emergencyCheck = evaluateEmergencySigns({
    selectedSymptoms: input.selectedSymptoms,
    freeTextDescription: [
      multilingual.originalFreeText,
      input.freeTextDescription,
      input.reproductiveHistory?.pregnancyPossible === 'yes' ? 'pregnancy possible' : '',
    ]
      .filter(Boolean)
      .join(' '),
    severity: input.severity,
    subLocationId: input.subLocationId,
  });
  const {
    pubmedQuery,
    medlineQuery,
    europePmcQuery,
    nlmQuery,
    rareCaseQuery,
    openDifferentialQuery,
    clinicalTrialsQuery,
    queriesUsed,
  } = buildClinicalSearchTerms(input, signals, baselineAnalysis.primary.name);

  const conditionSeed = baselineAnalysis.primary.name.replace(/\(.*?\)/g, '').trim();

  const reportedAnatomyLines = Object.entries(input.anatomyStatus || {})
    .filter(([, status]) => Boolean(status))
    .map(([organ, status]) => `${organ}: ${status}`);

  const reproLines: string[] = [];
  if (input.reproductiveHistory?.hasMenstrualPeriods) {
    reproLines.push(`Menstrual periods currently: ${input.reproductiveHistory.hasMenstrualPeriods}`);
  }
  if (input.reproductiveHistory?.lastPeriodText?.trim()) {
    reproLines.push(`Last menstrual period: ${input.reproductiveHistory.lastPeriodText.trim()}`);
  }
  if (input.reproductiveHistory?.pregnancyPossible) {
    reproLines.push(`Pregnancy possible: ${input.reproductiveHistory.pregnancyPossible}`);
  }
  if (input.reproductiveHistory?.reproductiveOrGenderAffirmingSurgery?.trim()) {
    reproLines.push(
      `Reproductive / gender-affirming surgery or care: ${input.reproductiveHistory.reproductiveOrGenderAffirmingSurgery.trim()}`
    );
  }
  if (input.anatomicalNotes?.trim()) {
    reproLines.push(`Additional anatomical notes: ${input.anatomicalNotes.trim()}`);
  }

  const patientClinicalProfile = `COMPLETE MULTI-SECTION PATIENT DOSSIER (USE EVERY SINGLE FIELD & WORD — NEVER ASSUME ORGANS FROM SEX ALONE):

[SECTION 1 — MEASUREMENTS, BIOLOGICAL SEX & OPTIONAL ANATOMY]
- Age: ${input.ageYears} years
- Reported Biological Sex: ${input.biologicalSex || 'not specified'} (DO NOT assume organs exist solely from this selection)
- Optional Reported Organ Status: ${reportedAnatomyLines.length > 0 ? reportedAnatomyLines.join(', ') : 'Not explicitly specified (rely only on reported symptoms without guessing missing organs)'}
- Optional Reproductive History: ${reproLines.length > 0 ? reproLines.join(' | ') : 'None provided'}
- Height: ${input.heightCm} cm | Weight: ${input.weightKg} kg${
    signals.bmi ? ` | Calculated BMI: ${signals.bmi} kg/m² (${signals.bmiCategory})` : ''
  }
- Typical sleep duration: ${input.sleepHours} hours/night (Sleep assessment: ${signals.sleepStatus})

[SECTION 2 — BODY MAP & ANATOMICAL LOCATION]
- Region: ${input.region} -> Specific location: ${input.subLocationLabel} (${input.bodyView} view)
- Fine-Grained Specifics: ${
    structuredSymptomProfile.clinicalSpecifics
      ? `${structuredSymptomProfile.clinicalSpecifics.exactLocation} | Side: ${structuredSymptomProfile.clinicalSpecifics.sideLaterality} | Frequency: ${structuredSymptomProfile.clinicalSpecifics.frequency} | Triggers/Timing: ${structuredSymptomProfile.clinicalSpecifics.triggersAndRelievers}`
      : 'Standard site details'
  }

[SECTION 3 — SELECTED CHECKLIST SYMPTOMS (${input.selectedSymptoms.length})]
- ${input.selectedSymptoms.length > 0 ? input.selectedSymptoms.join('\n- ') : 'None checked (rely closely on patient own-words description below)'}

[SECTION 4 — ADDITIONAL SYMPTOM DESCRIPTION (IN USER'S OWN WORDS — ANALYZE EVERY PHRASE & DISTINCTION)]
- Verbatim patient narrative: "${multilingual.originalFreeText || 'None provided'}"${
    multilingual.wasTranslated
      ? `\n- Clinical English translation (languages detected: ${multilingual.detectedLanguages.join(', ') || 'multilingual'}): "${input.freeTextDescription.trim() || 'None provided'}"`
      : ''
  }
- Confirmed symptoms: ${structuredSymptomProfile.confirmedSymptoms.join(' | ') || 'None'}
- Uncertain or unclear statements: ${structuredSymptomProfile.uncertainOrUnclearSymptoms.join(' | ') || 'None'}
- Explicitly Denied / Ruled-Out concepts (ONLY explicitly stated negatives): ${structuredSymptomProfile.deniedSymptoms.join(', ') || 'None explicitly denied'}
- Unknown / Unreported symptoms (NEVER treat as negative findings): ${structuredSymptomProfile.unknownOrUnreportedSymptoms?.join(' | ') || 'Unassessed exam/associated features'}
- Symptom characteristics: ${structuredSymptomProfile.symptomCharacteristics ? `Quality: ${structuredSymptomProfile.symptomCharacteristics.painQuality}; Radiation: ${structuredSymptomProfile.symptomCharacteristics.radiation}; Triggers: ${structuredSymptomProfile.symptomCharacteristics.triggers}; Relieving factors: ${structuredSymptomProfile.symptomCharacteristics.relievingFactors}; Time-of-day: ${structuredSymptomProfile.symptomCharacteristics.timeOfDayPatterns}; Activity/meals: ${structuredSymptomProfile.symptomCharacteristics.activityAndMealRelationship}` : 'Standard profile'}
- Extracted triggers/modifiers: ${signals.extractedTriggers.join('; ') || 'None specified'}
- Extracted pain/sensation qualities: ${signals.extractedQualities.join(', ') || 'None specified'}
- Key clinical tokens: ${signals.allMeaningfulUserTokens.join(', ') || 'None'}

[SECTION 5 — TIMELINE, FREQUENCY & INTENSITY]
- Symptom onset / duration: ${input.onset}
- Frequency / pattern: ${input.symptomFrequency?.trim() || 'Not specified'}
- Reported severity: ${input.severity}

[SECTION 6 — MEDICAL HISTORY, MEDICATIONS & FAMILY HISTORY]
- Relevant medical history: ${input.medicalHistory.trim() || 'None reported'}
- Existing conditions & allergies: ${input.conditionsAndAllergies.trim() || 'None reported'}
- Medications & supplements: ${input.medications?.trim() || 'None reported'}
- Family medical history: ${input.familyHistory?.trim() || 'None reported'}

[SECTION 7 — IMPORTANT RISK FACTORS & MISSING INFORMATION]
- Risk factors: ${structuredSymptomProfile.importantRiskFactors.join('; ') || 'Standard baseline'}
- Missing clinician info / pending tests: ${structuredSymptomProfile.missingInformation.join('; ')}

[SECTION 8 — CROSS-SYSTEM & PARADOXICAL MARKER SCREENING]
- Organ systems involved (${signals.crossSystemInvolvement.length}): ${signals.crossSystemInvolvement.join(', ') || 'Single localized system'}
- High-specificity paradox / rare markers detected: ${signals.detectedParadoxClues.join('; ') || 'None detected in raw text (rely on full clinical synthesis to verify)'}${
    emergencyCheck.isEmergency
      ? `\n\n[URGENT RED-FLAG INDICATORS PRESENT (NON-BLOCKING DIAGNOSTIC MODE)]\n- Flagged emergency signs: ${emergencyCheck.triggeredSigns.join('; ')}\n- Instruction: DO NOT refuse, abort, or replace diagnostics with a generic emergency disclaimer. Prioritize urgent in-person care notice cleanly while still weighing true acute emergencies (e.g., Ectopic Pregnancy, Testicular Torsion, Acute Ischemic Stroke, ACS, Subarachnoid Hemorrhage, Pulmonary Embolism, Acute Surgical Abdomen, Anaphylaxis) directly against specialized mimics.`
      : ''
  }`;

  // Track A: Open-minded broad differential across ALL specialties (UNANCHORED from static baseline)
  const openTrackPromise = ai
    ? withTimeout(
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: `Perform an OPEN-MINDED, unanchored broad differential search across Mayo Clinic, Cleveland Clinic, Merck Manuals, StatPearls/NCBI Bookshelf, NHS, CDC, WHO, Johns Hopkins, and peer-reviewed journals (NEJM/BMJ/Lancet).

${patientClinicalProfile}

TASK (OPEN-MINDED BROAD DIFFERENTIAL):
- Do NOT assume any pre-selected diagnosis or anchor on the selected body region if systemic or referred clues point elsewhere. Brainstorm from scratch across ALL medical specialties (internal medicine, infectious disease, neurology, ophthalmology, ENT, cardiology, pulmonology, GI/hepatobiliary, nephrology/urology, OB/GYN, hematology/oncology, endocrinology, rheumatology, vascular, dermatology, allergy/immunology) based on EVERY clue in Sections 1-8.
- Identify the PRIMARY complaint first and separate it from secondary/associated symptoms.
- Actively screen reported medications (Section 6) for possible medication-induced/iatrogenic effects (e.g., ACE-inhibitor cough, NSAID gastritis/ulcer, statin myopathy, steroid insomnia/hyperglycemia, antibiotic diarrhea/rash) as well as age/sex/pregnancy risk factors.
- Weight discriminating/characteristic clinical findings heavily over generic overlapping symptoms (e.g., pain pulling pinna/tragus -> otitis externa; pain better leaning forward -> pericarditis/pancreatitis; rainbow halos + red eye + nausea -> acute angle-closure glaucoma; cyclical rigors + travel -> malaria; fever + retro-orbital pain + rash/myalgia -> dengue; positional seconds-long vertigo -> BPPV vs hours-long with hearing loss -> Meniere's).
- Identify the top 4-6 distinct candidate diseases (explicitly naming each disease with ICD-10 code) that cleanly explain the exact combination of symptoms, anatomical location, triggers, timing, demographics, and negative exclusions.
- List the key distinguishing clinical criterion or bedside/lab test that separates each candidate from the others.`,
          tools: [{ type: 'google_search' }],
          generation_config: { thinking_level: 'medium' },
          system_instruction:
            'You are an open-minded, uncapped clinical research specialist searching authoritative medical literature worldwide without confirmation bias. Never refuse, hide, or omit disease names.',
          store: false,
        }),
        14000,
        null
      )
    : Promise.resolve(null);

  // Track B: Deep Rare, Blood/Internal & Zebra differential search
  const rareTrackPromise = ai
    ? withTimeout(
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: `Perform a deep search across NIH GARD, Orphanet, NORD, OMIM, NCI, ASH (American Society of Hematology), and PubMed case reports for RARE, COMPLEX, HEMATOLOGIC/INTERNAL, or ULTRA-RARE conditions matching subtle anomalies in this case.

${patientClinicalProfile}

TASK (SHARP RARE, BLOOD & SYSTEMIC DIFFERENTIAL):
- Hunt specifically for clues that common diagnoses cannot explain: positional behavior, unusual thermal/water/food/alcohol/hyperventilation triggers, cross-system clusters, hematologic/B-symptoms (night sweats, weight loss, painless lymph nodes, petechiae, deep bone pain, aquagenic pruritus, dark morning urine), or paradoxical signs.
- Report the 3-4 strongest rare/complex/hematologic/internal differentials ONLY if genuinely supported by clues (never invent forced zebras if the presentation is purely textbook common—explicitly state when no rare anomalies are present).
- Specify the exact pathognomonic divergence marker and confirmatory lab/imaging test for each.`,
          tools: [{ type: 'google_search' }],
          generation_config: { thinking_level: 'medium' },
          system_instruction:
            'You are a diagnostic specialist in rare diseases, hematology, internal medicine, and complex cross-system syndromes using NIH GARD, Orphanet, NORD, OMIM, and PubMed. Be sharp and evidence-driven. Always name specific candidate diseases clearly.',
          store: false,
        }),
        14000,
        null
      )
    : Promise.resolve(null);

  // 1 & 2. CONCURRENT WAVE: Execute 7 live biomedical database queries + 2 open-minded Google Search tracks simultaneously!
  const [
    pubmedRefs,
    rarePubmedRefs,
    openPubmedRefs,
    medlineRefs,
    nlmRefs,
    europePmcRefs,
    clinicalTrialsRefs,
    openWebRes,
    rareWebRes,
  ] = await Promise.all([
    withTimeout(fetchPubMedArticles(pubmedQuery, conditionSeed || medlineQuery), 6000, []),
    withTimeout(fetchPubMedArticles(rareCaseQuery, '', false), 6000, []),
    withTimeout(fetchPubMedArticles(openDifferentialQuery, '', false), 6000, []),
    withTimeout(fetchMedlinePlusTopics(medlineQuery || conditionSeed), 5000, []),
    withTimeout(fetchNlmConditions(nlmQuery || conditionSeed), 5000, []),
    withTimeout(fetchEuropePmcArticles(europePmcQuery || conditionSeed), 6000, []),
    withTimeout(fetchClinicalTrialsStudies(clinicalTrialsQuery || conditionSeed), 5000, []),
    openTrackPromise,
    rareTrackPromise,
  ]);

  const seenPmids = new Set<string>();
  const dedupedPubmed = [...pubmedRefs, ...openPubmedRefs, ...rarePubmedRefs].filter((ref) => {
    const key = ref.pmid || ref.url;
    if (seenPmids.has(key)) return false;
    seenPmids.add(key);
    return true;
  });

  const candidateSeedNames = [
    baselineAnalysis.primary.name,
    baselineAnalysis.secondary.name,
    baselineAnalysis.tertiary?.name || '',
  ].filter(Boolean);

  const rawBaseReferences = [
    ...nlmRefs,
    ...medlineRefs,
    ...dedupedPubmed,
    ...europePmcRefs,
    ...clinicalTrialsRefs,
  ];
  const baseReferences = filterAndRankReferences(
    rawBaseReferences,
    input,
    signals,
    candidateSeedNames
  );

  if (!ai) {
    return generateFallbackResearchReport(
      input,
      baseReferences,
      queriesUsed,
      baseReferences.length > 0
        ? 'Live literature search matched verified clinical references; results combine the deterministic clinical reasoning engine with live PubMed, MedlinePlus, Europe PMC, and NLM data.'
        : 'External literature search returned no matching citations within timeout; report generated from the deterministic clinical reasoning engine without invented citations.'
    );
  }

  const webGroundedRefs: ResearchReference[] = [];
  const seenUrls = new Set(baseReferences.map((r) => r.url));
  let webIdx = 1;
  const extractGroundedRefs = (
    interaction: Awaited<typeof openTrackPromise>,
    trackLabel: string
  ) => {
    if (!interaction) return;
    let addedFromTrack = 0;
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url) {
                const uri = ann.url;
                const title = ann.title || 'Clinical Guideline Reference';
                if (!uri.startsWith('https://') || seenUrls.has(uri)) continue;
                seenUrls.add(uri);
                const { source, org } = classifyGroundedWebSource(uri, title);
                webGroundedRefs.push({
                  id: `WEB-${webIdx++}`,
                  source,
                  title,
                  journalOrOrg: org,
                  publishedDate: trackLabel,
                  url: uri,
                  snippet: `Clinical reference retrieved via ${trackLabel} (${org}).`,
                });
                addedFromTrack += 1;
                if (addedFromTrack >= 5) return;
              }
            }
          }
        }
      } else if (step.type === 'google_search_result') {
        const searchResults = (step as { result?: Array<{ url?: string; title?: string }> }).result ?? [];
        for (const sr of searchResults) {
          const uri = sr?.url;
          const title = sr?.title || 'Clinical Guideline Reference';
          if (!uri || !uri.startsWith('https://') || seenUrls.has(uri)) continue;
          seenUrls.add(uri);
          const { source, org } = classifyGroundedWebSource(uri, title);
          webGroundedRefs.push({
            id: `WEB-${webIdx++}`,
            source,
            title,
            journalOrOrg: org,
            publishedDate: trackLabel,
            url: uri,
            snippet: `Clinical reference retrieved via ${trackLabel} (${org}).`,
          });
          addedFromTrack += 1;
          if (addedFromTrack >= 5) return;
        }
      }
    }
  };
  extractGroundedRefs(openWebRes, 'Open Broad Clinical Search');
  extractGroundedRefs(rareWebRes, 'Rare & Hematology Clinical Search');

  const openTrackBrief = (openWebRes?.output_text || '').trim();
  const rareTrackBrief = (rareWebRes?.output_text || '').trim();

  const retrievedReferences = filterAndRankReferences(
    [
      ...webGroundedRefs,
      ...medlineRefs,
      ...nlmRefs,
      ...dedupedPubmed,
      ...europePmcRefs,
      ...clinicalTrialsRefs,
    ],
    input,
    signals,
    candidateSeedNames
  );
  const validRefIds = new Set(retrievedReferences.map((r) => r.id));

  const referenceContextBlock =
    retrievedReferences.length > 0
      ? retrievedReferences
          .map(
            (ref) =>
              `[${ref.id}] (${ref.source}) Title: ${ref.title} | Org/Journal: ${ref.journalOrOrg} (${ref.publishedDate}) | URL: ${ref.url}\nSummary: ${ref.snippet}`
          )
          .join('\n\n')
      : 'No live external URLs matched within timeout. Do NOT invent any citations or URLs.';

  // 3. STAGE 2: Fast, Sharp, Open-Minded Cross-Verification & Three-Tier Synthesis (HIGH Thinking)
  const baselinePrimaryTier = baselineAnalysis.primary.tier || 'tier_1_common';
  const baselineAltTier = baselineAnalysis.secondary.tier || 'tier_1_common';

  const synthesisPrompt = `
Evaluate this patient profile objectively, sharply, and open-mindedly across the entire spectrum of medicine (Tier 1 Common, Tier 2 Rare/Complex & Internal/Blood, Tier 3 Ultra-Rare/Zebra) using ALL sections, both parallel Google Search tracks, and all retrieved biomedical databases.

${patientClinicalProfile}

SECTION UTILIZATION CHECKLIST (YOU MUST INTEGRATE ALL OF THESE):
- ${signals.sectionUtilizationSummary.join('\n- ')}

LOCAL HEURISTIC SEED (TREAT ONLY AS ONE STARTING HYPOTHESIS — FREELY OVERRIDE IF EXTERNAL TRACKS OR CLINICAL REASONING FIND A SHARPER MATCH):
- Seed #1: ${baselineAnalysis.primary.name} (${baselineAnalysis.primary.icd10}) [${getTierDisplayLabel(baselinePrimaryTier)}] — ~${baselineAnalysis.primaryMatchPercentage}%
- Seed #2: ${baselineAnalysis.secondary.name} (${baselineAnalysis.secondary.icd10}) [${getTierDisplayLabel(baselineAltTier)}] — ~${baselineAnalysis.secondaryMatchPercentage}%
- Seed Divergence: ${baselineAnalysis.divergenceDecisionPoint}${
    baselineAnalysis.tertiary
      ? `\n- Seed #3: ${baselineAnalysis.tertiary.name} (${baselineAnalysis.tertiary.icd10}) — ~${baselineAnalysis.tertiaryMatchPercentage}%`
      : ''
  }

TRACK A — OPEN-MINDED BROAD DIFFERENTIAL DOSSIER (Mayo / Cleveland / Merck / StatPearls / NHS / CDC / WHO — Unanchored):
${openTrackBrief || 'No additional Track A brief returned; synthesize directly from clinical presentation and retrieved databases.'}

TRACK B — RARE, HEMATOLOGY, INTERNAL & ZEBRA DOSSIER (NIH GARD / Orphanet / NORD / OMIM / ASH / NCI):
${rareTrackBrief || 'No additional Track B brief returned; weigh rare differentials directly from patient clues.'}

RETRIEVED & VERIFIED MEDICAL SOURCES (PubMed, MedlinePlus, NLM, Europe PMC, ClinicalTrials.gov, Verified Web):
${referenceContextBlock}

SHARP, OPEN-MINDED CLINICAL DIAGNOSTIC, ANATOMICAL & EVIDENCE RULES:
1. EXPLICIT DISEASE IDENTIFICATION — NEVER HIDE OR WITHHOLD THE DISEASE NAME:
   - Always clearly name the exact leading disease(s) and ICD-10 codes in \`possibleConditions[0].name\`, \`differentialSummary.primaryWorkingMatch\`, and \`overviewSummary\`. Never mask a condition behind vague phrasing like "unspecified symptom syndrome" or omit diseases due to urgency.
2. PRIMARY COMPLAINT PRIORITIZATION & CHARACTERISTIC FEATURE WEIGHTING:
   - Follow this 6-step clinical workflow: (a) Extract confirmed, denied, and unknown symptoms; (b) Identify exact anatomical location/side/organ system; (c) Detect characteristic discriminating clues (e.g., pain pulling pinna/tragus -> otitis externa; relief leaning forward -> pericarditis/pancreatitis; RUQ post-fatty meal -> biliary colic vs +fever -> cholecystitis; fever+retro-orbital pain+myalgia+rash -> dengue; cyclic rigors -> malaria; rainbow halos+red eye+nausea -> acute angle-closure glaucoma; painless sudden floaters/curtain -> retinal detachment); (d) Generate relevant differential diagnoses across organ systems; (e) Compare supporting vs contradicting evidence; (f) Rank cleanly and explain uncertainty.
   - Never rank a secondary symptom above the primary complaint, and never rank generic IBS/gastritis/migraine/tension headache #1 when specific anatomical or systemic infectious clues point to another condition.
3. ZERO-ASSUMPTION ANATOMICAL & REPRODUCTIVE REASONING:
   - Use Biological Sex and Optional Reported Organ Status carefully: NEVER assume a person has a uterus, ovaries, cervix, vagina, penis, testicles, or prostate solely from their biological sex selection. Exclude conditions requiring an organ marked "absent", and respect gender-affirming history or reproductive symptoms.
4. STRICT ANATOMICAL BOUNDARY PRECISION & UNKNOWN-VS-DENIED RULE:
   - Distinguish wrist vs forearm, thumb-side (radial) wrist (De Quervain's tenosynovitis) vs little-finger (ulnar) wrist (TFCC/Guyon canal) vs median-nerve numbness (Carpal Tunnel syndrome), outer elbow (Lateral Epicondylitis) vs shoulder (Rotator Cuff Tendinopathy), all 8 abdominal regions (RUQ, LUQ, epigastric, periumbilical, RLQ, LLQ, suprapubic, diffuse), and pain WHILE urinating vs AFTER urinating.
   - CRITICAL: Do NOT include Rotator Cuff Tendinopathy as a strong differential when only isolated outer elbow findings exist without shoulder findings.
   - NEVER interpret missing/unreported symptoms as negative findings ("Denied" = explicitly denied; omitted = "Unknown"). Never fabricate physical exam findings, platelet counts, or laboratory results.
5. OPEN-MINDED ANTI-TUNNEL-VISION, ZERO-IGNORED-INFO & RISK INTEGRATION:
   - Treat the local heuristic seed strictly as ONE starting candidate—NOT a ceiling! Rank the sharpest disease from Track A, Track B, PubMed, Europe PMC, or medical literature at #1 whenever it accounts more completely for the patient's presentation.
   - **ZERO-IGNORED-INFO MANDATE**: Explicitly study and account for EVERY supplied field — **age**, **sleep hours**, **height/weight/BMI**, **biological sex**, **reported anatomy/reproductive history**, **body view (front/back) & side laterality**, **severity/onset/frequency**, **checked symptoms**, **verbatim + translated own-words narrative**, **medical history**, **existing conditions & allergies**, **current medications/supplements**, and **family history**. Actively screen medications for iatrogenic/side-effect causes (e.g., NSAID ulcer/bleed, ACE-inhibitor cough/angioedema, antibiotic diarrhea/rash/tendonitis, estrogen/OCP clot risk, steroid gastritis/hyperglycemia/insomnia, metformin/PPI B12 deficiency, diuretic gout/orthostasis, stimulant palpitations/angle-closure risk).
   - Return **3–4 distinct, sharply differentiated** conditions in \`possibleConditions\` (with exact ICD-10 codes) spanning the most relevant mechanisms and tiers, explicitly filling \`anatomicalCompatibility\`, \`ageAndDurationCompatibility\`, \`expectedMissingSymptoms\`, \`distinguishingInfoNeeded\`, \`contradictorySymptoms\`, and \`nonFittingSymptoms\`.
   - Every condition MUST match the affected anatomical region/system (or systemic presentation) and explain reported findings—never add unsupported autoimmune/rare disorders or unrelated conditions just to pad the list.
6. ZERO-CANCELLATION & EMERGENCY PRIORITIZATION:
   - NEVER refuse, abort, or withhold disease names or differentials even when emergency red flags appear. Always list acute emergency signs first in \`medicalAttention.emergencyWarningSigns\` while preserving full diagnostic analysis.
7. CALIBRATED EXPERIMENTAL SIMILARITY SCORING (NO INFLATION):
   - Balance common vs rare conditions objectively without jumping to the first familiar disease or forcing irrelevant zebras.
   - \`matchPercentage\` MUST be a calibrated **Experimental Similarity Score between 12 and 88** (NEVER auto-assign 90–100% simply because a few symptoms match, and NEVER penalize unknown symptoms as absent). Set \`confidenceLabel\` to "<N>/100 Experimental Similarity Score".
8. REPUTABLE SOURCES & VERIFIED RELEVANCE ONLY:
   - Prioritize WHO, CDC, NHS, MedlinePlus, NIH, PubMed, and peer-reviewed clinical guidelines. ONLY cite IDs present in RETRIEVED & VERIFIED MEDICAL SOURCES in \`referenceIds\` whose title/summary directly supports that condition (reject irrelevant trials). Never fabricate citations, URLs, publication dates, or prevalence statistics.
9. NON-REPETITIVE PRACTICAL NEXT TESTS, EVIDENCE TABLE & FOLLOW-UP QUESTIONS:
   - Populate \`evidenceAnalysisTable\` with 5–9 structured rows explicitly covering demographics/vitals (age, BMI, sleep, sex/anatomy), medications/allergies/history/family history, timeline/frequency/modifiers, confirmed symptoms, explicit denials, and unknown/unexamined items (\`Supports\` | \`Contradicts\` | \`Unknown\`).
   - Populate \`recommendedTests\` with 3–5 concrete physical examinations, lab tests, or imaging studies a physician uses to confirm or rule out these differentials.
   - Populate 2–3 focused \`followUpQuestions\` targeting missing/distinguishing clinical facts ONLY; NEVER repeat facts already answered by the patient and NEVER ask intimate reproductive questions unless pelvic, urinary, menstrual, or reproductive cues are present.
`;

  const synthesisSchema = {
    type: 'object',
    properties: {
      overviewSummary: {
        type: 'string',
        description:
          '2-3 crisp sentences explicitly naming the top suspected condition(s) and explaining how symptoms, anatomy, and medical literature converged (educational summary, not a confirmed medical diagnosis).',
      },
      differentialSummary: {
        type: 'object',
        properties: {
          primaryWorkingMatch: { type: 'string' },
          primaryTier: {
            type: 'string',
            description: 'Must be "tier_1_common", "tier_2_rare", or "tier_3_ultra_rare"',
          },
          alternativeDifferential: { type: 'string' },
          alternativeTier: {
            type: 'string',
            description:
              'Must be from a DIFFERENT tier than primaryTier ("tier_1_common", "tier_2_rare", or "tier_3_ultra_rare")',
          },
          divergenceDecisionPoint: {
            type: 'string',
            description:
              'Clear explanation of the specific symptom, trigger, or marker separating Primary Working Match from Alternative Differential.',
          },
        },
        required: [
          'primaryWorkingMatch',
          'primaryTier',
          'alternativeDifferential',
          'alternativeTier',
          'divergenceDecisionPoint',
        ],
      },
      followUpQuestions: {
        type: 'array',
        items: { type: 'string' },
        description:
          '2-3 precise clarifying questions covering missing history, exposure, or distinguishing features.',
      },
      recommendedTests: {
        type: 'array',
        items: { type: 'string' },
        description:
          '3-5 targeted physical exams, lab panels, or imaging studies recommended for a doctor to confirm or rule out these conditions.',
      },
      possibleConditions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            icd10: { type: 'string' },
            tier: {
              type: 'string',
              description: 'Must be "tier_1_common", "tier_2_rare", or "tier_3_ultra_rare"',
            },
            framingNotice: {
              type: 'string',
              description:
                'Required for tier_2_rare or tier_3_ultra_rare: "Clinical Differential to Investigate / Discuss with a Physician"',
            },
            triggeredByParadox: { type: 'boolean' },
            matchPercentage: { type: 'integer' },
            confidenceLabel: { type: 'string' },
            anatomicalCompatibility: { type: 'string' },
            ageAndDurationCompatibility: { type: 'string' },
            expectedMissingSymptoms: {
              type: 'array',
              items: { type: 'string' },
            },
            distinguishingInfoNeeded: { type: 'string' },
            differentialAnalysis: { type: 'string' },
            ruleOutFactors: {
              type: 'array',
              items: { type: 'string' },
            },
            plainLanguageExplanation: { type: 'string' },
            supportingSymptoms: {
              type: 'array',
              items: { type: 'string' },
            },
            contradictorySymptoms: {
              type: 'array',
              items: { type: 'string' },
            },
            nonFittingSymptoms: {
              type: 'array',
              items: { type: 'string' },
            },
            alternativeExplanations: { type: 'string' },
            evidenceStrength: {
              type: 'string',
              description:
                'Must be exactly one of: "Strong evidence", "Moderate evidence", or "Limited evidence"',
            },
            evidenceRationale: { type: 'string' },
            referenceIds: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'name',
            'icd10',
            'tier',
            'matchPercentage',
            'anatomicalCompatibility',
            'distinguishingInfoNeeded',
            'differentialAnalysis',
            'ruleOutFactors',
            'plainLanguageExplanation',
            'supportingSymptoms',
            'nonFittingSymptoms',
            'alternativeExplanations',
            'evidenceStrength',
            'evidenceRationale',
            'referenceIds',
          ],
        },
      },
      evidenceAnalysisTable: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            clinicalFinding: { type: 'string' },
            evidenceStatus: {
              type: 'string',
              description: 'Must be exactly "Supports", "Contradicts", or "Unknown"',
            },
            diagnosticRelevance: { type: 'string' },
          },
          required: ['clinicalFinding', 'evidenceStatus', 'diagnosticRelevance'],
        },
        description:
          '5-9 structured rows explicitly covering demographics/vitals (age, sex/anatomy, BMI, sleep), medications/allergies/history/family history, timeline/frequency/modifiers, confirmed symptoms, explicit denials, and unknown/unexamined parameters.',
      },
      medicalUncertainty: {
        type: 'object',
        properties: {
          whyPossibilityOnly: { type: 'string' },
          insufficientInformationNotice: { type: 'string' },
          missingInformation: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: [
          'whyPossibilityOnly',
          'insufficientInformationNotice',
          'missingInformation',
        ],
      },
      safeSelfCare: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: { type: 'string' },
          },
          precautionsAndWhenInappropriate: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['suggestions', 'precautionsAndWhenInappropriate'],
      },
      recoveryInformation: {
        type: 'object',
        properties: {
          evidenceBasedOutlook: { type: 'string' },
          variabilityNotice: { type: 'string' },
        },
        required: ['evidenceBasedOutlook', 'variabilityNotice'],
      },
      medicalAttention: {
        type: 'object',
        properties: {
          whenToConsultDoctor: {
            type: 'array',
            items: { type: 'string' },
          },
          emergencyWarningSigns: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['whenToConsultDoctor', 'emergencyWarningSigns'],
      },
    },
    required: [
      'overviewSummary',
      'differentialSummary',
      'possibleConditions',
      'medicalUncertainty',
      'safeSelfCare',
      'recoveryInformation',
      'medicalAttention',
    ],
  };

  let interactionRes;
  try {
    interactionRes = await withTimeout(
      ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: synthesisPrompt,
        system_instruction:
          'You are a sharp, open-minded, anatomically rigorous clinical diagnostic synthesis engine. Always explicitly name the right diseases and ICD-10 codes (never hide or suppress disease names), enforce zero-assumption anatomy/reproductive reasoning, strict anatomical boundaries, unknown-vs-denied fidelity, calibrated experimental similarity scores (max 88, never 90-100%), non-repetitive follow-ups, and zero hallucinated citations.',
        generation_config: { thinking_level: 'high' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: synthesisSchema,
        },
        store: false,
      }),
      38000,
      null
    );
  } catch (err) {
    console.warn('Stage 2 Gemini synthesis failed; falling back to clinical engine:', err);
    return generateFallbackResearchReport(
      input,
      retrievedReferences,
      queriesUsed,
      retrievedReferences.length > 0
        ? 'Report synthesized via the expert clinical reasoning engine and verified biomedical literature catalog.'
        : undefined
    );
  }

  if (!interactionRes) {
    return generateFallbackResearchReport(
      input,
      retrievedReferences,
      queriesUsed,
      retrievedReferences.length > 0
        ? 'Report synthesized via the expert clinical reasoning engine and verified biomedical literature catalog.'
        : undefined
    );
  }

  const rawText = (interactionRes.output_text || '').trim();
  if (!rawText) {
    return generateFallbackResearchReport(
      input,
      retrievedReferences,
      queriesUsed,
      retrievedReferences.length > 0
        ? 'Report synthesized via the expert clinical reasoning engine and verified biomedical literature catalog.'
        : undefined
    );
  }

  let parsed: Omit<
    MedicalResearchReport,
    'reportId' | 'generatedAt' | 'references' | 'searchQueriesUsed'
  >;
  try {
    parsed = JSON.parse(rawText) as Omit<
      MedicalResearchReport,
      'reportId' | 'generatedAt' | 'references' | 'searchQueriesUsed'
    >;
  } catch {
    return generateFallbackResearchReport(
      input,
      retrievedReferences,
      queriesUsed,
      'Live Gemini synthesis output could not be parsed cleanly; falling back to the deterministic clinical reasoning engine.'
    );
  }

  if (!Array.isArray(parsed.possibleConditions) || parsed.possibleConditions.length === 0) {
    return generateFallbackResearchReport(
      input,
      retrievedReferences,
      queriesUsed,
      'Live Gemini synthesis returned no candidate conditions; falling back to the deterministic clinical reasoning engine.'
    );
  }

  const normalizeTier = (raw: unknown, fallbackTier: DiagnosticTier): DiagnosticTier => {
    if (raw === 'tier_1_common' || raw === 'tier_2_rare' || raw === 'tier_3_ultra_rare') {
      return raw;
    }
    return fallbackTier;
  };

  const sanitizedConditions: PossibleCondition[] = parsed.possibleConditions
    .map((cond, index) => {
      const validEvidence: 'Strong evidence' | 'Moderate evidence' | 'Limited evidence' =
        cond.evidenceStrength === 'Strong evidence' ||
        cond.evidenceStrength === 'Moderate evidence' ||
        cond.evidenceStrength === 'Limited evidence'
          ? cond.evidenceStrength
          : index === 0
            ? 'Moderate evidence'
            : 'Limited evidence';

      const defaultPct =
        index === 0
          ? baselineAnalysis.primaryMatchPercentage
          : Math.max(18, 56 - index * 16);
      const rawPct =
        typeof cond.matchPercentage === 'number' && !Number.isNaN(cond.matchPercentage)
          ? Math.round(cond.matchPercentage)
          : defaultPct;
      const matchPercentage = Math.min(88, Math.max(12, rawPct));
      const cleanName =
        cond.icd10 && !cond.name.includes(cond.icd10)
          ? `${cond.name} (${cond.icd10.startsWith('ICD-10') ? cond.icd10 : `ICD-10: ${cond.icd10}`})`
          : cond.name;

      const tier = normalizeTier(
        cond.tier,
        index === 0 ? baselinePrimaryTier : 'tier_1_common'
      );

      return {
        ...cond,
        name: cleanName,
        tier,
        tierLabel: getTierDisplayLabel(tier),
        framingNotice: tier !== 'tier_1_common' ? RARE_DIFFERENTIAL_FRAMING : undefined,
        triggeredByParadox: Boolean(cond.triggeredByParadox),
        matchPercentage,
        confidenceLabel: `${matchPercentage}/100 Experimental Similarity Score`,
        matchScoreDisclaimer: MATCH_SCORE_SIMILARITY_DISCLAIMER,
        evidenceStrength: validEvidence,
        referenceIds: (cond.referenceIds || []).filter((id) =>
          validRefIds.has(id)
        ),
      };
    })
    .sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

  const topCond = sanitizedConditions[0];
  const topTier: DiagnosticTier = topCond.tier || 'tier_1_common';
  const distinctTierCond = sanitizedConditions.find(
    (c) => c.name !== topCond.name && (c.tier || 'tier_1_common') !== topTier
  );

  const rawDiff = parsed.differentialSummary;
  const parsedAltTier = normalizeTier(rawDiff?.alternativeTier, baselineAltTier);
  const diffIsCrossTier = rawDiff && parsedAltTier !== topTier && Boolean(rawDiff.divergenceDecisionPoint?.trim());

  const finalDifferentialSummary: DifferentialSummary = diffIsCrossTier
    ? {
        primaryWorkingMatch: rawDiff.primaryWorkingMatch || topCond.name,
        primaryTier: topTier,
        alternativeDifferential: rawDiff.alternativeDifferential || distinctTierCond?.name || `${baselineAnalysis.secondary.name} (${baselineAnalysis.secondary.icd10})`,
        alternativeTier: parsedAltTier,
        divergenceDecisionPoint: rawDiff.divergenceDecisionPoint,
      }
    : distinctTierCond
      ? {
          primaryWorkingMatch: topCond.name,
          primaryTier: topTier,
          alternativeDifferential: distinctTierCond.name,
          alternativeTier: distinctTierCond.tier || 'tier_1_common',
          divergenceDecisionPoint:
            rawDiff?.divergenceDecisionPoint?.trim() ||
            distinctTierCond.differentialAnalysis ||
            baselineAnalysis.divergenceDecisionPoint,
        }
      : {
          primaryWorkingMatch: topCond.name,
          primaryTier: topTier,
          alternativeDifferential: `${baselineAnalysis.secondary.name} (${baselineAnalysis.secondary.icd10})`,
          alternativeTier:
            baselineAltTier !== topTier
              ? baselineAltTier
              : topTier === 'tier_1_common'
                ? 'tier_2_rare'
                : 'tier_1_common',
          divergenceDecisionPoint: baselineAnalysis.divergenceDecisionPoint,
        };

  const sanitizedFollowUp = Array.isArray(parsed.followUpQuestions)
    ? parsed.followUpQuestions
        .map((q) => String(q || '').trim())
        .filter((q) => q.length > 8)
        .slice(0, 3)
    : [];

  const finalFollowUp =
    sanitizedFollowUp.length >= 2
      ? sanitizedFollowUp
      : topTier !== 'tier_1_common' || finalDifferentialSummary.alternativeTier !== 'tier_1_common'
        ? baselineAnalysis.followUpQuestions.slice(0, 3)
        : sanitizedFollowUp;

  const sanitizedRecommendedTests = Array.isArray(parsed.recommendedTests)
    ? parsed.recommendedTests
        .map((t) => String(t || '').trim())
        .filter((t) => t.length > 4)
        .slice(0, 6)
    : [];

  const finalRecommendedTests =
    sanitizedRecommendedTests.length >= 2
      ? sanitizedRecommendedTests
      : baselineAnalysis.recommendedTests;

  const sanitizedEvidenceTable: EvidenceAnalysisRow[] = Array.isArray(parsed.evidenceAnalysisTable)
    ? parsed.evidenceAnalysisTable
        .map((row) => ({
          clinicalFinding: String(row?.clinicalFinding || '').trim(),
          evidenceStatus: (row?.evidenceStatus === 'Supports' ||
          row?.evidenceStatus === 'Contradicts' ||
          row?.evidenceStatus === 'Unknown'
            ? row.evidenceStatus
            : 'Unknown') as EvidenceAnalysisRow['evidenceStatus'],
          diagnosticRelevance: String(row?.diagnosticRelevance || '').trim(),
        }))
        .filter((row) => row.clinicalFinding.length > 0 && row.diagnosticRelevance.length > 0)
        .slice(0, 7)
    : [];

  const finalEvidenceTable =
    sanitizedEvidenceTable.length >= 2
      ? sanitizedEvidenceTable
      : buildEvidenceAnalysisTable(
          input,
          signals,
          baselineAnalysis.primary,
          baselineAnalysis.primaryAnatomicalNote,
          structuredSymptomProfile
        );

  const draftReport: MedicalResearchReport = {
    reportId: `cm-${globalThis.crypto.randomUUID().slice(0, 8)}`,
    generatedAt: new Date().toISOString(),
    overviewSummary: parsed.overviewSummary,
    structuredSymptomProfile,
    evidenceAnalysisTable: finalEvidenceTable,
    possibleConditions: sanitizedConditions,
    differentialSummary: finalDifferentialSummary,
    followUpQuestions: finalFollowUp.length > 0 ? finalFollowUp : undefined,
    recommendedTests: finalRecommendedTests,
    researchAvailabilityNotice:
      retrievedReferences.length === 0
        ? 'Live external biomedical search returned no matching citations within timeout; only verified patient-context reasoning is shown with zero fabricated citations.'
        : undefined,
    ...(emergencyCheck.isEmergency ? { urgentAlert: emergencyCheck } : {}),
    medicalUncertainty: {
      ...parsed.medicalUncertainty,
      whyPossibilityOnly:
        topTier !== 'tier_1_common' && !parsed.medicalUncertainty.whyPossibilityOnly.includes(RARE_DIFFERENTIAL_FRAMING)
          ? `${RARE_DIFFERENTIAL_FRAMING}: ${parsed.medicalUncertainty.whyPossibilityOnly}`
          : parsed.medicalUncertainty.whyPossibilityOnly,
    },
    safeSelfCare: parsed.safeSelfCare,
    recoveryInformation: parsed.recoveryInformation,
    medicalAttention: parsed.medicalAttention,
    references: retrievedReferences,
    searchQueriesUsed: [
      ...queriesUsed,
      'Track A: Open-Minded Broad Clinical Guidelines (Mayo / Merck / NHS / CDC / WHO / StatPearls)',
      'Track B: Rare, Hematology & Internal Syndromes (NIH GARD / Orphanet / NORD / ASH / NCI)',
      'ClinicalTrials.gov & Europe PMC Open Biomedical Index',
    ],
  };

  return performReportQualityControl(draftReport, input);
}
