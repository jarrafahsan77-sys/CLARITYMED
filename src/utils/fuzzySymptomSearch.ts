import { BodyRegion, SymptomItem } from '../types/health';

export interface SymptomMatch {
  symptom: SymptomItem;
  score: number;
  matchType: 'exact' | 'alias' | 'fuzzy';
  matchedTerm?: string;
}

export interface FuzzySymptomSearchResult {
  matches: SymptomMatch[];
  suggestions: string[];
  suggestionKind: 'did_you_mean' | 'autocomplete' | 'recommended';
  didFuzzyFallback: boolean;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'do',
  'feel',
  'feeling',
  'for',
  'from',
  'get',
  'getting',
  'got',
  'has',
  'have',
  'having',
  'i',
  'im',
  'in',
  'is',
  'it',
  'its',
  'like',
  'me',
  'my',
  'of',
  'on',
  'or',
  'some',
  'the',
  'this',
  'to',
  'very',
  'with',
]);

// Common everyday patient terms mapped to catalog-friendly phrases
const PATIENT_SYNONYMS: Record<string, string[]> = {
  tummy: ['stomach', 'abdomen', 'belly'],
  belly: ['abdomen', 'stomach', 'bloating'],
  gut: ['stomach', 'abdomen', 'bowel'],
  puke: ['vomiting', 'nausea'],
  puking: ['vomiting', 'nausea'],
  throwup: ['vomiting', 'nausea'],
  barf: ['vomiting', 'nausea'],
  pee: ['urination', 'urine', 'bladder'],
  peeing: ['urination', 'urine', 'bladder'],
  wee: ['urination', 'bladder'],
  poop: ['stool', 'diarrhea', 'constipation'],
  pooping: ['stool', 'diarrhea', 'constipation'],
  runs: ['diarrhea'],
  cantbreathe: ['shortness of breath', 'breathing'],
  breathless: ['shortness of breath', 'wheezing'],
  sob: ['shortness of breath'],
  headpain: ['headache', 'migraine'],
  stomachache: ['abdominal pain', 'stomach', 'cramping'],
  bellyache: ['abdominal pain', 'stomach', 'cramping'],
  eyepain: ['eye pain', 'behind eye'],
  earache: ['ear pain', 'ear'],
  sorethroat: ['sore throat', 'throat'],
  runnynose: ['runny nose', 'nasal', 'congestion'],
  stuffy: ['congestion', 'blocked nose', 'sinus'],
  dizzy: ['dizziness', 'vertigo', 'lightheaded'],
  spinning: ['vertigo', 'dizziness'],
  tired: ['fatigue', 'exhaustion'],
  weak: ['weakness', 'fatigue'],
  hot: ['fever', 'chills'],
  temp: ['fever', 'temperature'],
  temperature: ['fever'],
  sweats: ['sweating', 'night sweats'],
  bum: ['rectal', 'stool', 'hemorrhoid'],
  butt: ['rectal', 'buttock'],
  chestpain: ['chest pain', 'chest pressure'],
  heartburn: ['heartburn', 'acid reflux', 'reflux'],
  reflux: ['acid reflux', 'heartburn'],
  acid: ['acid reflux', 'heartburn'],
  pins: ['tingling', 'numbness', 'pins and needles'],
  needles: ['tingling', 'numbness', 'pins and needles'],
  itchy: ['itching', 'itch', 'rash'],
  hives: ['rash', 'hives', 'itching'],
  spots: ['rash', 'spots', 'blisters'],
  bump: ['lump', 'swelling'],
  lumps: ['lump', 'lymph node', 'swelling'],
  gland: ['lymph node', 'swelling'],
  glands: ['lymph node', 'swelling'],
  period: ['menstrual', 'pelvic', 'cramping'],
  periods: ['menstrual', 'pelvic', 'cramping'],
  cramps: ['cramping', 'spasm', 'pain'],
  throw: ['vomiting'],
  throwing: ['vomiting'],
  gas: ['bloating', 'gas'],
  wind: ['bloating', 'gas'],
  shaky: ['tremor', 'shaking'],
  shaking: ['tremor', 'chills'],
  blurry: ['blurred vision', 'vision'],
  sight: ['vision'],
  joint: ['joint pain', 'stiffness', 'arthritis'],
  joints: ['joint pain', 'stiffness'],
  backache: ['back pain', 'lower back'],
  neckache: ['neck pain', 'stiff neck'],
  toothache: ['tooth pain', 'jaw pain'],
  skin: ['rash', 'itching', 'dry skin'],
  bruises: ['bruising', 'bruise'],
  bleed: ['bleeding', 'blood'],
  blood: ['bleeding', 'blood'],
  heart: ['palpitations', 'chest pain', 'racing heart'],
  racing: ['palpitations', 'racing heart'],
  pounding: ['palpitations', 'headache'],
  coughing: ['cough', 'phlegm', 'wheezing'],
  phlegm: ['mucus', 'cough', 'sputum'],
  mucus: ['cough', 'phlegm', 'nasal'],
  faint: ['fainting', 'lightheaded', 'dizziness'],
  passedout: ['fainting', 'syncope'],
};

