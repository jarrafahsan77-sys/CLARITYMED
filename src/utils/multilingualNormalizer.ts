/**
 * Universal Multilingual & Code-Mixed Clinical Normalizer
 *
 * Understands symptoms, negations, triggers, and medical context written in
 * major world languages AND Romanized/code-mixed forms (Banglish, Hinglish,
 * Arabizi, Spanglish, Taglish, etc.) while preserving the patient's exact
 * original text and preventing English false-positive substring collisions.
 */

export interface MultilingualNormalizationResult {
  originalText: string;
  normalizedEnglish: string;
  needsTranslation: boolean;
  detectedLanguages: string[];
  extractedConcepts: string[];
  extractedNegations: string[];
  changed: boolean;
}

interface PhraseRule {
  phrase: string;
  english: string;
  lang: string;
  concept?: string;
  /** True when the script is non-Latin (matches without ASCII word boundaries). */
  nonLatin?: boolean;
  /** True for negation phrases so we strip/convert them before positive terms. */
  isNegation?: boolean;
  negatedConcept?: string;
}

const NON_ASCII_SCRIPT_RE =
  /[\u0980-\u09FF\u0900-\u097F\u0600-\u06FF\u0400-\u04FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0E00-\u0E7F\u00C0-\u024F\u1E00-\u1EFF]/;

// Distinctive Romanized/transliterated grammar tokens used in mixed sentences like
// "amr anxious feel hochilo", "mujhe fever hai", "me siento mal", "walang lagnat".
const CODE_MIX_HINT_RE =
  /(?<![a-zA-Z])(?:amr|amar|ami|hocche|hochilo|hoise|hoyeche|hobe|lagche|lagchilo|korche|korchilo|nai|nei|bhoi|chinta|matha|byatha|buk|jwor|bomi|kashi|shash|ghum|durbol|ghabrahat|bechaini|mujhe|mera|meri|mere|ho rahi|ho raha|hai|nahi|nehi|nhi|dard|bukhar|ulti|chakkar|saans|khansi|kamzori|seene|tengo|siento|dolor|fiebre|pecho|mareo|falta de aire|sin fiebre|dolor de|j'ai|je me sens|douleur|fièvre|fievre|sans fievre|estou|tenho|sinto|dor de|sem febre|ich habe|mir ist|schmerzen|ohne fieber|ho dolore|senza febbre|ateş|ates|yok|ağrı|agri|saya|sakit|demam|sesak|mual|muntah|pusing|tidak ada|tanpa|walang|masakit|nahihilo|nasusuka|lagnat|dibdib|tiyan|kaba|balisa|ash'ur|qalaq|khawf|suda|alam|humma|bidun|wasiwasi|hofu|kichwa|kifua|homa|tumbo|bila)(?![a-zA-Z])/i;

// Helper to build Latin & non-Latin rules cleanly
function L(
  phrase: string,
  english: string,
  lang: string,
  concept?: string
): PhraseRule {
  return { phrase, english, lang, concept, nonLatin: false };
}

function N(
  phrase: string,
  english: string,
  lang: string,
  concept?: string
): PhraseRule {
  return { phrase, english, lang, concept, nonLatin: true };
}

function NEG_L(
  phrase: string,
  english: string,
  lang: string,
  negatedConcept: string
): PhraseRule {
  return {
    phrase,
    english,
    lang,
    nonLatin: false,
    isNegation: true,
    negatedConcept,
  };
}

function NEG_N(
  phrase: string,
  english: string,
  lang: string,
  negatedConcept: string
): PhraseRule {
  return {
    phrase,
    english,
    lang,
    nonLatin: true,
    isNegation: true,
    negatedConcept,
  };
}

/**
 * NEGATION RULES (ALWAYS RUN FIRST!)
 * Prevents post-order negations like "jwor nai", "bukhar nahi", "ateş yok", "熱はない"
 * or pre-order negations like "sin fiebre", "sans fièvre", "没有发烧" from ever being
 * misread as positive symptoms.
 */
