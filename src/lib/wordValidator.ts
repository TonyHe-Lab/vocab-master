/**
 * Word validation utilities for filtering OCR noise.
 * Combines a common English word list with heuristic rules.
 */

// A curated set of very common English words (top ~500 by frequency).
// Used to boost confidence for recognized words.
const COMMON_WORDS = new Set([
  // Articles & prepositions
  'the','a','an','and','or','but','if','of','to','in','on','at','by','for','with','from','up','down','out','off','over','under','into','onto','upon','within','without','through','across','along','around','before','after','during','between','among','beyond','behind','beside',
  // Pronouns
  'i','you','he','she','it','we','they','me','him','her','us','them','my','your','his','its','our','their','mine','yours','hers','ours','theirs','this','that','these','those','who','whom','which','what','whose','where','when','why','how','all','any','both','each','few','more','most','other','some','such','no','nor','not','only','same','so','than','too','very','can','will','just','should','now','also','been','were','was','is','am','are','do','does','did','have','has','had','having','being','been',
  // Common verbs
  'be','have','do','say','get','make','go','know','take','see','come','think','look','want','give','use','find','tell','ask','work','seem','feel','try','leave','call','put','mean','keep','let','begin','seem','help','show','hear','play','run','move','live','believe','hold','bring','happen','write','provide','sit','stand','lose','pay','meet','include','continue','set','learn','change','lead','understand','watch','follow','stop','create','speak','read','allow','add','spend','grow','open','walk','win','offer','remember','love','consider','appear','buy','wait','serve','die','send','expect','build','stay','fall','cut','reach','kill','remain','suggest','raise','pass','sell','require','report','decide','pull','break','receive','agree','hit','produce','eat','cover','catch','draw','choose',
  // Common nouns
  'time','year','people','way','day','man','thing','woman','life','child','world','school','state','family','student','group','country','problem','hand','part','place','case','week','company','system','program','question','work','government','number','night','point','home','water','room','mother','area','money','story','fact','month','lot','right','study','book','eye','job','word','business','issue','side','kind','head','house','service','friend','father','power','hour','game','line','end','member','law','car','city','community','name','president','team','minute','idea','kid','body','information','back','parent','face','others','level','office','door','health','person','art','war','history','party','result','change','morning','reason','research','girl','guy','moment','air','teacher','force','education','foot','boy','age','policy','process','music','market','sense','nation','plan','college','interest','death','experience','effect','use','class','control','care','field','development','role','effort','rate','heart','drug','show','leader','light','voice','wife','police','mind','price','report','decision','son','hope','view','relationship','town','road','arm','sound','paper','activity','century','evidence','page','picture','dollar','image','street','engine','amount','science','address','method','account','distance','tree','nature','object','scale','summer','table','minute','cell','dog','difference','chance','choice','surface','source','security','court','someone','practice','research','struggle','event','issue','damage','image','piece','floor','basis','task','success','vote','democracy','influence','citizen','violence','decade','computer','element','plant','animal','color','speed','subject','theory','evidence','society','speech','language','power','ability','condition','degree','opportunity','amount','quality','value','knowledge','technology','internet','website','phone','email','message','photo','picture','camera','radio','television','movie','film','song','art','design','style','fashion','beauty','truth','lie','secret','surprise','gift','party','holiday','vacation','trip','journey','flight','ticket','hotel','restaurant','coffee','breakfast','lunch','dinner','fruit','vegetable','chicken','rice','bread','milk','water','juice','tea','sugar','salt','butter','cheese','egg','meat','fish','dog','cat','bird','horse','cow','pig','sheep','rabbit','mouse','rat','lion','tiger','bear','elephant','monkey','snake','duck','chicken','goose','tree','flower','grass','leaf','root','seed','wood','forest','mountain','river','lake','ocean','sea','beach','island','desert','valley','hill','rock','stone','sand','snow','rain','wind','cloud','storm','sun','moon','star','sky','light','dark','fire','smoke','ash','dust','dirt','mud','metal','gold','silver','iron','steel','glass','paper','plastic','rubber','leather','cotton','silk','wool','fabric','cloth','shirt','pants','dress','skirt','coat','jacket','hat','shoe','sock','glove','ring','watch','bag','box','bottle','cup','plate','bowl','knife','fork','spoon','pot','pan','oven','stove','fridge','table','chair','bed','sofa','desk','shelf','drawer','door','window','wall','floor','ceiling','roof','garden','yard','fence','gate','path','road','bridge','tunnel','station','airport','harbor','factory','shop','store','mall','bank','hospital','church','temple','castle','palace','tower','bridge','tunnel',
  // Common adjectives
  'good','new','first','last','long','great','little','own','other','old','right','big','high','different','small','large','next','early','young','important','few','public','bad','same','able','best','real','sure','whole','far','better','free','full','low','short','easy','open','hard','special','difficult','available','likely','recent','certain','wrong','happy','beautiful','wonderful','simple','complex','clean','dirty','safe','dangerous','rich','poor','strong','weak','fast','slow','hot','cold','warm','cool','dry','wet','big','small','tall','short','wide','narrow','thick','thin','heavy','light','bright','dark','clear','cloudy','quiet','loud','soft','hard','smooth','rough','sharp','dull','sweet','sour','bitter','salty','fresh','stale','healthy','sick','alive','dead','awake','asleep','angry','calm','brave','scared','busy','lazy','funny','serious','kind','cruel','polite','rude','honest','fair','true','false','correct','incorrect','perfect','imperfect','complete','incomplete','possible','impossible','necessary','unnecessary','normal','strange','common','rare','familiar','unfamiliar','similar','different','equal','separate','single','double','triple','total','partial','full','empty','solid','liquid','gas','natural','artificial','organic','synthetic','wild','tame','domestic','foreign','local','national','international','global','universal','personal','public','private','secret','open','closed','locked','free','busy','available','unavailable','ready','unready','prepared','unprepared','finished','unfinished','complete','incomplete','successful','unsuccessful','effective','ineffective','efficient','inefficient','productive','unproductive','active','inactive','passive','positive','negative','neutral','optimistic','pessimistic','happy','sad','glad','mad','joyful','sorrowful','cheerful','gloomy','pleasant','unpleasant','comfortable','uncomfortable','convenient','inconvenient','useful','useless','helpful','unhelpful','harmful','harmless','safe','unsafe','secure','insecure','stable','unstable','steady','shaky','firm','loose','tight','solid','hollow','flat','round','square','circular','triangular','rectangular','oval','curved','straight','bent','angled','parallel','perpendicular','horizontal','vertical','diagonal','spiral','flat','bumpy','smooth','rough','even','uneven','level','tilted','balanced','unbalanced','steady','wobbly',
  // Common adverbs
  'very','really','quite','rather','pretty','fairly','somewhat','slightly','barely','scarcely','hardly','almost','nearly','about','approximately','around','exactly','precisely','just','only','merely','simply','purely','entirely','completely','totally','absolutely','utterly','fully','wholly','partly','partially','half','mostly','mainly','chiefly','largely','greatly','significantly','considerably','substantially','markedly','noticeably','obviously','clearly','evidently','apparently','seemingly','supposedly','allegedly','undoubtedly','certainly','definitely','positively','absolutely','surely','truly','genuinely','authentically','literally','figuratively','virtually','practically','essentially','basically','fundamentally','primarily','principally','generally','usually','normally','typically','commonly','ordinarily','regularly','routinely','customarily','traditionally','historically','originally','initially','formerly','previously','beforehand','earlier','later','afterwards','subsequently','eventually','ultimately','finally','lastly','recently','lately','newly','freshly','currently','presently','nowadays','today','yesterday','tomorrow','soon','shortly','presently','immediately','instantly','suddenly','abruptly','unexpectedly','surprisingly','amazingly','incredibly','remarkably','notably','significantly','importantly','interestingly','fortunately','unfortunately','luckily','happily','sadly','frankly','honestly','seriously','personally','individually','collectively','together','separately','independently','jointly','mutually','reciprocally','respectively','specifically','particularly','especially','specially','notably','namely','viz','i.e','e.g','etc','always','never','often','frequently','sometimes','occasionally','rarely','seldom','never','forever','constantly','continuously','continually','perpetually','eternally','endlessly','ceaselessly','inexhaustibly','tirelessly','indefatigably','relentlessly','unremittingly','persistently','obstinately','stubbornly','tenaciously','resolutely','determinedly','firmly','steadfastly','unwaveringly','unfalteringly','unflinchingly','unhesitatingly','unquestioningly','undoubtedly','indubitably','unquestionably','incontestably','irrefutably','undeniably','incontrovertibly','certainly','surely','positively','definitely','absolutely','emphatically','categorically','explicitly','expressly','specifically','expressly','statedly','avowedly','declaredly','professedly','purportedly','allegedly','reportedly','reputedly','supposedly','presumably','presumptively','hypothetically','theoretically','speculatively','conjecturally','suppositionally','imaginably','conceivably','possibly','potentially','probably','likely','presumably','doubtless','no','doubt','undoubtedly','questionably','dubiously','doubtfully','skeptically','suspiciously','warily','cautiously','carefully','prudently','judiciously','circumspectly','guardedly','warily','charyly','gingerly','tentatively','haltingly','hesitantly','irresolutely','waveringly','falteringly','uncertainly','unsurely','doubtfully','questioningly','inquisitively','curiously','inquiringly','interestedly','attentively','keenly','closely','narrowly','strictly','rigidly','firmly','solidly','securely','fast','tight','hard','strongly','powerfully','forcefully','vigorously','energetically','dynamically','actively','busily','industriously','diligently','assiduously','sedulously','tirelessly','indefatigably','persistently','relentlessly','ceaselessly','endlessly','continually','continuously','constantly','incessantly','unremittingly','unwaveringly','unfalteringly','unflinchingly',
])