// Region-specific starter recommendations so users see helpful clickable terms before typing
const REGION_QUICK_TERMS: Record<BodyRegion, string[]> = {
  head: ['headache', 'migraine', 'dizziness', 'ear pain', 'sore throat', 'blurred vision'],
  torso: ['chest pain', 'cough', 'bloating', 'nausea', 'heartburn', 'back pain'],
  lower_body: ['knee pain', 'swelling', 'urination', 'pelvic', 'ankle', 'numbness'],
  whole_body: ['fatigue', 'fever', 'night sweats', 'bruising', 'lymph node', 'rash'],
};

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(raw: string, dropStopWords = true): string[] {
  const norm = normalizeText(raw);
  if (!norm) return [];
  const rawTokens = norm.split(' ').filter(Boolean);
  if (!dropStopWords) return rawTokens;
  const filtered = rawTokens.filter((t) => !STOP_WORDS.has(t));
  return filtered.length > 0 ? filtered : rawTokens;
}

// Collapse repeated characters (e.g., "feverr" -> "fever", "blooating" -> "bloating")
function collapseRepeats(word: string): string {
  return word.replace(/(.)\1+/g, '$1');
}

// Lightweight phonetic-friendly key to catch common spelling substitutions
function roughPhonetic(word: string): string {
  return collapseRepeats(word)
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'kw')
    .replace(/wh/g, 'w')
    .replace(/wr/g, 'r')
    .replace(/kn/g, 'n')
    .replace(/gn/g, 'n')
    .replace(/dg/g, 'j')
    .replace(/tch/g, 'ch')
    .replace(/tion/g, 'shn')
    .replace(/sion/g, 'shn')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/z/g, 's')
    .replace(/y/g, 'i')
    .replace(/ie/g, 'i')
    .replace(/ea/g, 'e')
    .replace(/ee/g, 'e')
    .replace(/oo/g, 'u');
}

/**
 * Optimal String Alignment / Damerau-Levenshtein distance.
 * Handles insertions, deletions, substitutions, and adjacent transpositions ("hedaech" -> "headache").
 */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  // Early exit when length gap is large
  if (Math.abs(al - bl) > 4) return Math.abs(al - bl);

  const dp: number[][] = Array.from({ length: al + 1 }, () =>
    new Array<number>(bl + 1).fill(0)
  );

  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1); // transposition
      }
      dp[i][j] = val;
    }
  }
  return dp[al][bl];
}

function maxAllowedDistance(tokenLen: number): number {
  if (tokenLen <= 2) return 0;
  if (tokenLen <= 4) return 1;
  if (tokenLen <= 8) return 2;
  return 3;
}

interface VocabularyEntry {
  term: string;
  normalized: string;
  tokens: string[];
  phonetic: string;
  regions: Set<string>;
  isAlias: boolean;
  symptomCount: number;
}

interface IndexedSymptom {
  symptom: SymptomItem;
  normLabel: string;
  normCategory: string;
  labelTokens: string[];
  aliases: Array<{ raw: string; norm: string; tokens: string[] }>;
  allTokens: string[];
  allPhonetic: string[];
}

