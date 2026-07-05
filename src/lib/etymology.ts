import type { EtymologyPart } from '../types'

// Common prefixes with meanings
const PREFIXES: Record<string, { meaning: string; origin: string }> = {
  'un': { meaning: '否定 / 相反', origin: '古英语' },
  're': { meaning: '再次 / 回', origin: '拉丁语' },
  'pre': { meaning: '在...之前', origin: '拉丁语' },
  'dis': { meaning: '否定 / 分离', origin: '拉丁语' },
  'mis': { meaning: '错误 / 坏', origin: '古英语' },
  'sub': { meaning: '在下面 / 次', origin: '拉丁语' },
  'super': { meaning: '在上方 / 超', origin: '拉丁语' },
  'inter': { meaning: '在...之间', origin: '拉丁语' },
  'trans': { meaning: '跨越 / 转移', origin: '拉丁语' },
  'ex': { meaning: '向外 / 前', origin: '拉丁语' },
  'in': { meaning: '向内 / 否定', origin: '拉丁语' },
  'im': { meaning: '向内 / 否定 (in变体)', origin: '拉丁语' },
  'il': { meaning: '否定 (in变体)', origin: '拉丁语' },
  'ir': { meaning: '否定 (in变体)', origin: '拉丁语' },
  'en': { meaning: '使... / 放入', origin: '希腊/拉丁语' },
  'em': { meaning: '使... (en变体)', origin: '希腊/拉丁语' },
  'over': { meaning: '过度 / 在上', origin: '古英语' },
  'under': { meaning: '在下面 / 不足', origin: '古英语' },
  'out': { meaning: '超出 / 外', origin: '古英语' },
  'fore': { meaning: '前面 / 预先', origin: '古英语' },
  'anti': { meaning: '反对 / 反', origin: '希腊语' },
  'auto': { meaning: '自己 / 自动', origin: '希腊语' },
  'bio': { meaning: '生命', origin: '希腊语' },
  'geo': { meaning: '地球 / 土地', origin: '希腊语' },
  'tele': { meaning: '远距离', origin: '希腊语' },
  'photo': { meaning: '光', origin: '希腊语' },
  'micro': { meaning: '微小', origin: '希腊语' },
  'macro': { meaning: '宏大', origin: '希腊语' },
  'multi': { meaning: '多', origin: '拉丁语' },
  'semi': { meaning: '半', origin: '拉丁语' },
  'mini': { meaning: '小', origin: '拉丁语' },
  'tri': { meaning: '三', origin: '希腊/拉丁语' },
  'uni': { meaning: '一 / 单', origin: '拉丁语' },
  'bi': { meaning: '二 / 双', origin: '拉丁语' },
  'mono': { meaning: '单一', origin: '希腊语' },
  'pro': { meaning: '向前 / 赞成', origin: '拉丁语' },
  'con': { meaning: '共同 / 一起', origin: '拉丁语' },
  'com': { meaning: '共同 (con变体)', origin: '拉丁语' },
  'col': { meaning: '共同 (con变体)', origin: '拉丁语' },
  'cor': { meaning: '共同 (con变体)', origin: '拉丁语' },
  'ab': { meaning: '离开 / 偏离', origin: '拉丁语' },
  'ad': { meaning: '朝向 / 增加', origin: '拉丁语' },
  'ob': { meaning: '反对 / 逆向', origin: '拉丁语' },
  'de': { meaning: '向下 / 离去', origin: '拉丁语' },
  'be': { meaning: '使... / 关于', origin: '古英语' },
  'aero': { meaning: '空气 / 航空', origin: '希腊语' },
  'hydro': { meaning: '水', origin: '希腊语' },
  'thermo': { meaning: '热', origin: '希腊语' },
  'neo': { meaning: '新', origin: '希腊语' },
  'pseudo': { meaning: '假 / 伪', origin: '希腊语' },
  'syn': { meaning: '共同 / 一起', origin: '希腊语' },
  'sym': { meaning: '共同 (syn变体)', origin: '希腊语' },
}