// Common OCR noise patterns — these are almost never real words
const OCR_NOISE_PATTERNS = [
  /^[bcdfghjklmnpqrstvwxz]+$/i,        // all consonants, no vowels
  /^[aeiou]+$/i,                         // all vowels
  /^(.)\1{2,}$/,                         // single repeated char (aaa, bbb)
  /^(.{1,2})\1{2,}/,                     // repeated short pattern (ababab)
  /^[0-9]+$/,                            // pure numbers (shouldn't happen but just in case)
  /^.{1}$/,                              // single character
  /^(rn|nr|nn|rr|ll|ss|tt|mm|nn|cc|rr|bb|gg|dd|ff|pp|tt|vv|ww|xx|yy|zz)$/i, // double letters that are noise
]

// Common OCR misrecognition patterns → corrections
const OCR_FIXES: Record<string, string> = {
  '0': 'o',
  '1': 'l',
  '|': 'l',
  '!': 'l',
  '5': 's',
  '8': 'b',
  '6': 'b',
  '2': 'z',
  '@': 'a',
  '$': 's',
  '3': 'e',
  '7': 't',
  '4': 'a',
  '9': 'g',
}

// Words that are almost certainly OCR noise even if they pass other filters.
// IMPORTANT: Only include patterns that are NOT valid English words.
// Suffix fragments like 'tion', 'ness' etc. are REMOVED — they may be legitimate
// word-list entries. We rely on the heuristic noise patterns instead.
const KNOWN_NOISE = new Set([
  // Character repetitions (pure OCR artifacts)
  'aaa','bbb','ccc','ddd','eee','fff','ggg','hhh','iii','jjj','kkk','lll','mmm',
  'nnn','ooo','ppp','qqq','rrr','sss','ttt','uuu','vvv','www','xxx','yyy','zzz',
  'aaaa','bbbb','cccc','dddd','eeee','ffff','gggg','hhhh','iiii','jjjj','kkkk',
  'llll','mmmm','nnnn','oooo','pppp','qqqq','rrrr','ssss','tttt','uuuu','vvvv',
  'wwww','xxxx','yyyy','zzzz',
  // Keyboard mashing patterns
  'abc','abcd','abcde','abcdef','qwert','qwerty','asdf','asdfg','zxcv','zxcvb',
  // Common Tesseract spatial noise on white backgrounds
  'ee','oo','uu','ll','tt','ff','ss','mm','nn','pp','rr','cc','dd','gg',
])

