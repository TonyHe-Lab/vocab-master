/**
 * Generate a fun emoji and color seed for a word.
 * Maps common word categories to emojis for the "cartoon" flashcard back.
 */

// Category-based emoji mapping
const EMOJI_MAP: Record<string, string> = {
  // Animals
  'cat': '🐱', 'dog': '🐶', 'bird': '🐦', 'fish': '🐟', 'horse': '🐴',
  'bear': '🐻', 'lion': '🦁', 'tiger': '🐯', 'elephant': '🐘', 'monkey': '🐵',
  'rabbit': '🐰', 'deer': '🦌', 'wolf': '🐺', 'fox': '🦊', 'panda': '🐼',
  'cow': '🐮', 'pig': '🐷', 'frog': '🐸', 'snake': '🐍', 'duck': '🦆',
  'chicken': '🐔', 'sheep': '🐑', 'goat': '🐐', 'mouse': '🐭', 'rat': '🐀',
  'whale': '🐳', 'shark': '🦈', 'dolphin': '🐬', 'eagle': '🦅', 'owl': '🦉',
  'bee': '🐝', 'butterfly': '🦋', 'spider': '🕷️', 'ant': '🐜',

  // Nature
  'sun': '☀️', 'moon': '🌙', 'star': '⭐', 'cloud': '☁️', 'rain': '🌧️',
  'snow': '❄️', 'fire': '🔥', 'water': '💧', 'wind': '💨', 'storm': '⛈️',
  'mountain': '⛰️', 'volcano': '🌋', 'ocean': '🌊', 'river': '🏞️', 'lake': '🏞️',
  'forest': '🌲', 'tree': '🌳', 'flower': '🌸', 'grass': '🌱', 'leaf': '🍃',
  'rock': '🪨', 'sand': '🏖️', 'ice': '🧊', 'earth': '🌍', 'sky': '🌌',

  // Food
  'apple': '🍎', 'banana': '🍌', 'orange': '🍊', 'grape': '🍇', 'lemon': '🍋',
  'bread': '🍞', 'cake': '🍰', 'coffee': '☕', 'tea': '🍵', 'milk': '🥛',
  'cheese': '🧀', 'egg': '🥚', 'meat': '🥩', 'rice': '🍚', 'noodle': '🍜',
  'pizza': '🍕', 'burger': '🍔', 'candy': '🍬', 'chocolate': '🍫', 'cookie': '🍪',
  'wine': '🍷', 'beer': '🍺', 'juice': '🧃', 'sugar': '🧂', 'salt': '🧂',

  // Body
  'heart': '❤️', 'eye': '👁️', 'ear': '👂', 'nose': '👃', 'mouth': '👄',
  'hand': '✋', 'foot': '🦶', 'head': '🧠', 'face': '😀', 'tooth': '🦷',
  'bone': '🦴', 'blood': '🩸', 'brain': '🧠', 'hair': '💇', 'skin': '🤚',

  // Objects
  'book': '📖', 'pen': '🖊️', 'pencil': '✏️', 'phone': '📱', 'computer': '💻',
  'car': '🚗', 'bus': '🚌', 'train': '🚂', 'plane': '✈️', 'ship': '🚢',
  'bike': '🚲', 'boat': '⛵', 'house': '🏠', 'door': '🚪', 'window': '🪟',
  'chair': '🪑', 'table': '🪵', 'bed': '🛏️', 'lamp': '💡', 'clock': '🕐',
  'key': '🔑', 'lock': '🔒', 'box': '📦', 'bag': '👜', 'bottle': '🍼',
  'cup': '☕', 'glass': '🥃', 'plate': '🍽️', 'spoon': '🥄', 'fork': '🍴',
  'knife': '🔪', 'umbrella': '☂️', 'glasses': '👓', 'shoe': '👟', 'hat': '🎩',
  'shirt': '👕', 'dress': '👗', 'pants': '👖', 'sock': '🧦', 'glove': '🧤',
  'ring': '💍', 'watch': '⌚', 'camera': '📷', 'tv': '📺', 'radio': '📻',
  'money': '💰', 'card': '💳', 'letter': '✉️', 'stamp': '📮', 'map': '🗺️',
  'ball': '⚽', 'bat': '🏏', 'guitar': '🎸', 'piano': '🎹', 'drum': '🥁',

  // Places
  'school': '🏫', 'hospital': '🏥', 'bank': '🏦', 'hotel': '🏨', 'church': '⛪',
  'park': '🏞️', 'shop': '🏪', 'farm': '🚜', 'garden': '🌷', 'city': '🏙️',
  'country': '🏞️', 'beach': '🏖️', 'island': '🏝️', 'desert': '🏜️', 'zoo': '🦁',

  // Weather
  'hot': '🥵', 'cold': '🥶', 'warm': '🌡️', 'cool': '😎', 'dry': '🏜️',
  'wet': '💧', 'fog': '🌫️', 'rainbow': '🌈',

  // Time
  'day': '☀️', 'night': '🌙', 'morning': '🌅', 'evening': '🌆', 'week': '📅',
  'month': '🗓️', 'year': '📆', 'time': '⏰', 'hour': '🕐', 'minute': '⏱️',
  'second': '⏲️', 'today': '📍', 'tomorrow': '➡️', 'yesterday': '⬅️',
  'spring': '🌸', 'summer': '☀️', 'autumn': '🍂', 'winter': '⛄',

  // Emotions
  'happy': '😄', 'sad': '😢', 'angry': '😠', 'love': '❤️', 'hate': '💔',
  'fear': '😨', 'hope': '🤞', 'dream': '💭', 'laugh': '😂', 'cry': '😭',
  'smile': '😊', 'surprise': '😲', 'tired': '😴', 'excited': '🤩',

  // Actions
  'run': '🏃', 'walk': '🚶', 'jump': '🤸', 'swim': '🏊', 'fly': '🦅',
  'eat': '🍽️', 'drink': '🥤', 'sleep': '💤', 'read': '📖', 'write': '✍️',
  'sing': '🎤', 'dance': '💃', 'play': '🎮', 'work': '💼', 'study': '📚',
  'think': '🤔', 'learn': '🎓', 'teach': '👨‍🏫', 'build': '🔨', 'break': '💔',
  'open': '📂', 'close': '📁', 'start': '▶️', 'stop': '⏹️', 'move': '📦',
  'cut': '✂️', 'draw': '🎨', 'paint': '🖌️', 'cook': '👨‍🍳', 'wash': '🧼',
  'drive': '🚗', 'ride': '🚲', 'climb': '🧗', 'fall': '📉', 'rise': '📈',
  'grow': '🌱', 'die': '💀', 'live': '❤️', 'born': '👶',

  // Colors
  'red': '🔴', 'blue': '🔵', 'green': '🟢', 'yellow': '🟡', 'black': '⚫',
  'white': '⚪', 'purple': '🟣', 'pink': '🩷', 'brown': '🟤',
  'gray': '🔘', 'grey': '🔘', 'gold': '🥇', 'silver': '🥈',

  // People
  'man': '👨', 'woman': '👩', 'boy': '👦', 'girl': '👧', 'baby': '👶',
  'king': '🤴', 'queen': '👸', 'doctor': '👨‍⚕️', 'nurse': '👩‍⚕️', 'teacher': '👩‍🏫',
  'student': '👨‍🎓', 'farmer': '👨‍🌾', 'chef': '👨‍🍳', 'pilot': '👨‍✈️', 'soldier': '💂',
  'police': '👮', 'friend': '🤝', 'family': '👨‍👩‍👧‍👦', 'child': '🧒', 'parent': '👨‍👩',

  // Misc
  'light': '💡', 'dark': '🌑', 'big': '🐘', 'small': '🐜', 'fast': '⚡',
  'slow': '🐢', 'strong': '💪', 'weak': '🥀', 'old': '🧓', 'new': '✨',
  'good': '👍', 'bad': '👎', 'beautiful': '🌹', 'ugly': '🤢', 'rich': '💎',
  'poor': '🪙', 'smart': '🧠', 'crazy': '🤪', 'magic': '🪄', 'power': '⚡',
  'energy': '🔋', 'science': '🔬', 'art': '🎨', 'music': '🎵', 'sport': '⚽',
  'game': '🎮', 'movie': '🎬', 'story': '📚', 'word': '📝', 'language': '🗣️',
  'number': '🔢', 'math': '➗', 'history': '📜', 'future': '🚀', 'past': '⏪',
  'world': '🌍', 'space': '🪐', 'planet': '🪐', 'rocket': '🚀', 'robot': '🤖',
  'internet': '🌐', 'data': '💾', 'code': '💻', 'program': '⚙️',
}