// Common roots with meanings
const ROOTS: Record<string, { meaning: string; origin: string }> = {
  'struct': { meaning: '建造', origin: '拉丁语' },
  'ject': { meaning: '投掷', origin: '拉丁语' },
  'port': { meaning: '搬运', origin: '拉丁语' },
  'spect': { meaning: '看', origin: '拉丁语' },
  'dict': { meaning: '说', origin: '拉丁语' },
  'duct': { meaning: '引导', origin: '拉丁语' },
  'ducti': { meaning: '引导', origin: '拉丁语' },
  'duc': { meaning: '引导', origin: '拉丁语' },
  'scrib': { meaning: '写', origin: '拉丁语' },
  'script': { meaning: '写', origin: '拉丁语' },
  'graph': { meaning: '写 / 画', origin: '希腊语' },
  'logy': { meaning: '学问 / 研究', origin: '希腊语' },
  'ology': { meaning: '学问 / 研究', origin: '希腊语' },
  'phone': { meaning: '声音', origin: '希腊语' },
  'phon': { meaning: '声音', origin: '希腊语' },
  'vision': { meaning: '看 / 视觉', origin: '拉丁语' },
  'vis': { meaning: '看', origin: '拉丁语' },
  'vid': { meaning: '看', origin: '拉丁语' },
  'audi': { meaning: '听', origin: '拉丁语' },
  'audit': { meaning: '听', origin: '拉丁语' },
  'fac': { meaning: '做', origin: '拉丁语' },
  'fact': { meaning: '做', origin: '拉丁语' },
  'fect': { meaning: '做', origin: '拉丁语' },
  'fecti': { meaning: '做', origin: '拉丁语' },
  'fic': { meaning: '做', origin: '拉丁语' },
  'form': { meaning: '形状', origin: '拉丁语' },
  'formi': { meaning: '形状', origin: '拉丁语' },
  'press': { meaning: '压', origin: '拉丁语' },
  'pressi': { meaning: '压', origin: '拉丁语' },
  'rupt': { meaning: '断裂', origin: '拉丁语' },
  'tract': { meaning: '拉 / 拖', origin: '拉丁语' },
  'tracti': { meaning: '拉 / 拖', origin: '拉丁语' },
  'mit': { meaning: '发送', origin: '拉丁语' },
  'miss': { meaning: '发送', origin: '拉丁语' },
  'missi': { meaning: '发送', origin: '拉丁语' },
  'ced': { meaning: '走 / 让步', origin: '拉丁语' },
  'cess': { meaning: '走 / 让步', origin: '拉丁语' },
  'cessi': { meaning: '走 / 让步', origin: '拉丁语' },
  'pend': { meaning: '悬挂 / 衡量', origin: '拉丁语' },
  'pens': { meaning: '悬挂 / 衡量', origin: '拉丁语' },
  'sens': { meaning: '感觉', origin: '拉丁语' },
  'sensi': { meaning: '感觉', origin: '拉丁语' },
  'sent': { meaning: '感觉', origin: '拉丁语' },
  'senti': { meaning: '感觉', origin: '拉丁语' },
  'mov': { meaning: '移动', origin: '拉丁语' },
  'mobi': { meaning: '移动', origin: '拉丁语' },
  'mot': { meaning: '移动', origin: '拉丁语' },
  'moti': { meaning: '移动', origin: '拉丁语' },
  'act': { meaning: '行动', origin: '拉丁语' },
  'acti': { meaning: '行动', origin: '拉丁语' },
  'ag': { meaning: '行动 / 驱动', origin: '拉丁语' },
  'lumin': { meaning: '光', origin: '拉丁语' },
  'flu': { meaning: '流', origin: '拉丁语' },
  'flux': { meaning: '流', origin: '拉丁语' },
  'fluere': { meaning: '流', origin: '拉丁语' },
  'ven': { meaning: '来', origin: '拉丁语' },
  'vent': { meaning: '来', origin: '拉丁语' },
  'venti': { meaning: '来', origin: '拉丁语' },
  'cur': { meaning: '跑 / 关心', origin: '拉丁语' },
  'curs': { meaning: '跑', origin: '拉丁语' },
  'cursi': { meaning: '跑', origin: '拉丁语' },
  'ped': { meaning: '脚', origin: '拉丁语' },
  'pod': { meaning: '脚', origin: '希腊语' },
  'man': { meaning: '手', origin: '拉丁语' },
  'mani': { meaning: '手', origin: '拉丁语' },
  'cap': { meaning: '拿 / 抓', origin: '拉丁语' },
  'capt': { meaning: '拿 / 抓', origin: '拉丁语' },
  'cept': { meaning: '拿 / 抓', origin: '拉丁语' },
  'ceive': { meaning: '拿 / 抓', origin: '拉丁语' },
  'cepti': { meaning: '拿 / 抓', origin: '拉丁语' },
  'ten': { meaning: '握 / 保持', origin: '拉丁语' },
  'tain': { meaning: '握 / 保持', origin: '拉丁语' },
  'tent': { meaning: '握 / 保持', origin: '拉丁语' },
  'tenti': { meaning: '握 / 保持', origin: '拉丁语' },
  'mend': { meaning: '命令 / 委托', origin: '拉丁语' },
  'mens': { meaning: '命令 / 委托', origin: '拉丁语' },
  'ment': { meaning: '心智 / 思考', origin: '拉丁语' },
  'spir': { meaning: '呼吸', origin: '拉丁语' },
  'spire': { meaning: '呼吸', origin: '拉丁语' },
  'spirati': { meaning: '呼吸', origin: '拉丁语' },
  'lum': { meaning: '光', origin: '拉丁语' },
  'luc': { meaning: '光', origin: '拉丁语' },
  'lucere': { meaning: '光', origin: '拉丁语' },
  'flect': { meaning: '弯曲', origin: '拉丁语' },
  'flex': { meaning: '弯曲', origin: '拉丁语' },
  'flecti': { meaning: '弯曲', origin: '拉丁语' },
  'scribe': { meaning: '写', origin: '拉丁语' },
  'scrip': { meaning: '写', origin: '拉丁语' },
  'jud': { meaning: '法律 / 判断', origin: '拉丁语' },
  'judic': { meaning: '法律 / 判断', origin: '拉丁语' },
  'just': { meaning: '正义 / 法律', origin: '拉丁语' },
  'justi': { meaning: '正义 / 法律', origin: '拉丁语' },
  'leg': { meaning: '法律 / 读', origin: '拉丁语' },
  'legis': { meaning: '法律', origin: '拉丁语' },
  'lect': { meaning: '读 / 选择', origin: '拉丁语' },
  'lecti': { meaning: '读 / 选择', origin: '拉丁语' },
  'lege': { meaning: '读 / 选择', origin: '拉丁语' },
  'nature': { meaning: '自然 / 出生', origin: '拉丁语' },
  'nat': { meaning: '出生', origin: '拉丁语' },
  'nati': { meaning: '出生', origin: '拉丁语' },
  'viv': { meaning: '活', origin: '拉丁语' },
  'vivi': { meaning: '活', origin: '拉丁语' },
  'vit': { meaning: '生命', origin: '拉丁语' },
  'vita': { meaning: '生命', origin: '拉丁语' },
  'mort': { meaning: '死', origin: '拉丁语' },
  'morte': { meaning: '死', origin: '拉丁语' },
  'magn': { meaning: '大', origin: '拉丁语' },
  'magni': { meaning: '大', origin: '拉丁语' },
  'mini': { meaning: '小', origin: '拉丁语' },
  'nov': { meaning: '新', origin: '拉丁语' },
  'novi': { meaning: '新', origin: '拉丁语' },
  'nova': { meaning: '新', origin: '拉丁语' },
}