export interface ValidationResult {
  word: string
  confidence: number  // 0-1
  isCommon: boolean
  isLikelyValid: boolean
  reason?: string
}

/**
 * Fix common OCR character misrecognition.
 */
export function fixOcrChars(word: string): string {
  let fixed = word.toLowerCase()
  for (const [bad, good] of Object.entries(OCR_FIXES)) {
    fixed = fixed.split(bad).join(good)
  }
  return fixed
}

/**
 * Check if a word matches any OCR noise pattern.
 */
function isNoise(word: string): boolean {
  // Too short or too long
  if (word.length < 2 || word.length > 20) return true

  // Known noise
  if (KNOWN_NOISE.has(word.toLowerCase())) return true

  // Noise patterns
  for (const pattern of OCR_NOISE_PATTERNS) {
    if (pattern.test(word)) return true
  }

  // Check vowel ratio — real English words have at least ~20% vowels
  const vowels = (word.match(/[aeiouy]/gi) || []).length
  const vowelRatio = vowels / word.length
  if (word.length >= 4 && vowelRatio < 0.15) return true

  // Check for too many consecutive consonants.
  // Raised to 7+ to avoid false positives on real English words
  //   like "strengths" (ngths=5), "lengths" (ngths=5), "twelfths" (lfths=5).
  // 7 consecutive consonants is virtually impossible in English.
  if (/[bcdfghjklmnpqrstvwxz]{7,}/i.test(word)) return true

  // Check for alternating letter patterns typical of OCR artifacts (e.g. "ababab").
  // Must match BOTH halves AND have at least 4 chars in each half (≥8 total)
  // to avoid killing real words like "murmur" (3-char half), "bonbon", "tartar".
  if (word.length >= 8) {
    const halfLen = Math.floor(word.length / 2)
    const half = word.slice(0, halfLen)
    const otherHalf = word.slice(halfLen)
    // Only flag if halves are identical AND each half has at least 4 chars
    // AND the word has at least 3 distinct characters (real words have variety)
    const distinctChars = new Set(word).size
    if (half === otherHalf && halfLen >= 4 && distinctChars <= 3) return true
  }

  return false
}