const DEFAULT_EMOJIS = ['📚', '✨', '🎯', '🧩', '💡', '🔥', '⭐', '🌟', '📝', '🎓']

/**
 * Get an emoji for a word. Falls back to a hash-based default.
 */
export function getEmojiForWord(word: string): string {
  const w = word.toLowerCase().trim()
  if (EMOJI_MAP[w]) return EMOJI_MAP[w]

  // Try partial match
  for (const key of Object.keys(EMOJI_MAP)) {
    if (w.includes(key) || key.includes(w)) {
      return EMOJI_MAP[key]
    }
  }

  // Hash-based default
  let hash = 0
  for (let i = 0; i < w.length; i++) {
    hash = ((hash << 5) - hash + w.charCodeAt(i)) | 0
  }
  return DEFAULT_EMOJIS[Math.abs(hash) % DEFAULT_EMOJIS.length]
}

/**
 * Generate a color seed (0-360 hue) from a word.
 */
export function getColorSeedForWord(word: string): number {
  let hash = 0
  for (let i = 0; i < word.length; i++) {
    hash = ((hash << 5) - hash + word.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % 360
}

/**
 * SVG gradient colors based on hue seed.
 */
export function getCardColors(seed: number): { bg: string; bg2: string; accent: string; text: string } {
  const h1 = seed
  const h2 = (seed + 40) % 360
  return {
    bg: `hsl(${h1}, 70%, 88%)`,
    bg2: `hsl(${h2}, 65%, 82%)`,
    accent: `hsl(${h1}, 75%, 50%)`,
    text: `hsl(${h1}, 60%, 25%)`,
  }
}