// Common suffixes with meanings
const SUFFIXES: Record<string, { meaning: string; origin: string }> = {
  'tion': { meaning: '动作 / 状态 (名词)', origin: '拉丁语' },
  'sion': { meaning: '动作 / 状态 (名词)', origin: '拉丁语' },
  'ation': { meaning: '动作 / 过程 (名词)', origin: '拉丁语' },
  'ition': { meaning: '动作 / 状态 (名词)', origin: '拉丁语' },
  'ity': { meaning: '性质 / 状态 (名词)', origin: '拉丁语' },
  'ety': { meaning: '性质 / 状态 (名词)', origin: '拉丁语' },
  'able': { meaning: '能...的 (形容词)', origin: '拉丁语' },
  'ible': { meaning: '能...的 (形容词)', origin: '拉丁语' },
  'ful': { meaning: '充满...的 (形容词/名词)', origin: '古英语' },
  'less': { meaning: '无...的 (形容词)', origin: '古英语' },
  'ness': { meaning: '状态 / 性质 (名词)', origin: '古英语' },
  'ment': { meaning: '行为 / 结果 (名词)', origin: '拉丁语' },
  'ly': { meaning: '以...方式 (副词)', origin: '古英语' },
  'er': { meaning: '做...的人/物 (名词)', origin: '古英语' },
  'or': { meaning: '做...的人/物 (名词)', origin: '拉丁语' },
  'ist': { meaning: '从事...的人 (名词)', origin: '希腊语' },
  'ism': { meaning: '主义 / 学说 (名词)', origin: '希腊语' },
  'ize': { meaning: '使...化 (动词)', origin: '希腊语' },
  'ise': { meaning: '使...化 (动词)', origin: '希腊语' },
  'ify': { meaning: '使... (动词)', origin: '拉丁语' },
  'ate': { meaning: '使... (动词/形容词)', origin: '拉丁语' },
  'ous': { meaning: '具有...的 (形容词)', origin: '拉丁语' },
  'eous': { meaning: '具有...的 (形容词)', origin: '拉丁语' },
  'ious': { meaning: '具有...的 (形容词)', origin: '拉丁语' },
  'al': { meaning: '属于...的 (形容词/名词)', origin: '拉丁语' },
  'ial': { meaning: '属于...的 (形容词)', origin: '拉丁语' },
  'ical': { meaning: '关于...的 (形容词)', origin: '希腊/拉丁语' },
  'ic': { meaning: '与...有关的 (形容词)', origin: '希腊/拉丁语' },
  'ive': { meaning: '有...倾向的 (形容词)', origin: '拉丁语' },
  'ative': { meaning: '有...倾向的 (形容词)', origin: '拉丁语' },
  'ing': { meaning: '正在... (动名词/形容词)', origin: '古英语' },
  'ed': { meaning: '已...的 (过去式/形容词)', origin: '古英语' },
  'en': { meaning: '使... (动词)', origin: '古英语' },
  'dom': { meaning: '领域 / 状态 (名词)', origin: '古英语' },
  'ship': { meaning: '关系 / 状态 (名词)', origin: '古英语' },
  'hood': { meaning: '时期 / 状态 (名词)', origin: '古英语' },
  'ward': { meaning: '朝...方向 (副词/形容词)', origin: '古英语' },
  'graphy': { meaning: '记录 / 描述 (名词)', origin: '希腊语' },
  'logy': { meaning: '学问 / 研究 (名词)', origin: '希腊语' },
  'ology': { meaning: '学问 / 研究 (名词)', origin: '希腊语' },
  'pathy': { meaning: '感情 / 疾病 (名词)', origin: '希腊语' },
  'phobia': { meaning: '恐惧 (名词)', origin: '希腊语' },
  'cracy': { meaning: '统治 (名词)', origin: '希腊语' },
  'archy': { meaning: '统治 / 政府 (名词)', origin: '希腊语' },
  'scope': { meaning: '观察器具 (名词)', origin: '希腊语' },
  'meter': { meaning: '测量器具 (名词)', origin: '希腊语' },
}