const catalogCache = new WeakMap<
  readonly SymptomItem[],
  { indexed: IndexedSymptom[]; vocab: VocabularyEntry[] }
>();

function getCatalogIndex(catalog: readonly SymptomItem[]) {
  const cached = catalogCache.get(catalog);
  if (cached) return cached;

  const vocabMap = new Map<string, VocabularyEntry>();
  const addVocab = (
    rawTerm: string,
    symptom: SymptomItem,
    isAlias: boolean
  ) => {
    const clean = rawTerm.trim();
    const norm = normalizeText(clean);
    if (!norm || norm.length < 3 || norm.length > 32) return;
    if (STOP_WORDS.has(norm)) return;

    const existing = vocabMap.get(norm);
    if (existing) {
      for (const r of symptom.regions) existing.regions.add(r);
      existing.symptomCount += 1;
      if (isAlias) existing.isAlias = true;
      return;
    }

    vocabMap.set(norm, {
      term: clean.toLowerCase(),
      normalized: norm,
      tokens: tokenize(norm, false),
      phonetic: roughPhonetic(norm.replace(/\s+/g, '')),
      regions: new Set(symptom.regions),
      isAlias,
      symptomCount: 1,
    });
  };

  const indexed: IndexedSymptom[] = catalog.map((symptom) => {
    const normLabel = normalizeText(symptom.label);
    const normCategory = normalizeText(symptom.category);
    const labelTokens = tokenize(symptom.label);
    const aliases = (symptom.aliases || []).map((a) => ({
      raw: a,
      norm: normalizeText(a),
      tokens: tokenize(a),
    }));

    // Populate suggestion vocabulary from aliases and meaningful single words in label/category
    for (const a of aliases) {
      if (a.tokens.length <= 3) {
        addVocab(a.raw, symptom, true);
      }
      for (const t of a.tokens) {
        if (t.length >= 4) addVocab(t, symptom, true);
      }
    }
    for (const t of labelTokens) {
      if (t.length >= 4) addVocab(t, symptom, false);
    }
    for (const t of tokenize(symptom.category)) {
      if (t.length >= 4) addVocab(t, symptom, false);
    }

    const tokenSet = new Set<string>([
      ...labelTokens,
      ...tokenize(symptom.category),
      ...aliases.flatMap((a) => a.tokens),
    ]);
    const allTokens = Array.from(tokenSet);
    const allPhonetic = allTokens.map((t) => roughPhonetic(t));

    return {
      symptom,
      normLabel,
      normCategory,
      labelTokens,
      aliases,
      allTokens,
      allPhonetic,
    };
  });

  const vocab = Array.from(vocabMap.values());
  const built = { indexed, vocab };
  catalogCache.set(catalog, built);
  return built;
}