const NEGATION_RULES: PhraseRule[] = [
  // Bengali & Banglish
  NEG_L('jwor nai', 'no fever', 'Banglish', 'fever'),
  NEG_L('jwor nei', 'no fever', 'Banglish', 'fever'),
  NEG_L('jor nai', 'no fever', 'Banglish', 'fever'),
  NEG_L('jor nei', 'no fever', 'Banglish', 'fever'),
  NEG_L('kono jwor nai', 'no fever', 'Banglish', 'fever'),
  NEG_L('bomi nai', 'no vomiting', 'Banglish', 'vomiting'),
  NEG_L('bomi nei', 'no vomiting', 'Banglish', 'vomiting'),
  NEG_L('rokto nai', 'no bleeding', 'Banglish', 'blood'),
  NEG_L('rokto nei', 'no bleeding', 'Banglish', 'blood'),
  NEG_L('byatha nai', 'no pain', 'Banglish', 'pain'),
  NEG_L('byatha nei', 'no pain', 'Banglish', 'pain'),
  NEG_L('betha nai', 'no pain', 'Banglish', 'pain'),
  NEG_L('kashi nai', 'no cough', 'Banglish', 'cough'),
  NEG_L('kashi nei', 'no cough', 'Banglish', 'cough'),
  NEG_L('buk byatha nai', 'no chest pain', 'Banglish', 'chest pain'),
  NEG_L('buk betha nai', 'no chest pain', 'Banglish', 'chest pain'),
  NEG_L('shashkosto nai', 'no shortness of breath', 'Banglish', 'shortness of breath'),
  NEG_L('shash kosto nai', 'no shortness of breath', 'Banglish', 'shortness of breath'),
  L('ghum hocche na', 'cannot sleep (insomnia)', 'Banglish', 'insomnia'),
  L('ghum hoy na', 'cannot sleep (insomnia)', 'Banglish', 'insomnia'),
  L('ghum ashe na', 'cannot sleep (insomnia)', 'Banglish', 'insomnia'),
  NEG_N('জ্বর নেই', 'no fever', 'Bengali', 'fever'),
  NEG_N('জ্বর নাই', 'no fever', 'Bengali', 'fever'),
  NEG_N('বমি নেই', 'no vomiting', 'Bengali', 'vomiting'),
  NEG_N('বমি নাই', 'no vomiting', 'Bengali', 'vomiting'),
  NEG_N('রক্ত নেই', 'no bleeding', 'Bengali', 'blood'),
  NEG_N('রক্ত নাই', 'no bleeding', 'Bengali', 'blood'),
  NEG_N('ব্যথা নেই', 'no pain', 'Bengali', 'pain'),
  NEG_N('ব্যথা নাই', 'no pain', 'Bengali', 'pain'),
  NEG_N('কাশি নেই', 'no cough', 'Bengali', 'cough'),
  N('ঘুম হচ্ছে না', 'cannot sleep (insomnia)', 'Bengali', 'insomnia'),

  // Hindi / Urdu & Hinglish
  NEG_L('bukhar nahi hai', 'no fever', 'Hinglish', 'fever'),
  NEG_L('bukhar nahi', 'no fever', 'Hinglish', 'fever'),
  NEG_L('bukhar nehi', 'no fever', 'Hinglish', 'fever'),
  NEG_L('bukhar nhi', 'no fever', 'Hinglish', 'fever'),
  NEG_L('ulti nahi', 'no vomiting', 'Hinglish', 'vomiting'),
  NEG_L('khoon nahi', 'no bleeding', 'Hinglish', 'blood'),
  NEG_L('khansi nahi', 'no cough', 'Hinglish', 'cough'),
  NEG_L('dard nahi', 'no pain', 'Hinglish', 'pain'),
  L('neend nahi aa rahi', 'cannot sleep (insomnia)', 'Hinglish', 'insomnia'),
  L('neend nahi', 'cannot sleep (insomnia)', 'Hinglish', 'insomnia'),
  NEG_N('बुखार नहीं है', 'no fever', 'Hindi', 'fever'),
  NEG_N('बुखार नहीं', 'no fever', 'Hindi', 'fever'),
  NEG_N('उल्टी नहीं', 'no vomiting', 'Hindi', 'vomiting'),
  NEG_N('खून नहीं', 'no bleeding', 'Hindi', 'blood'),
  NEG_N('दर्द नहीं', 'no pain', 'Hindi', 'pain'),
  NEG_N('بخار نہیں ہے', 'no fever', 'Urdu', 'fever'),
  NEG_N('بخار نہیں', 'no fever', 'Urdu', 'fever'),
  NEG_N('الٹی نہیں', 'no vomiting', 'Urdu', 'vomiting'),

  // Spanish
  NEG_L('sin fiebre', 'no fever', 'Spanish', 'fever'),
  NEG_L('no tengo fiebre', 'no fever', 'Spanish', 'fever'),
  NEG_L('sin vomitos', 'no vomiting', 'Spanish', 'vomiting'),
  NEG_L('sin vómitos', 'no vomiting', 'Spanish', 'vomiting'),
  NEG_L('sin sangre', 'no bleeding', 'Spanish', 'blood'),
  NEG_L('sin dolor', 'no pain', 'Spanish', 'pain'),
  NEG_L('sin tos', 'no cough', 'Spanish', 'cough'),
  NEG_L('sin nauseas', 'no nausea', 'Spanish', 'nausea'),
  NEG_L('sin náuseas', 'no nausea', 'Spanish', 'nausea'),

  // Arabic & Arabizi
  NEG_L('bidun humma', 'no fever', 'Arabizi', 'fever'),
  NEG_L('bedon humma', 'no fever', 'Arabizi', 'fever'),
  NEG_L('mafi humma', 'no fever', 'Arabizi', 'fever'),
  NEG_N('بدون حمى', 'no fever', 'Arabic', 'fever'),
  NEG_N('لا توجد حمى', 'no fever', 'Arabic', 'fever'),
  NEG_N('بدون قيء', 'no vomiting', 'Arabic', 'vomiting'),
  NEG_N('بدون دم', 'no bleeding', 'Arabic', 'blood'),
  NEG_N('بدون ألم', 'no pain', 'Arabic', 'pain'),

  // French
  NEG_L('sans fièvre', 'no fever', 'French', 'fever'),
  NEG_L('sans fievre', 'no fever', 'French', 'fever'),
  NEG_L('pas de fièvre', 'no fever', 'French', 'fever'),
  NEG_L('pas de fievre', 'no fever', 'French', 'fever'),
  NEG_L('sans vomissement', 'no vomiting', 'French', 'vomiting'),
  NEG_L('sans sang', 'no bleeding', 'French', 'blood'),
  NEG_L('sans douleur', 'no pain', 'French', 'pain'),

  // Portuguese
  NEG_L('sem febre', 'no fever', 'Portuguese', 'fever'),
  NEG_L('sem vômito', 'no vomiting', 'Portuguese', 'vomiting'),
  NEG_L('sem vomito', 'no vomiting', 'Portuguese', 'vomiting'),
  NEG_L('sem sangue', 'no bleeding', 'Portuguese', 'blood'),
  NEG_L('sem dor', 'no pain', 'Portuguese', 'pain'),

  // German
  NEG_L('ohne fieber', 'no fever', 'German', 'fever'),
  NEG_L('kein fieber', 'no fever', 'German', 'fever'),
  NEG_L('ohne erbrechen', 'no vomiting', 'German', 'vomiting'),
  NEG_L('ohne blut', 'no bleeding', 'German', 'blood'),
  NEG_L('ohne schmerzen', 'no pain', 'German', 'pain'),

  // Italian
  NEG_L('senza febbre', 'no fever', 'Italian', 'fever'),
  NEG_L('senza vomito', 'no vomiting', 'Italian', 'vomiting'),
  NEG_L('senza sangue', 'no bleeding', 'Italian', 'blood'),
  NEG_L('senza dolore', 'no pain', 'Italian', 'pain'),

  // Turkish
  NEG_L('ateş yok', 'no fever', 'Turkish', 'fever'),
  NEG_L('ates yok', 'no fever', 'Turkish', 'fever'),
  NEG_L('ateşim yok', 'no fever', 'Turkish', 'fever'),
  NEG_L('kusma yok', 'no vomiting', 'Turkish', 'vomiting'),
  NEG_L('kan yok', 'no bleeding', 'Turkish', 'blood'),
  NEG_L('ağrı yok', 'no pain', 'Turkish', 'pain'),

  // Indonesian / Malay
  NEG_L('tidak ada demam', 'no fever', 'Indonesian', 'fever'),
  NEG_L('tanpa demam', 'no fever', 'Indonesian', 'fever'),
  NEG_L('tidak demam', 'no fever', 'Indonesian', 'fever'),
  NEG_L('tidak muntah', 'no vomiting', 'Indonesian', 'vomiting'),
  NEG_L('tanpa darah', 'no bleeding', 'Indonesian', 'blood'),

  // Filipino / Tagalog
  NEG_L('walang lagnat', 'no fever', 'Filipino', 'fever'),
  NEG_L('walang suka', 'no vomiting', 'Filipino', 'vomiting'),
  NEG_L('walang dugo', 'no bleeding', 'Filipino', 'blood'),
  NEG_L('walang ubo', 'no cough', 'Filipino', 'cough'),

  // Russian
  NEG_N('без температуры', 'no fever', 'Russian', 'fever'),
  NEG_N('нет температуры', 'no fever', 'Russian', 'fever'),
  NEG_N('без рвоты', 'no vomiting', 'Russian', 'vomiting'),
  NEG_N('без крови', 'no bleeding', 'Russian', 'blood'),
  NEG_N('без боли', 'no pain', 'Russian', 'pain'),

  // Chinese
  NEG_N('没有发烧', 'no fever', 'Chinese', 'fever'),
  NEG_N('没发烧', 'no fever', 'Chinese', 'fever'),
  NEG_N('无发烧', 'no fever', 'Chinese', 'fever'),
  NEG_N('沒有發燒', 'no fever', 'Chinese', 'fever'),
  NEG_N('没有呕吐', 'no vomiting', 'Chinese', 'vomiting'),
  NEG_N('没有出血', 'no bleeding', 'Chinese', 'blood'),

  // Japanese
  NEG_N('熱はない', 'no fever', 'Japanese', 'fever'),
  NEG_N('熱がない', 'no fever', 'Japanese', 'fever'),
  NEG_N('熱なし', 'no fever', 'Japanese', 'fever'),
  NEG_N('発熱なし', 'no fever', 'Japanese', 'fever'),
  NEG_N('嘔吐なし', 'no vomiting', 'Japanese', 'vomiting'),

  // Korean
  NEG_N('열 없음', 'no fever', 'Korean', 'fever'),
  NEG_N('열이 없음', 'no fever', 'Korean', 'fever'),
  NEG_N('열이 없어', 'no fever', 'Korean', 'fever'),
  NEG_N('열 없어요', 'no fever', 'Korean', 'fever'),
  NEG_N('구토 없음', 'no vomiting', 'Korean', 'vomiting'),

  // Vietnamese
  NEG_N('không sốt', 'no fever', 'Vietnamese', 'fever'),
  NEG_N('không có sốt', 'no fever', 'Vietnamese', 'fever'),
  NEG_N('không nôn', 'no vomiting', 'Vietnamese', 'vomiting'),
  NEG_N('không chảy máu', 'no bleeding', 'Vietnamese', 'blood'),

  // Thai
  NEG_N('ไม่มีไข้', 'no fever', 'Thai', 'fever'),
  NEG_N('ไม่อาเจียน', 'no vomiting', 'Thai', 'vomiting'),

  // Swahili
  NEG_L('bila homa', 'no fever', 'Swahili', 'fever'),
  NEG_L('hakuna homa', 'no fever', 'Swahili', 'fever'),
];