/**
 * Break down a word into prefix + root + suffix parts with meanings.
 */
export function analyzeEtymology(word: string): { parts: EtymologyPart[]; note: string } {
  const w = word.toLowerCase().trim()
  const parts: EtymologyPart[] = []
  let remaining = w
  let matchedPrefix = ''

  // Try to match prefix (longest first)
  const prefixKeys = Object.keys(PREFIXES).sort((a, b) => b.length - a.length)
  for (const prefix of prefixKeys) {
    if (remaining.startsWith(prefix) && remaining.length > prefix.length + 2) {
      parts.push({
        type: 'prefix',
        part: prefix,
        meaning: PREFIXES[prefix].meaning,
        origin: PREFIXES[prefix].origin,
      })
      remaining = remaining.slice(prefix.length)
      matchedPrefix = prefix
      break
    }
  }

  // Try to match suffix (longest first)
  let matchedSuffix = ''
  let stem = remaining
  const suffixKeys = Object.keys(SUFFIXES).sort((a, b) => b.length - a.length)
  for (const suffix of suffixKeys) {
    if (remaining.endsWith(suffix) && remaining.length > suffix.length + 1) {
      stem = remaining.slice(0, remaining.length - suffix.length)
      parts.push({
        type: 'suffix',
        part: suffix,
        meaning: SUFFIXES[suffix].meaning,
        origin: SUFFIXES[suffix].origin,
      })
      matchedSuffix = suffix
      break
    }
  }

  // Try to match root in the stem
  const rootKeys = Object.keys(ROOTS).sort((a, b) => b.length - a.length)
  let matchedRoot = ''
  for (const root of rootKeys) {
    const cleanRoot = root.trim()
    if (cleanRoot.length < 3) continue
    if (stem.includes(cleanRoot)) {
      const rootPart: EtymologyPart = {
        type: 'root',
        part: cleanRoot,
        meaning: ROOTS[root].meaning,
        origin: ROOTS[root].origin,
      }
      // Insert root before suffix
      const suffixIdx = parts.findIndex((p) => p.type === 'suffix')
      if (suffixIdx >= 0) {
        parts.splice(suffixIdx, 0, rootPart)
      } else {
        parts.push(rootPart)
      }
      matchedRoot = cleanRoot
      break
    }
  }

  // If no root matched, add the stem as an unrecognized root
  if (!matchedRoot && stem.length >= 2) {
    const rootPart: EtymologyPart = {
      type: 'root',
      part: stem,
      meaning: '词根（待补充）',
      origin: '—',
    }
    const suffixIdx = parts.findIndex((p) => p.type === 'suffix')
    if (suffixIdx >= 0) {
      parts.splice(suffixIdx, 0, rootPart)
    } else {
      parts.push(rootPart)
    }
  }

  // Build the explanation note
  const note = buildEtymologyNote(word, parts)

  return { parts, note }
}

function buildEtymologyNote(word: string, parts: EtymologyPart[]): string {
  if (parts.length === 0) {
    return `"${word}" 暂未识别到标准词源结构，可能是一个基础词汇。`
  }

  const segments: string[] = []
  for (const p of parts) {
    const typeLabel = p.type === 'prefix' ? '前缀' : p.type === 'root' ? '词根' : '后缀'
    segments.push(`${typeLabel} "${p.part}" = ${p.meaning}`)
  }

  const combined = parts.map((p) => p.part).join(' + ')
  return `"${word}" = ${combined}\n${segments.join('；')}。组合起来可以帮助理解单词的核心含义。`
}