function expandSynonyms(queryNorm: string, tokens: string[]): string[] {
  const expanded = new Set<string>();
  const squashed = queryNorm.replace(/\s+/g, '');
  if (PATIENT_SYNONYMS[queryNorm]) {
    for (const s of PATIENT_SYNONYMS[queryNorm]) expanded.add(s);
  }
  if (PATIENT_SYNONYMS[squashed]) {
    for (const s of PATIENT_SYNONYMS[squashed]) expanded.add(s);
  }
  for (const t of tokens) {
    if (PATIENT_SYNONYMS[t]) {
      for (const s of PATIENT_SYNONYMS[t]) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

interface TokenMatchScore {
  score: number;
  kind: 'exact' | 'prefix' | 'fuzzy' | 'none';
  matchedWord?: string;
}

function scoreTokenAgainstWord(
  qToken: string,
  word: string,
  qPhonetic: string,
  wordPhonetic: string
): TokenMatchScore {
  if (word === qToken) {
    return { score: 1, kind: 'exact', matchedWord: word };
  }
  if (qToken.length >= 2 && word.startsWith(qToken)) {
    const ratio = qToken.length / word.length;
    return { score: 0.78 + ratio * 0.18, kind: 'prefix', matchedWord: word };
  }
  if (qToken.length >= 4 && word.includes(qToken)) {
    return { score: 0.72, kind: 'exact', matchedWord: word };
  }
  if (qToken.length >= 3 && qToken.includes(word) && word.length >= 4) {
    return { score: 0.65, kind: 'fuzzy', matchedWord: word };
  }

  // Phonetic exact / near match (e.g., "cogh"/"cough", "nausia"/"nausea", "diarhea"/"diarrhea")
  const pDist = editDistance(qPhonetic, wordPhonetic);
  const pMax = maxAllowedDistance(Math.min(qPhonetic.length, wordPhonetic.length));
  if (qPhonetic.length >= 3 && qPhonetic === wordPhonetic) {
    return { score: 0.88, kind: 'fuzzy', matchedWord: word };
  }
  if (
    qToken.length >= 4 &&
    pDist <= Math.min(1, pMax) &&
    Math.abs(qPhonetic.length - wordPhonetic.length) <= 2
  ) {
    return { score: 0.74 - pDist * 0.08, kind: 'fuzzy', matchedWord: word };
  }

  // Damerau-Levenshtein edit distance on normalized word
  const dist = editDistance(qToken, word);
  const maxD = maxAllowedDistance(qToken.length);
  if (dist <= maxD && Math.abs(qToken.length - word.length) <= maxD) {
    // Reward higher similarity and matching first letter
    const maxLen = Math.max(qToken.length, word.length);
    const similarity = 1 - dist / maxLen;
    const firstCharBonus = qToken[0] === word[0] ? 0.08 : 0;
    const score = Math.max(0.45, Math.min(0.86, similarity * 0.85 + firstCharBonus));
    return { score, kind: 'fuzzy', matchedWord: word };
  }

  // Prefix typo tolerance (e.g., "hedach" against "headaches", "bloatn" against "bloating")
  if (qToken.length >= 4 && word.length >= qToken.length) {
    const prefix = word.slice(0, Math.min(word.length, qToken.length + 1));
    const prefDist = editDistance(qToken, prefix);
    if (prefDist <= 1 && qToken[0] === word[0]) {
      return { score: 0.68, kind: 'fuzzy', matchedWord: word };
    }
  }

  return { score: 0, kind: 'none' };
}

/**
 * Generates "Did you mean?" or autocomplete term chips from real catalog vocabulary.
 */
function buildSuggestions(
  rawQuery: string,
  queryNorm: string,
  queryTokens: string[],
  region: BodyRegion,
  vocab: VocabularyEntry[],
  synonymPhrases: string[],
  hasExactMatch: boolean,
  maxSuggestions = 5
): { suggestions: string[]; kind: 'did_you_mean' | 'autocomplete' | 'recommended' } {
  if (!queryNorm) {
    const regionStarter = REGION_QUICK_TERMS[region] || REGION_QUICK_TERMS.head;
    const valid = regionStarter.filter((term) => {
      const norm = normalizeText(term);
      return vocab.some(
        (v) => v.normalized === norm || v.normalized.includes(norm)
      );
    });
    return {
      suggestions: valid.slice(0, maxSuggestions),
      kind: 'recommended',
    };
  }

  const scored: Array<{ term: string; score: number; isCorrection: boolean }> = [];
  const seen = new Set<string>();
  const qSquashed = queryNorm.replace(/\s+/g, '');
  const qPhonetic = roughPhonetic(qSquashed);
  const lastToken = queryTokens[queryTokens.length - 1] || queryNorm;
  const lastPhonetic = roughPhonetic(lastToken);

  const pushCandidate = (
    term: string,
    score: number,
    isCorrection: boolean
  ) => {
    const key = normalizeText(term);
    if (!key || seen.has(key)) return;
    // Don't recommend the exact string the user already typed completely
    if (key === queryNorm && !isCorrection) return;
    seen.add(key);
    scored.push({ term, score, isCorrection });
  };

  // Surface synonym expansions first when the user used casual wording
  for (const syn of synonymPhrases) {
    if (normalizeText(syn) !== queryNorm) {
      pushCandidate(syn, 1.15, true);
    }
  }

  for (const entry of vocab) {
    const eSquashed = entry.normalized.replace(/\s+/g, '');
    const inRegionBoost =
      entry.regions.has(region) || entry.regions.has('general') ? 0.08 : 0;
    const aliasBoost = entry.isAlias ? 0.06 : 0;
    const freqBoost = Math.min(0.08, entry.symptomCount * 0.015);

    // 1. Exact prefix autocomplete (e.g., "hea" -> "headache", "heartburn")
    if (entry.normalized.startsWith(queryNorm) && entry.normalized !== queryNorm) {
      const completeness = queryNorm.length / entry.normalized.length;
      pushCandidate(
        entry.term,
        0.9 + completeness * 0.1 + inRegionBoost + aliasBoost + freqBoost,
        false
      );
      continue;
    }

    // 2. Last-word prefix for multi-word aliases (e.g., "shortness of b" -> "shortness of breath")
    if (
      queryTokens.length === 1 &&
      entry.tokens.some((t) => t.startsWith(lastToken) && t !== lastToken)
    ) {
      pushCandidate(
        entry.term,
        0.74 + inRegionBoost + aliasBoost + freqBoost,
        false
      );
      continue;
    }

    // 3. Full-phrase fuzzy correction (e.g., "hedache" -> "headache", "shortnes of breth" -> "shortness of breath")
    const dist = editDistance(queryNorm, entry.normalized);
    const maxD = maxAllowedDistance(queryNorm.length);
    if (
      dist > 0 &&
      dist <= maxD &&
      Math.abs(queryNorm.length - entry.normalized.length) <= maxD
    ) {
      const sim = 1 - dist / Math.max(queryNorm.length, entry.normalized.length);
      const firstChar = queryNorm[0] === entry.normalized[0] ? 0.08 : 0;
      pushCandidate(
        entry.term,
        0.62 + sim * 0.35 + firstChar + inRegionBoost + aliasBoost + freqBoost,
        true
      );
      continue;
    }

    // 4. Joined/split word typos (e.g., "heart burn" vs "heartburn", "chestpain" vs "chest pain")
    const sqDist = editDistance(qSquashed, eSquashed);
    if (sqDist <= Math.min(2, maxAllowedDistance(qSquashed.length)) && qSquashed.length >= 4) {
      const sim = 1 - sqDist / Math.max(qSquashed.length, eSquashed.length);
      pushCandidate(
        entry.term,
        0.6 + sim * 0.32 + inRegionBoost + aliasBoost,
        true
      );
      continue;
    }

    // 5. Phonetic match (e.g., "nausia" -> "nausea", "diarhea" -> "diarrhea", "cogh" -> "cough")
    if (qPhonetic.length >= 3) {
      const pDist = editDistance(qPhonetic, entry.phonetic);
      if (
        pDist <= (qPhonetic.length >= 6 ? 1 : 0) &&
        Math.abs(qPhonetic.length - entry.phonetic.length) <= 2 &&
        entry.normalized !== queryNorm
      ) {
        pushCandidate(
          entry.term,
          0.7 + (pDist === 0 ? 0.14 : 0) + inRegionBoost + aliasBoost,
          true
        );
        continue;
      }
    }

    // 6. Single-token typo match inside multi-token query
    if (queryTokens.length >= 1 && entry.tokens.length === 1 && lastToken.length >= 4) {
      const tDist = editDistance(lastToken, entry.normalized);
      const tPhonDist = editDistance(lastPhonetic, entry.phonetic);
      if (tDist <= maxAllowedDistance(lastToken.length) || tPhonDist === 0) {
        const prefix =
          queryTokens.length > 1
            ? `${queryTokens.slice(0, -1).join(' ')} `
            : '';
        const candidate = `${prefix}${entry.term}`;
        const sim =
          1 - Math.min(tDist, tPhonDist) / Math.max(lastToken.length, entry.normalized.length);
        pushCandidate(
          candidate,
          0.55 + sim * 0.3 + inRegionBoost + aliasBoost,
          true
        );
      }
    }
  }

  // Filter out the exact typed query if it wasn't a correction
  const sorted = scored
    .filter((item) => item.score >= 0.56)
    .sort((a, b) => b.score - a.score);

  const suggestions: string[] = [];
  for (const item of sorted) {
    if (suggestions.length >= maxSuggestions) break;
    suggestions.push(item.term);
  }

  const hasCorrection = sorted
    .slice(0, maxSuggestions)
    .some((item) => item.isCorrection);

  return {
    suggestions,
    kind: !hasExactMatch && hasCorrection ? 'did_you_mean' : 'autocomplete',
  };
}

/**
 * Typo-tolerant symptom search & live recommendation engine for SYMPTOM_CATALOG.
 */
export function searchSymptomsFuzzy(
  catalog: readonly SymptomItem[],
  rawQuery: string,
  options: {
    region: BodyRegion;
    showAllRegions: boolean;
    subLocationId?: string;
  }
): FuzzySymptomSearchResult {
  const { region, showAllRegions, subLocationId = '' } = options;
  const queryNorm = normalizeText(rawQuery);

  // Empty search: return region-filtered symptoms in clinical priority order + starter recommendations
  if (!queryNorm) {
    const isAbdominalSubLocation = [
      'abdomen',
      'belly_stomach',
      'lower_belly',
      'pelvic_bladder',
      'sides_flanks',
      'female_reproductive_pelvic',
      'male_reproductive_groin',
    ].includes(subLocationId);

    let list = catalog.filter(
      (sym) =>
        showAllRegions ||
        sym.regions.includes(region) ||
        sym.regions.includes('general')
    );

    if (region === 'whole_body') {
      list = [...list].sort((a, b) => {
        const isBlood = (s: SymptomItem) =>
          s.regions.includes('whole_body') && !s.regions.includes('general')
            ? 0
            : 1;
        return isBlood(a) - isBlood(b);
      });
    } else if (isAbdominalSubLocation) {
      list = [...list].sort((a, b) => {
        const isAb = (s: SymptomItem) =>
          s.category.toLowerCase().includes('abdomen') ||
          s.category.toLowerCase().includes('urinary') ||
          s.id === 'nausea_mild' ||
          s.id === 'severe_rigid_abdomen_redflag'
            ? 0
            : 1;
        return isAb(a) - isAb(b);
      });
    }

    const { vocab } = getCatalogIndex(catalog);
    const { suggestions, kind } = buildSuggestions(
      '',
      '',
      [],
      region,
      vocab,
      [],
      true,
      6
    );

    return {
      matches: list.map((symptom) => ({
        symptom,
        score: 1,
        matchType: 'exact',
      })),
      suggestions,
      suggestionKind: kind,
      didFuzzyFallback: false,
    };
  }

  const { indexed, vocab } = getCatalogIndex(catalog);
  const queryTokens = tokenize(rawQuery);
  const synonymPhrases = expandSynonyms(queryNorm, queryTokens);
  const effectiveTokens = new Set<string>(queryTokens);

  const exactMatches: SymptomMatch[] = [];
  const fuzzyMatches: SymptomMatch[] = [];
  const querySquashed = queryNorm.replace(/\s+/g, '');

  for (const item of indexed) {
    const regionBonus =
      item.symptom.regions.includes(region) ||
      item.symptom.regions.includes('general')
        ? 0.08
        : 0;

    // 1. Direct full-query substring match against label, category, or alias
    if (item.normLabel.includes(queryNorm)) {
      exactMatches.push({
        symptom: item.symptom,
        score: 1.45 + regionBonus,
        matchType: 'exact',
      });
      continue;
    }

    const exactAlias = item.aliases.find((a) => a.norm.includes(queryNorm));
    if (exactAlias) {
      exactMatches.push({
        symptom: item.symptom,
        score: 1.35 + regionBonus,
        matchType: 'alias',
        matchedTerm: exactAlias.raw,
      });
      continue;
    }

    if (item.normCategory.includes(queryNorm)) {
      exactMatches.push({
        symptom: item.symptom,
        score: 1.15 + regionBonus,
        matchType: 'exact',
      });
      continue;
    }

    // 2. Squashed check (handles missing spaces like "chestpain", "sorethroat")
    if (
      querySquashed.length >= 5 &&
      (item.normLabel.replace(/\s+/g, '').includes(querySquashed) ||
        item.aliases.some((a) => a.norm.replace(/\s+/g, '').includes(querySquashed)))
    ) {
      const matchedAlias = item.aliases.find((a) =>
        a.norm.replace(/\s+/g, '').includes(querySquashed)
      );
      exactMatches.push({
        symptom: item.symptom,
        score: 1.2 + regionBonus,
        matchType: matchedAlias ? 'alias' : 'fuzzy',
        matchedTerm: matchedAlias?.raw,
      });
      continue;
    }

    // 3. Synonym phrase match (handles "tummy", "puking", "peeing", "poop", "breathless", etc.)
    const matchedSyn = synonymPhrases.find((syn) => {
      const sNorm = normalizeText(syn);
      return (
        item.normLabel.includes(sNorm) ||
        item.aliases.some((a) => a.norm.includes(sNorm))
      );
    });
    if (matchedSyn) {
      fuzzyMatches.push({
        symptom: item.symptom,
        score: 0.96 + regionBonus,
        matchType: 'alias',
        matchedTerm: matchedSyn,
      });
      continue;
    }

    // 4. Token-by-token fuzzy & phonetic match (handles typos and multi-word queries)
    let totalScore = 0;
    let matchedCount = 0;
    let hasFuzzy = false;
    let bestHint: { from: string; to: string; score: number } | undefined;

    for (const qToken of effectiveTokens) {
      const qPhonetic = roughPhonetic(qToken);
      let bestToken: TokenMatchScore = { score: 0, kind: 'none' };

      for (let i = 0; i < item.allTokens.length; i++) {
        const res = scoreTokenAgainstWord(
          qToken,
          item.allTokens[i],
          qPhonetic,
          item.allPhonetic[i]
        );
        if (res.score > bestToken.score) {
          bestToken = res;
        }
      }

      if (bestToken.score >= 0.48) {
        totalScore += bestToken.score;
        matchedCount += 1;
        if (bestToken.kind === 'fuzzy') {
          hasFuzzy = true;
          if (
            bestToken.matchedWord &&
            (!bestHint || bestToken.score > bestHint.score)
          ) {
            bestHint = {
              from: qToken,
              to: bestToken.matchedWord,
              score: bestToken.score,
            };
          }
        }
      }
    }

    const tokenCoverage =
      effectiveTokens.size > 0 ? matchedCount / effectiveTokens.size : 0;

    // Require strong coverage for short queries; allow partial match for long multi-word queries
    const minCoverage = effectiveTokens.size <= 2 ? 1 : 0.5;
    if (tokenCoverage >= minCoverage && matchedCount > 0) {
      const avgScore = totalScore / effectiveTokens.size;
      const finalScore = avgScore + tokenCoverage * 0.2 + regionBonus;
      if (finalScore >= 0.62) {
        fuzzyMatches.push({
          symptom: item.symptom,
          score: finalScore,
          matchType: hasFuzzy ? 'fuzzy' : 'exact',
          matchedTerm: bestHint ? `${bestHint.to}` : undefined,
        });
      }
    }
  }

  exactMatches.sort((a, b) => b.score - a.score);
  fuzzyMatches.sort((a, b) => b.score - a.score);

  const combined: SymptomMatch[] = [...exactMatches];
  const seenIds = new Set(exactMatches.map((m) => m.symptom.id));
  for (const fm of fuzzyMatches) {
    if (!seenIds.has(fm.symptom.id)) {
      seenIds.add(fm.symptom.id);
      combined.push(fm);
    }
  }

  const { suggestions, kind } = buildSuggestions(
    rawQuery,
    queryNorm,
    queryTokens,
    region,
    vocab,
    synonymPhrases,
    exactMatches.length > 0,
    5
  );

  return {
    matches: combined,
    suggestions,
    suggestionKind: kind,
    didFuzzyFallback: exactMatches.length === 0 && fuzzyMatches.length > 0,
  };
}