/**
 * POSITIVE SYMPTOM, EMOTION, TRIGGER & CONTEXT RULES
 * Ordered longest-first at runtime so compound phrases beat single words.
 */
const SYMPTOM_RULES: PhraseRule[] = [
  // ---- Bengali & Banglish ----
  L('bhoi/chinta', 'fear and anxiety / worry', 'Banglish', 'anxiety'),
  L('chinta/bhoi', 'anxiety / worry and fear', 'Banglish', 'anxiety'),
  L('bhoi ar chinta', 'fear and anxiety / worry', 'Banglish', 'anxiety'),
  L('chinta ar bhoi', 'anxiety / worry and fear', 'Banglish', 'anxiety'),
  L('shash nite kosto', 'shortness of breath', 'Banglish', 'shortness of breath'),
  L('shashkosto', 'shortness of breath', 'Banglish', 'shortness of breath'),
  L('shash kosto', 'shortness of breath', 'Banglish', 'shortness of breath'),
  L('buk dhorfor', 'heart palpitations / racing heartbeat', 'Banglish', 'palpitations'),
  L('buk dhorfhor', 'heart palpitations / racing heartbeat', 'Banglish', 'palpitations'),
  L('buk byatha', 'chest pain', 'Banglish', 'chest pain'),
  L('buk betha', 'chest pain', 'Banglish', 'chest pain'),
  L('buke chap', 'chest pressure', 'Banglish', 'chest pressure'),
  L('buk e chap', 'chest pressure', 'Banglish', 'chest pressure'),
  L('buk jala', 'heartburn / chest burning', 'Banglish', 'heartburn'),
  L('matha byatha', 'headache', 'Banglish', 'headache'),
  L('matha betha', 'headache', 'Banglish', 'headache'),
  L('matha ghurche', 'dizziness / vertigo', 'Banglish', 'dizziness'),
  L('matha ghora', 'dizziness / vertigo', 'Banglish', 'dizziness'),
  L('matha ghura', 'dizziness / vertigo', 'Banglish', 'dizziness'),
  L('pet byatha', 'abdominal / stomach pain', 'Banglish', 'abdominal pain'),
  L('pet betha', 'abdominal / stomach pain', 'Banglish', 'abdominal pain'),
  L('pete byatha', 'abdominal / stomach pain', 'Banglish', 'abdominal pain'),
  L('pet kharap', 'diarrhea / upset stomach', 'Banglish', 'diarrhea'),
  L('pet fula', 'bloating', 'Banglish', 'bloating'),
  L('bomi bomi lagche', 'nausea', 'Banglish', 'nausea'),
  L('bomi bomi', 'nausea', 'Banglish', 'nausea'),
  L('bomi', 'vomiting', 'Banglish', 'vomiting'),
  L('gola byatha', 'sore throat', 'Banglish', 'sore throat'),
  L('gola betha', 'sore throat', 'Banglish', 'sore throat'),
  L('komor byatha', 'lower back pain', 'Banglish', 'back pain'),
  L('komor betha', 'lower back pain', 'Banglish', 'back pain'),
  L('kan byatha', 'ear pain', 'Banglish', 'ear pain'),
  L('kan betha', 'ear pain', 'Banglish', 'ear pain'),
  L('chokh jala', 'burning eyes', 'Banglish', 'eye burning'),
  L('chokhe byatha', 'eye pain', 'Banglish', 'eye pain'),
  L('chokhe jhapsha', 'blurred vision', 'Banglish', 'blurred vision'),
  L('jhapsha dekha', 'blurred vision', 'Banglish', 'blurred vision'),
  L('proshrab e jala', 'burning urination', 'Banglish', 'burning urination'),
  L('prosrab e jala', 'burning urination', 'Banglish', 'burning urination'),
  L('hat pa jhinjhin', 'tingling and numbness in hands and feet', 'Banglish', 'tingling'),
  L('jhinjhin', 'tingling / pins and needles', 'Banglish', 'tingling'),
  L('pa fula', 'leg / ankle swelling', 'Banglish', 'swelling'),
  L('raat e gham', 'night sweats', 'Banglish', 'night sweats'),
  L('chulkani', 'itching / rash', 'Banglish', 'itching'),
  L('jwor', 'fever', 'Banglish', 'fever'),
  L('jor', 'fever', 'Banglish', 'fever'),
  L('kashi', 'cough', 'Banglish', 'cough'),
  L('shordi', 'runny nose / cold', 'Banglish', 'congestion'),
  L('sordi', 'runny nose / cold', 'Banglish', 'congestion'),
  L('durbol', 'weakness / fatigue', 'Banglish', 'fatigue'),
  L('durbolota', 'weakness / fatigue', 'Banglish', 'fatigue'),
  L('klanto', 'fatigue / tired', 'Banglish', 'fatigue'),
  L('oshosti', 'discomfort / uneasiness', 'Banglish', 'discomfort'),
  L('chinta', 'anxiety / worry', 'Banglish', 'anxiety'),
  L('bhoi', 'fear / anxiety', 'Banglish', 'anxiety'),
  L('bhoy', 'fear / anxiety', 'Banglish', 'anxiety'),
  L('uttejona', 'agitation / anxiety', 'Banglish', 'anxiety'),
  L('otonto', 'extreme / severe', 'Banglish'),
  L('khub', 'very / severe', 'Banglish'),
  L('onk', 'very / much', 'Banglish'),
  L('onek', 'very / much', 'Banglish'),
  L('halka', 'mild', 'Banglish'),
  L('rokto', 'blood / bleeding', 'Banglish', 'bleeding'),
  L('oshukh', 'illness / unwell', 'Banglish'),
  L('osusto', 'unwell / sick', 'Banglish'),
  // Bengali script
  N('শ্বাস নিতে কষ্ট', 'shortness of breath', 'Bengali', 'shortness of breath'),
  N('শ্বাসকষ্ট', 'shortness of breath', 'Bengali', 'shortness of breath'),
  N('বুক ধড়ফড়', 'heart palpitations', 'Bengali', 'palpitations'),
  N('বুকে চাপ', 'chest pressure', 'Bengali', 'chest pressure'),
  N('বুকে ব্যথা', 'chest pain', 'Bengali', 'chest pain'),
  N('বুক ব্যথা', 'chest pain', 'Bengali', 'chest pain'),
  N('মাথা ব্যথা', 'headache', 'Bengali', 'headache'),
  N('মাথাব্যথা', 'headache', 'Bengali', 'headache'),
  N('মাথা ঘুরছে', 'dizziness / vertigo', 'Bengali', 'dizziness'),
  N('মাথা ঘোরা', 'dizziness / vertigo', 'Bengali', 'dizziness'),
  N('পেট ব্যথা', 'abdominal pain', 'Bengali', 'abdominal pain'),
  N('পেটে ব্যথা', 'abdominal pain', 'Bengali', 'abdominal pain'),
  N('পেট খারাপ', 'diarrhea', 'Bengali', 'diarrhea'),
  N('বমি বমি', 'nausea', 'Bengali', 'nausea'),
  N('বমি', 'vomiting', 'Bengali', 'vomiting'),
  N('গলা ব্যথা', 'sore throat', 'Bengali', 'sore throat'),
  N('কোমর ব্যথা', 'lower back pain', 'Bengali', 'back pain'),
  N('কান ব্যথা', 'ear pain', 'Bengali', 'ear pain'),
  N('চুলকানি', 'itching', 'Bengali', 'itching'),
  N('রক্তপাত', 'bleeding', 'Bengali', 'bleeding'),
  N('দুর্বল', 'weakness / fatigue', 'Bengali', 'fatigue'),
  N('ক্লান্ত', 'fatigue', 'Bengali', 'fatigue'),
  N('কাশি', 'cough', 'Bengali', 'cough'),
  N('জ্বর', 'fever', 'Bengali', 'fever'),
  N('উদ্বেগ', 'anxiety', 'Bengali', 'anxiety'),
  N('চিন্তা', 'anxiety / worry', 'Bengali', 'anxiety'),
  N('ভয়', 'fear / anxiety', 'Bengali', 'anxiety'),
  N('ভয়', 'fear / anxiety', 'Bengali', 'anxiety'),
  N('অনিদ্রা', 'insomnia', 'Bengali', 'insomnia'),
  N('ব্যথা', 'pain', 'Bengali', 'pain'),

  // ---- Hindi, Urdu & Hinglish ----
  L('saans lene mein takleef', 'shortness of breath', 'Hinglish', 'shortness of breath'),
  L('saans lene mein dikkat', 'shortness of breath', 'Hinglish', 'shortness of breath'),
  L('saans phoolna', 'shortness of breath', 'Hinglish', 'shortness of breath'),
  L('dil ki dhadkan tez', 'racing heartbeat / palpitations', 'Hinglish', 'palpitations'),
  L('dil tez dhadak', 'racing heartbeat / palpitations', 'Hinglish', 'palpitations'),
  L('seene mein dard', 'chest pain', 'Hinglish', 'chest pain'),
  L('seene mein bharipan', 'chest pressure', 'Hinglish', 'chest pressure'),
  L('chhati mein dard', 'chest pain', 'Hinglish', 'chest pain'),
  L('sar dard', 'headache', 'Hinglish', 'headache'),
  L('sir dard', 'headache', 'Hinglish', 'headache'),
  L('pet mein dard', 'abdominal / stomach pain', 'Hinglish', 'abdominal pain'),
  L('pet dard', 'abdominal / stomach pain', 'Hinglish', 'abdominal pain'),
  L('pet kharab', 'diarrhea / upset stomach', 'Hinglish', 'diarrhea'),
  L('dast', 'diarrhea', 'Hinglish', 'diarrhea'),
  L('gale mein dard', 'sore throat', 'Hinglish', 'sore throat'),
  L('gala kharab', 'sore throat', 'Hinglish', 'sore throat'),
  L('kamar dard', 'lower back pain', 'Hinglish', 'back pain'),
  L('kaan dard', 'ear pain', 'Hinglish', 'ear pain'),
  L('ji machla', 'nausea', 'Hinglish', 'nausea'),
  L('ulti aa rahi', 'vomiting / nausea', 'Hinglish', 'vomiting'),
  L('ulti', 'vomiting', 'Hinglish', 'vomiting'),
  L('chakkar', 'dizziness / vertigo', 'Hinglish', 'dizziness'),
  L('ghabrahat', 'anxiety / palpitations / unease', 'Hinglish', 'anxiety'),
  L('bechaini', 'restlessness / anxiety', 'Hinglish', 'anxiety'),
  L('pareshaani', 'worry / distress', 'Hinglish', 'anxiety'),
  L('bukhar', 'fever', 'Hinglish', 'fever'),
  L('khansi', 'cough', 'Hinglish', 'cough'),
  L('zukaam', 'cold / runny nose', 'Hinglish', 'congestion'),
  L('kamzori', 'weakness / fatigue', 'Hinglish', 'fatigue'),
  L('thakan', 'fatigue', 'Hinglish', 'fatigue'),
  L('khujli', 'itching', 'Hinglish', 'itching'),
  L('sujan', 'swelling', 'Hinglish', 'swelling'),
  L('jalan', 'burning sensation', 'Hinglish', 'burning'),
  L('jhunjhuni', 'tingling / numbness', 'Hinglish', 'tingling'),
  L('khoon', 'blood / bleeding', 'Hinglish', 'bleeding'),
  L('dard', 'pain', 'Hinglish', 'pain'),
  // Devanagari (Hindi)
  N('सांस लेने में तकलीफ', 'shortness of breath', 'Hindi', 'shortness of breath'),
  N('सीने में दर्द', 'chest pain', 'Hindi', 'chest pain'),
  N('सर दर्द', 'headache', 'Hindi', 'headache'),
  N('सिर दर्द', 'headache', 'Hindi', 'headache'),
  N('पेट दर्द', 'abdominal pain', 'Hindi', 'abdominal pain'),
  N('पेट में दर्द', 'abdominal pain', 'Hindi', 'abdominal pain'),
  N('घबराहट', 'anxiety / unease', 'Hindi', 'anxiety'),
  N('बेचैनी', 'restlessness / anxiety', 'Hindi', 'anxiety'),
  N('चिंता', 'anxiety / worry', 'Hindi', 'anxiety'),
  N('डर', 'fear / anxiety', 'Hindi', 'anxiety'),
  N('चक्कर', 'dizziness', 'Hindi', 'dizziness'),
  N('उल्टी', 'vomiting', 'Hindi', 'vomiting'),
  N('मतली', 'nausea', 'Hindi', 'nausea'),
  N('बुखार', 'fever', 'Hindi', 'fever'),
  N('खांसी', 'cough', 'Hindi', 'cough'),
  N('कमजोरी', 'weakness / fatigue', 'Hindi', 'fatigue'),
  N('दर्द', 'pain', 'Hindi', 'pain'),
  // Urdu
  N('سر درد', 'headache', 'Urdu', 'headache'),
  N('سینے میں درد', 'chest pain', 'Urdu', 'chest pain'),
  N('پیٹ میں درد', 'abdominal pain', 'Urdu', 'abdominal pain'),
  N('سانس لینے میں تکلیف', 'shortness of breath', 'Urdu', 'shortness of breath'),
  N('بے چینی', 'anxiety / restlessness', 'Urdu', 'anxiety'),
  N('گھبراہٹ', 'anxiety / unease', 'Urdu', 'anxiety'),
  N('خوف', 'fear / anxiety', 'Urdu', 'anxiety'),
  N('بخار', 'fever', 'Urdu', 'fever'),
  N('چکر', 'dizziness', 'Urdu', 'dizziness'),
  N('الٹی', 'vomiting', 'Urdu', 'vomiting'),
  N('کھانسی', 'cough', 'Urdu', 'cough'),
  N('کمزوری', 'weakness / fatigue', 'Urdu', 'fatigue'),
  N('درد', 'pain', 'Urdu', 'pain'),

  // ---- Spanish & Spanglish ----
  L('falta de aire', 'shortness of breath', 'Spanish', 'shortness of breath'),
  L('dificultad para respirar', 'shortness of breath', 'Spanish', 'shortness of breath'),
  L('dolor de pecho', 'chest pain', 'Spanish', 'chest pain'),
  L('dolor en el pecho', 'chest pain', 'Spanish', 'chest pain'),
  L('dolor de cabeza', 'headache', 'Spanish', 'headache'),
  L('dolor de estómago', 'stomach pain', 'Spanish', 'abdominal pain'),
  L('dolor de estomago', 'stomach pain', 'Spanish', 'abdominal pain'),
  L('dolor de barriga', 'abdominal pain', 'Spanish', 'abdominal pain'),
  L('dolor de espalda', 'back pain', 'Spanish', 'back pain'),
  L('dolor de garganta', 'sore throat', 'Spanish', 'sore throat'),
  L('dolor de oído', 'ear pain', 'Spanish', 'ear pain'),
  L('visión borrosa', 'blurred vision', 'Spanish', 'blurred vision'),
  L('vision borrosa', 'blurred vision', 'Spanish', 'blurred vision'),
  L('palpitaciones', 'palpitations', 'Spanish', 'palpitations'),
  L('escalofríos', 'chills', 'Spanish', 'chills'),
  L('escalofrios', 'chills', 'Spanish', 'chills'),
  L('ansiedad', 'anxiety', 'Spanish', 'anxiety'),
  L('ansioso', 'anxious / anxiety', 'Spanish', 'anxiety'),
  L('ansiosa', 'anxious / anxiety', 'Spanish', 'anxiety'),
  L('miedo', 'fear / anxiety', 'Spanish', 'anxiety'),
  L('preocupado', 'worried / anxiety', 'Spanish', 'anxiety'),
  L('fiebre', 'fever', 'Spanish', 'fever'),
  L('náuseas', 'nausea', 'Spanish', 'nausea'),
  L('nauseas', 'nausea', 'Spanish', 'nausea'),
  L('vómitos', 'vomiting', 'Spanish', 'vomiting'),
  L('vomitos', 'vomiting', 'Spanish', 'vomiting'),
  L('mareos', 'dizziness', 'Spanish', 'dizziness'),
  L('mareo', 'dizziness', 'Spanish', 'dizziness'),
  L('diarrea', 'diarrhea', 'Spanish', 'diarrhea'),
  L('cansado', 'fatigue', 'Spanish', 'fatigue'),
  L('cansancio', 'fatigue', 'Spanish', 'fatigue'),
  L('debilidad', 'weakness', 'Spanish', 'weakness'),
  L('picazón', 'itching', 'Spanish', 'itching'),
  L('hormigueo', 'tingling', 'Spanish', 'tingling'),
  L('hinchazón', 'swelling', 'Spanish', 'swelling'),
  L('sangrado', 'bleeding', 'Spanish', 'bleeding'),
  L('dolor', 'pain', 'Spanish', 'pain'),
  L('tos', 'cough', 'Spanish', 'cough'),

  // ---- Arabic & Arabizi ----
  L('diq tanaffus', 'shortness of breath', 'Arabizi', 'shortness of breath'),
  L('alam fi sadr', 'chest pain', 'Arabizi', 'chest pain'),
  L('alam fi al-sadr', 'chest pain', 'Arabizi', 'chest pain'),
  L('alam batn', 'abdominal pain', 'Arabizi', 'abdominal pain'),
  L('ghathayan', 'nausea', 'Arabizi', 'nausea'),
  L('dawKha', 'dizziness', 'Arabizi', 'dizziness'),
  L('dawkha', 'dizziness', 'Arabizi', 'dizziness'),
  L('qalaq', 'anxiety', 'Arabizi', 'anxiety'),
  L('khawf', 'fear / anxiety', 'Arabizi', 'anxiety'),
  L('suda', 'headache', 'Arabizi', 'headache'),
  L('humma', 'fever', 'Arabizi', 'fever'),
  L('ishaal', 'diarrhea', 'Arabizi', 'diarrhea'),
  L('khafqan', 'palpitations', 'Arabizi', 'palpitations'),
  N('ضيق تنفس', 'shortness of breath', 'Arabic', 'shortness of breath'),
  N('ضيق في التنفس', 'shortness of breath', 'Arabic', 'shortness of breath'),
  N('ألم في الصدر', 'chest pain', 'Arabic', 'chest pain'),
  N('ألم الصدر', 'chest pain', 'Arabic', 'chest pain'),
  N('ألم في البطن', 'abdominal pain', 'Arabic', 'abdominal pain'),
  N('مغص', 'abdominal cramping', 'Arabic', 'abdominal pain'),
  N('صداع', 'headache', 'Arabic', 'headache'),
  N('قلق', 'anxiety', 'Arabic', 'anxiety'),
  N('خوف', 'fear / anxiety', 'Arabic', 'anxiety'),
  N('خفقان', 'palpitations', 'Arabic', 'palpitations'),
  N('حمى', 'fever', 'Arabic', 'fever'),
  N('سخونة', 'fever', 'Arabic', 'fever'),
  N('غثيان', 'nausea', 'Arabic', 'nausea'),
  N('قيء', 'vomiting', 'Arabic', 'vomiting'),
  N('دوخة', 'dizziness', 'Arabic', 'dizziness'),
  N('إسهال', 'diarrhea', 'Arabic', 'diarrhea'),
  N('سعال', 'cough', 'Arabic', 'cough'),
  N('كحة', 'cough', 'Arabic', 'cough'),
  N('تعب', 'fatigue', 'Arabic', 'fatigue'),
  N('ألم', 'pain', 'Arabic', 'pain'),

  // ---- French ----
  L('douleur thoracique', 'chest pain', 'French', 'chest pain'),
  L('douleur poitrine', 'chest pain', 'French', 'chest pain'),
  L('mal de tête', 'headache', 'French', 'headache'),
  L('mal de tete', 'headache', 'French', 'headache'),
  L('mal au ventre', 'abdominal pain', 'French', 'abdominal pain'),
  L('mal de gorge', 'sore throat', 'French', 'sore throat'),
  L('essoufflement', 'shortness of breath', 'French', 'shortness of breath'),
  L('anxiété', 'anxiety', 'French', 'anxiety'),
  L('anxiete', 'anxiety', 'French', 'anxiety'),
  L('anxieux', 'anxious / anxiety', 'French', 'anxiety'),
  L('anxieuse', 'anxious / anxiety', 'French', 'anxiety'),
  L('peur', 'fear / anxiety', 'French', 'anxiety'),
  L('fièvre', 'fever', 'French', 'fever'),
  L('fievre', 'fever', 'French', 'fever'),
  L('nausée', 'nausea', 'French', 'nausea'),
  L('nausee', 'nausea', 'French', 'nausea'),
  L('vomissement', 'vomiting', 'French', 'vomiting'),
  L('vertige', 'dizziness / vertigo', 'French', 'dizziness'),
  L('vertiges', 'dizziness / vertigo', 'French', 'dizziness'),
  L('diarrhée', 'diarrhea', 'French', 'diarrhea'),
  L('toux', 'cough', 'French', 'cough'),
  L('frissons', 'chills', 'French', 'chills'),
  L('engourdissement', 'numbness', 'French', 'numbness'),
  L('douleur', 'pain', 'French', 'pain'),

  // ---- Portuguese ----
  L('falta de ar', 'shortness of breath', 'Portuguese', 'shortness of breath'),
  L('dor no peito', 'chest pain', 'Portuguese', 'chest pain'),
  L('dor de cabeça', 'headache', 'Portuguese', 'headache'),
  L('dor de cabeca', 'headache', 'Portuguese', 'headache'),
  L('dor de barriga', 'abdominal pain', 'Portuguese', 'abdominal pain'),
  L('dor de garganta', 'sore throat', 'Portuguese', 'sore throat'),
  L('ansiedade', 'anxiety', 'Portuguese', 'anxiety'),
  L('ansioso', 'anxious / anxiety', 'Portuguese', 'anxiety'),
  L('ansiosa', 'anxious / anxiety', 'Portuguese', 'anxiety'),
  L('medo', 'fear / anxiety', 'Portuguese', 'anxiety'),
  L('febre', 'fever', 'Portuguese', 'fever'),
  L('enjoo', 'nausea', 'Portuguese', 'nausea'),
  L('náusea', 'nausea', 'Portuguese', 'nausea'),
  L('vômito', 'vomiting', 'Portuguese', 'vomiting'),
  L('vomito', 'vomiting', 'Portuguese', 'vomiting'),
  L('tontura', 'dizziness', 'Portuguese', 'dizziness'),
  L('diarreia', 'diarrhea', 'Portuguese', 'diarrhea'),
  L('tosse', 'cough', 'Portuguese', 'cough'),
  L('cansaço', 'fatigue', 'Portuguese', 'fatigue'),
  L('formigamento', 'tingling', 'Portuguese', 'tingling'),

  // ---- German ----
  L('brustschmerzen', 'chest pain', 'German', 'chest pain'),
  L('kopfschmerzen', 'headache', 'German', 'headache'),
  L('bauchschmerzen', 'abdominal pain', 'German', 'abdominal pain'),
  L('halsschmerzen', 'sore throat', 'German', 'sore throat'),
  L('rückenschmerzen', 'back pain', 'German', 'back pain'),
  L('atemnot', 'shortness of breath', 'German', 'shortness of breath'),
  L('herzrasen', 'racing heartbeat / palpitations', 'German', 'palpitations'),
  L('ängstlich', 'anxious / anxiety', 'German', 'anxiety'),
  L('angst', 'fear / anxiety', 'German', 'anxiety'),
  L('fieber', 'fever', 'German', 'fever'),
  L('übelkeit', 'nausea', 'German', 'nausea'),
  L('erbrechen', 'vomiting', 'German', 'vomiting'),
  L('schwindel', 'dizziness', 'German', 'dizziness'),
  L('durchfall', 'diarrhea', 'German', 'diarrhea'),
  L('husten', 'cough', 'German', 'cough'),
  L('müdigkeit', 'fatigue', 'German', 'fatigue'),
  L('schüttelfrost', 'chills', 'German', 'chills'),
  L('kribbeln', 'tingling', 'German', 'tingling'),

  // ---- Italian ----
  L('mancanza di respiro', 'shortness of breath', 'Italian', 'shortness of breath'),
  L('dolore al petto', 'chest pain', 'Italian', 'chest pain'),
  L('mal di testa', 'headache', 'Italian', 'headache'),
  L('mal di pancia', 'abdominal pain', 'Italian', 'abdominal pain'),
  L('mal di gola', 'sore throat', 'Italian', 'sore throat'),
  L('ansia', 'anxiety', 'Italian', 'anxiety'),
  L('ansioso', 'anxious / anxiety', 'Italian', 'anxiety'),
  L('paura', 'fear / anxiety', 'Italian', 'anxiety'),
  L('febbre', 'fever', 'Italian', 'fever'),
  L('vomito', 'vomiting', 'Italian', 'vomiting'),
  L('vertigini', 'dizziness', 'Italian', 'dizziness'),
  L('diarrea', 'diarrhea', 'Italian', 'diarrhea'),
  L('tosse', 'cough', 'Italian', 'cough'),
  L('formicolio', 'tingling', 'Italian', 'tingling'),

  // ---- Turkish ----
  L('nefes darlığı', 'shortness of breath', 'Turkish', 'shortness of breath'),
  L('nefes darligi', 'shortness of breath', 'Turkish', 'shortness of breath'),
  L('göğüs ağrısı', 'chest pain', 'Turkish', 'chest pain'),
  L('gogus agrisi', 'chest pain', 'Turkish', 'chest pain'),
  L('baş ağrısı', 'headache', 'Turkish', 'headache'),
  L('bas agrisi', 'headache', 'Turkish', 'headache'),
  L('karın ağrısı', 'abdominal pain', 'Turkish', 'abdominal pain'),
  L('baş dönmesi', 'dizziness', 'Turkish', 'dizziness'),
  L('endişe', 'anxiety / worry', 'Turkish', 'anxiety'),
  L('kaygı', 'anxiety', 'Turkish', 'anxiety'),
  L('korku', 'fear / anxiety', 'Turkish', 'anxiety'),
  L('çarpıntı', 'palpitations', 'Turkish', 'palpitations'),
  L('bulantı', 'nausea', 'Turkish', 'nausea'),
  L('kusma', 'vomiting', 'Turkish', 'vomiting'),
  L('ishal', 'diarrhea', 'Turkish', 'diarrhea'),
  L('öksürük', 'cough', 'Turkish', 'cough'),
  L('ateş', 'fever', 'Turkish', 'fever'),
  L('yorgunluk', 'fatigue', 'Turkish', 'fatigue'),
  L('uyuşma', 'numbness', 'Turkish', 'numbness'),

  // ---- Indonesian / Malay ----
  L('sesak napas', 'shortness of breath', 'Indonesian', 'shortness of breath'),
  L('sesak nafas', 'shortness of breath', 'Indonesian', 'shortness of breath'),
  L('nyeri dada', 'chest pain', 'Indonesian', 'chest pain'),
  L('sakit kepala', 'headache', 'Indonesian', 'headache'),
  L('sakit perut', 'abdominal pain', 'Indonesian', 'abdominal pain'),
  L('jantung berdebar', 'palpitations', 'Indonesian', 'palpitations'),
  L('cemas', 'anxiety', 'Indonesian', 'anxiety'),
  L('khawatir', 'worry / anxiety', 'Indonesian', 'anxiety'),
  L('takut', 'fear / anxiety', 'Indonesian', 'anxiety'),
  L('demam', 'fever', 'Indonesian', 'fever'),
  L('mual', 'nausea', 'Indonesian', 'nausea'),
  L('muntah', 'vomiting', 'Indonesian', 'vomiting'),
  L('pusing', 'dizziness', 'Indonesian', 'dizziness'),
  L('diare', 'diarrhea', 'Indonesian', 'diarrhea'),
  L('batuk', 'cough', 'Indonesian', 'cough'),
  L('lelah', 'fatigue', 'Indonesian', 'fatigue'),
  L('kesemutan', 'tingling', 'Indonesian', 'tingling'),

  // ---- Filipino / Tagalog / Taglish ----
  L('hirap huminga', 'shortness of breath', 'Filipino', 'shortness of breath'),
  L('sakit ng dibdib', 'chest pain', 'Filipino', 'chest pain'),
  L('sakit ng ulo', 'headache', 'Filipino', 'headache'),
  L('masakit ang ulo', 'headache', 'Filipino', 'headache'),
  L('sakit ng tiyan', 'abdominal pain', 'Filipino', 'abdominal pain'),
  L('balisa', 'anxiety / restless', 'Filipino', 'anxiety'),
  L('kaba', 'nervousness / palpitations / anxiety', 'Filipino', 'anxiety'),
  L('takot', 'fear / anxiety', 'Filipino', 'anxiety'),
  L('lagnat', 'fever', 'Filipino', 'fever'),
  L('nasusuka', 'nausea', 'Filipino', 'nausea'),
  L('nahihilo', 'dizziness', 'Filipino', 'dizziness'),
  L('pagtatae', 'diarrhea', 'Filipino', 'diarrhea'),
  L('ubo', 'cough', 'Filipino', 'cough'),
  L('pagod', 'fatigue', 'Filipino', 'fatigue'),

  // ---- Russian ----
  N('боль в груди', 'chest pain', 'Russian', 'chest pain'),
  N('головная боль', 'headache', 'Russian', 'headache'),
  N('боль в животе', 'abdominal pain', 'Russian', 'abdominal pain'),
  N('головокружение', 'dizziness', 'Russian', 'dizziness'),
  N('сердцебиение', 'palpitations', 'Russian', 'palpitations'),
  N('тревога', 'anxiety', 'Russian', 'anxiety'),
  N('страх', 'fear / anxiety', 'Russian', 'anxiety'),
  N('одышка', 'shortness of breath', 'Russian', 'shortness of breath'),
  N('температура', 'fever', 'Russian', 'fever'),
  N('тошнота', 'nausea', 'Russian', 'nausea'),
  N('рвота', 'vomiting', 'Russian', 'vomiting'),
  N('диарея', 'diarrhea', 'Russian', 'diarrhea'),
  N('кашель', 'cough', 'Russian', 'cough'),
  N('слабость', 'weakness / fatigue', 'Russian', 'fatigue'),
  N('озноб', 'chills', 'Russian', 'chills'),
  N('онемение', 'numbness', 'Russian', 'numbness'),

  // ---- Chinese (Simplified & Traditional) ----
  N('呼吸困难', 'shortness of breath', 'Chinese', 'shortness of breath'),
  N('气短', 'shortness of breath', 'Chinese', 'shortness of breath'),
  N('胸痛', 'chest pain', 'Chinese', 'chest pain'),
  N('胸闷', 'chest tightness', 'Chinese', 'chest pressure'),
  N('头痛', 'headache', 'Chinese', 'headache'),
  N('頭痛', 'headache', 'Chinese', 'headache'),
  N('腹痛', 'abdominal pain', 'Chinese', 'abdominal pain'),
  N('胃痛', 'stomach pain', 'Chinese', 'abdominal pain'),
  N('焦虑', 'anxiety', 'Chinese', 'anxiety'),
  N('焦慮', 'anxiety', 'Chinese', 'anxiety'),
  N('害怕', 'fear / anxiety', 'Chinese', 'anxiety'),
  N('紧张', 'nervousness / anxiety', 'Chinese', 'anxiety'),
  N('发烧', 'fever', 'Chinese', 'fever'),
  N('發燒', 'fever', 'Chinese', 'fever'),
  N('恶心', 'nausea', 'Chinese', 'nausea'),
  N('呕吐', 'vomiting', 'Chinese', 'vomiting'),
  N('头晕', 'dizziness', 'Chinese', 'dizziness'),
  N('腹泻', 'diarrhea', 'Chinese', 'diarrhea'),
  N('咳嗽', 'cough', 'Chinese', 'cough'),
  N('心悸', 'palpitations', 'Chinese', 'palpitations'),
  N('疲劳', 'fatigue', 'Chinese', 'fatigue'),
  N('发冷', 'chills', 'Chinese', 'chills'),
  N('麻木', 'numbness', 'Chinese', 'numbness'),

  // ---- Japanese ----
  N('息切れ', 'shortness of breath', 'Japanese', 'shortness of breath'),
  N('吐き気', 'nausea', 'Japanese', 'nausea'),
  N('めまい', 'dizziness', 'Japanese', 'dizziness'),
  N('胸痛', 'chest pain', 'Japanese', 'chest pain'),
  N('頭痛', 'headache', 'Japanese', 'headache'),
  N('腹痛', 'abdominal pain', 'Japanese', 'abdominal pain'),
  N('不安', 'anxiety', 'Japanese', 'anxiety'),
  N('怖い', 'fear / anxiety', 'Japanese', 'anxiety'),
  N('心配', 'worry / anxiety', 'Japanese', 'anxiety'),
  N('発熱', 'fever', 'Japanese', 'fever'),
  N('嘔吐', 'vomiting', 'Japanese', 'vomiting'),
  N('下痢', 'diarrhea', 'Japanese', 'diarrhea'),
  N('動悸', 'palpitations', 'Japanese', 'palpitations'),
  N('疲労', 'fatigue', 'Japanese', 'fatigue'),
  N('寒気', 'chills', 'Japanese', 'chills'),
  N('しびれ', 'numbness', 'Japanese', 'numbness'),
  N('咳', 'cough', 'Japanese', 'cough'),

  // ---- Korean ----
  N('가슴 통증', 'chest pain', 'Korean', 'chest pain'),
  N('숨이 차', 'shortness of breath', 'Korean', 'shortness of breath'),
  N('두통', 'headache', 'Korean', 'headache'),
  N('복통', 'abdominal pain', 'Korean', 'abdominal pain'),
  N('불안', 'anxiety', 'Korean', 'anxiety'),
  N('무섭', 'fear / anxiety', 'Korean', 'anxiety'),
  N('걱정', 'worry / anxiety', 'Korean', 'anxiety'),
  N('발열', 'fever', 'Korean', 'fever'),
  N('메스꺼', 'nausea', 'Korean', 'nausea'),
  N('구토', 'vomiting', 'Korean', 'vomiting'),
  N('어지', 'dizziness', 'Korean', 'dizziness'),
  N('설사', 'diarrhea', 'Korean', 'diarrhea'),
  N('기침', 'cough', 'Korean', 'cough'),
  N('두근', 'palpitations', 'Korean', 'palpitations'),
  N('피로', 'fatigue', 'Korean', 'fatigue'),
  N('오한', 'chills', 'Korean', 'chills'),
  N('저림', 'tingling / numbness', 'Korean', 'numbness'),

  // ---- Vietnamese ----
  N('khó thở', 'shortness of breath', 'Vietnamese', 'shortness of breath'),
  N('đau ngực', 'chest pain', 'Vietnamese', 'chest pain'),
  N('đau đầu', 'headache', 'Vietnamese', 'headache'),
  N('đau bụng', 'abdominal pain', 'Vietnamese', 'abdominal pain'),
  N('buồn nôn', 'nausea', 'Vietnamese', 'nausea'),
  N('chóng mặt', 'dizziness', 'Vietnamese', 'dizziness'),
  N('tiêu chảy', 'diarrhea', 'Vietnamese', 'diarrhea'),
  N('lo lắng', 'anxiety / worry', 'Vietnamese', 'anxiety'),
  N('mệt mỏi', 'fatigue', 'Vietnamese', 'fatigue'),
  N('hồi hộp', 'palpitations / nervousness', 'Vietnamese', 'palpitations'),
  N('sốt', 'fever', 'Vietnamese', 'fever'),
  N('nôn', 'vomiting', 'Vietnamese', 'vomiting'),
  N('sợ', 'fear / anxiety', 'Vietnamese', 'anxiety'),

  // ---- Thai ----
  N('หายใจลำบาก', 'shortness of breath', 'Thai', 'shortness of breath'),
  N('เจ็บหน้าอก', 'chest pain', 'Thai', 'chest pain'),
  N('ปวดหัว', 'headache', 'Thai', 'headache'),
  N('ปวดท้อง', 'abdominal pain', 'Thai', 'abdominal pain'),
  N('วิตกกังวล', 'anxiety', 'Thai', 'anxiety'),
  N('กังวล', 'anxiety / worry', 'Thai', 'anxiety'),
  N('กลัว', 'fear / anxiety', 'Thai', 'anxiety'),
  N('มีไข้', 'fever', 'Thai', 'fever'),
  N('คลื่นไส้', 'nausea', 'Thai', 'nausea'),
  N('อาเจียน', 'vomiting', 'Thai', 'vomiting'),
  N('เวียนหัว', 'dizziness', 'Thai', 'dizziness'),
  N('ท้องเสีย', 'diarrhea', 'Thai', 'diarrhea'),
  N('ใจสั่น', 'palpitations', 'Thai', 'palpitations'),
  N('อ่อนเพลีย', 'fatigue', 'Thai', 'fatigue'),
  N('ไข้', 'fever', 'Thai', 'fever'),
  N('ไอ', 'cough', 'Thai', 'cough'),

  // ---- Swahili ----
  L('shida ya kupumua', 'shortness of breath', 'Swahili', 'shortness of breath'),
  L('maumivu ya kifua', 'chest pain', 'Swahili', 'chest pain'),
  L('maumivu ya kichwa', 'headache', 'Swahili', 'headache'),
  L('maumivu ya tumbo', 'abdominal pain', 'Swahili', 'abdominal pain'),
  L('kichefuchefu', 'nausea', 'Swahili', 'nausea'),
  L('kizunguzungu', 'dizziness', 'Swahili', 'dizziness'),
  L('wasiwasi', 'anxiety / worry', 'Swahili', 'anxiety'),
  L('hofu', 'fear / anxiety', 'Swahili', 'anxiety'),
  L('kutapika', 'vomiting', 'Swahili', 'vomiting'),
  L('kuhara', 'diarrhea', 'Swahili', 'diarrhea'),
  L('kikohozi', 'cough', 'Swahili', 'cough'),
  L('uchovu', 'fatigue', 'Swahili', 'fatigue'),
  L('homa', 'fever', 'Swahili', 'fever'),
];