/**
 * Validate a single word and return a confidence score.
 */
export function validateWord(rawWord: string): ValidationResult {
  const word = rawWord.toLowerCase().trim()

  // Fix OCR chars first
  const fixed = fixOcrChars(word)

  // Basic format: must be 2+ letters, start/end with a letter,
  // may contain apostrophes or hyphens in the middle.
  // Single-letter words are excluded (too ambiguous in OCR).
  const isValidFormat =
    fixed.length >= 2 &&
    fixed.length <= 20 &&
    /^[a-z][a-z'\-]*[a-z]$|^[a-z][a-z]*$/.test(fixed)

  if (!isValidFormat) {
    return { word: fixed, confidence: 0, isCommon: false, isLikelyValid: false, reason: '格式无效' }
  }

  // Check noise
  if (isNoise(fixed)) {
    return { word: fixed, confidence: 0.1, isCommon: false, isLikelyValid: false, reason: '疑似 OCR 噪音' }
  }

  // Check common words
  const isCommon = COMMON_WORDS.has(fixed)

  // Confidence scoring — more generous baseline to avoid over-filtering.
  // Words that pass format + noise checks are PROBABLY real English words
  // (or reasonable candidates); the user can manually deselect bad ones.
  let confidence = 0.6  // Base: passed format + noise checks

  if (isCommon) {
    confidence = 0.95  // Common words are almost certainly real
  } else {
    // Heuristic bonuses for non-common words
    const vowels = (fixed.match(/[aeiouy]/gi) || []).length
    const vowelRatio = vowels / fixed.length

    // Good vowel ratio (0.2–0.6) increases confidence
    if (vowelRatio >= 0.2 && vowelRatio <= 0.6) {
      confidence += 0.15
    } else if (vowelRatio >= 0.12) {
      // Low but plausible vowel count (e.g. "myth", "sync", "rhythm")
      confidence += 0.05
    }

    // Reasonable length (3–12) increases confidence
    if (fixed.length >= 3 && fixed.length <= 12) {
      confidence += 0.1
    }

    // Has common English suffixes
    if (/(tion|sion|ment|ness|able|ible|ous|ive|ful|less|ity|ize|ise|ate|ing|ed|er|est|ly|al|ic)$/.test(fixed)) {
      confidence += 0.08
    }
    // Has common English prefixes
    if (/^(un|re|pre|dis|mis|sub|super|inter|trans|over|under|anti|auto|bio|geo|tele|photo|micro|macro|multi|semi|pro|con|com|en|em|be)/.test(fixed)) {
      confidence += 0.08
    }

    // No weird letter combinations
    if (!/[qxzj][bcdfghklmnpqrstvwxz]{2}/i.test(fixed)) {
      confidence += 0.04
    }
  }

  confidence = Math.min(confidence, 1)

  return {
    word: fixed,
    confidence,
    isCommon,
    // Lower bar for "likely valid" — 0.35 means we err on the side of showing results
    // and let the user curate via the review panel.
    isLikelyValid: confidence >= 0.35,
    reason: isCommon ? '常用词' : undefined,
  }
}

/**
 * Validate a batch of words and return sorted, filtered results.
 * Returns words with confidence >= threshold (default 0.5).
 */
export function validateAndFilterWords(
  rawWords: string[],
  threshold = 0.4
): { word: string; confidence: number; isCommon: boolean }[] {
  const results = rawWords
    .map((w) => validateWord(w))
    .filter((r) => r.isLikelyValid && r.confidence >= threshold)
    .map((r) => ({ word: r.word, confidence: r.confidence, isCommon: r.isCommon }))

  // Sort: common words first, then by confidence descending, then alphabetically
  results.sort((a, b) => {
    if (a.isCommon !== b.isCommon) return a.isCommon ? -1 : 1
    if (b.confidence !== a.confidence) return b.confidence - a.confidence
    return a.word.localeCompare(b.word)
  })

  return results
}