// Clean up light Romanized grammar wrappers so mixed phrases like
// "amr anxious feel hochilo" read naturally as "I was feeling anxious"
const GRAMMAR_MARKERS: Array<{ regex: RegExp; replacement: string; lang: string }> = [
  { regex: /(?<![a-zA-Z])(amr|amar)(?![a-zA-Z])/gi, replacement: 'I', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(feel\s+hochilo|feel\s+hoto|lagchilo)(?![a-zA-Z])/gi, replacement: 'was feeling', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(feel\s+hocche|lagche)(?![a-zA-Z])/gi, replacement: 'am feeling', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(hochilo|hoyechilo|hoisilo|korchilo)(?![a-zA-Z])/gi, replacement: 'was experiencing', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(hocche|hoyeche|hoise|korche)(?![a-zA-Z])/gi, replacement: 'am experiencing', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(ar)(?![a-zA-Z])/gi, replacement: 'and', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(kintu)(?![a-zA-Z])/gi, replacement: 'but', lang: 'Banglish' },
  { regex: /(?<![a-zA-Z])(mujhe)(?![a-zA-Z])/gi, replacement: 'I have', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(ho\s+rahi\s+hai|ho\s+raha\s+hai)(?![a-zA-Z])/gi, replacement: 'am experiencing', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(ho\s+rahi\s+thi|ho\s+raha\s+tha)(?![a-zA-Z])/gi, replacement: 'was experiencing', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(aur)(?![a-zA-Z])/gi, replacement: 'and', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(lekin)(?![a-zA-Z])/gi, replacement: 'but', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(hai)(?![a-zA-Z])/gi, replacement: '', lang: 'Hinglish' },
  { regex: /(?<![a-zA-Z])(me\s+siento)(?![a-zA-Z])/gi, replacement: 'I feel', lang: 'Spanish' },
  { regex: /(?<![a-zA-Z])(tengo)(?![a-zA-Z])/gi, replacement: 'I have', lang: 'Spanish' },
  { regex: /(?<![a-zA-Z])(pero)(?![a-zA-Z])/gi, replacement: 'but', lang: 'Spanish' },
  { regex: /(?<![a-zA-Z])(je\s+me\s+sens)(?![a-zA-Z])/gi, replacement: 'I feel', lang: 'French' },
  { regex: /(?<![a-zA-Z])(mais)(?![a-zA-Z])/gi, replacement: 'but', lang: 'French' },
  { regex: /(?<![a-zA-Z])(estou\s+com|tenho)(?![a-zA-Z])/gi, replacement: 'I have', lang: 'Portuguese' },
  { regex: /(?<![a-zA-Z])(estou)(?![a-zA-Z])/gi, replacement: 'I am', lang: 'Portuguese' },
  { regex: /(?<![a-zA-Z])(aber)(?![a-zA-Z])/gi, replacement: 'but', lang: 'German' },
];

const SORTED_NEGATION_RULES = [...NEGATION_RULES].sort(
  (a, b) => b.phrase.length - a.phrase.length
);
const SORTED_SYMPTOM_RULES = [...SYMPTOM_RULES].sort(
  (a, b) => b.phrase.length - a.phrase.length
);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildRuleRegex(rule: PhraseRule): RegExp {
  const escaped = escapeRegExp(rule.phrase);
  if (rule.nonLatin) {
    return new RegExp(escaped, 'gi');
  }
  return new RegExp(`(?<![a-zA-Z])${escaped}(?![a-zA-Z])`, 'gi');
}

const COMPILED_NEGATIONS = SORTED_NEGATION_RULES.map((rule) => ({
  rule,
  regex: buildRuleRegex(rule),
}));
const COMPILED_SYMPTOMS = SORTED_SYMPTOM_RULES.map((rule) => ({
  rule,
  regex: buildRuleRegex(rule),
}));

/**
 * Normalizes any patient-written text (native script, mixed language, or transliterated)
 * into clean clinical English signals while strictly preserving negations and original wording.
 */
export function normalizeMultilingualText(
  rawText: string
): MultilingualNormalizationResult {
  const originalText = (rawText || '').trim();
  if (!originalText) {
    return {
      originalText: '',
      normalizedEnglish: '',
      needsTranslation: false,
      detectedLanguages: [],
      extractedConcepts: [],
      extractedNegations: [],
      changed: false,
    };
  }

  const detectedLanguages = new Set<string>();
  const extractedConcepts = new Set<string>();
  const extractedNegations = new Set<string>();

  let working = originalText;

  // Use unique placeholder tokens during replacement so a negation like "no fever"
  // is never overwritten by the positive rule for "fever".
  const placeholders: Array<{ token: string; value: string }> = [];
  let tokenIdx = 0;
  const stash = (value: string) => {
    const token = `\u0000M${tokenIdx++}\u0000`;
    placeholders.push({ token, value });
    return token;
  };

  // Pass 1: Negations first (prevents "jwor nai" / "sin fiebre" from becoming positive "fever")
  for (const { rule, regex } of COMPILED_NEGATIONS) {
    regex.lastIndex = 0;
    if (regex.test(working)) {
      detectedLanguages.add(rule.lang);
      if (rule.negatedConcept) extractedNegations.add(rule.negatedConcept);
      if (rule.concept) extractedConcepts.add(rule.concept);
      regex.lastIndex = 0;
      working = working.replace(regex, () => stash(` ${rule.english} `));
    }
  }

  // Pass 2: Positive symptoms, emotions, and clinical concepts (longest-first)
  for (const { rule, regex } of COMPILED_SYMPTOMS) {
    regex.lastIndex = 0;
    if (regex.test(working)) {
      detectedLanguages.add(rule.lang);
      if (rule.concept) extractedConcepts.add(rule.concept);
      regex.lastIndex = 0;
      working = working.replace(regex, () => stash(` ${rule.english} `));
    }
  }

  // Pass 3: Grammar wrappers for mixed/transliterated code-switching
  for (const marker of GRAMMAR_MARKERS) {
    marker.regex.lastIndex = 0;
    if (marker.regex.test(working)) {
      detectedLanguages.add(marker.lang);
      marker.regex.lastIndex = 0;
      working = working.replace(marker.regex, ` ${marker.replacement} `);
    }
  }

  // Restore stashed English replacements
  for (const { token, value } of placeholders) {
    working = working.split(token).join(value);
  }

  const normalizedEnglish = working
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;!?])/g, '$1')
    .trim();

  // Check for any remaining non-English script or transliteration hint so the server
  // knows whether to invoke the fast Gemini multilingual translator as well.
  const hasNonAsciiScript = NON_ASCII_SCRIPT_RE.test(originalText);
  const hasCodeMixHints = CODE_MIX_HINT_RE.test(originalText);
  const changed = normalizedEnglish.toLowerCase() !== originalText.toLowerCase();
  const needsTranslation =
    hasNonAsciiScript || hasCodeMixHints || detectedLanguages.size > 0;

  return {
    originalText,
    normalizedEnglish,
    needsTranslation,
    detectedLanguages: Array.from(detectedLanguages),
    extractedConcepts: Array.from(extractedConcepts),
    extractedNegations: Array.from(extractedNegations),
    changed,
  };
}

/**
 * Checks whether any text fields in a clinical input appear to contain
 * non-English script or code-mixed/transliterated wording.
 */
export function detectMultilingualFields(
  fields: Record<string, string | undefined>
): {
  anyNeedsTranslation: boolean;
  detectedLanguages: string[];
  deterministic: Record<string, MultilingualNormalizationResult>;
} {
  const deterministic: Record<string, MultilingualNormalizationResult> = {};
  const langs = new Set<string>();
  let anyNeedsTranslation = false;

  for (const [key, value] of Object.entries(fields)) {
    const res = normalizeMultilingualText(value || '');
    deterministic[key] = res;
    if (res.needsTranslation) anyNeedsTranslation = true;
    for (const l of res.detectedLanguages) langs.add(l);
  }

  return {
    anyNeedsTranslation,
    detectedLanguages: Array.from(langs),
    deterministic,
  };
}
