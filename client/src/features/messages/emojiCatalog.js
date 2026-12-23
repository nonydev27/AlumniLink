export const RECENT_EMOJIS_STORAGE_KEY = 'alumnilink.messages.recentEmojis.v1';
export const MAX_RECENT_EMOJIS = 24;

export const EMOJI_CATEGORIES = [
  {
    id: 'recent',
    label: 'Recently used',
    icon: '🕒',
    emojis: [],
  },
  {
    id: 'smileys',
    label: 'Smileys & Emotion',
    icon: '😀',
    emojis: [
      ['🙂', 'slightly smiling face', 'smile happy'],
      ['😀', 'grinning face', 'smile happy joy'],
      ['😃', 'grinning face with big eyes', 'smile happy'],
      ['😄', 'grinning face with smiling eyes', 'smile happy laugh'],
      ['😁', 'beaming face with smiling eyes', 'grin smile'],
      ['😆', 'grinning squinting face', 'laugh haha'],
      ['😅', 'grinning face with sweat', 'relief nervous'],
      ['🤣', 'rolling on the floor laughing', 'lol haha'],
      ['😂', 'face with tears of joy', 'lol laugh cry'],
      ['😉', 'winking face', 'wink'],
      ['😊', 'smiling face with smiling eyes', 'blush warm'],
      ['😇', 'smiling face with halo', 'angel innocent'],
      ['🥰', 'smiling face with hearts', 'love adore'],
      ['😍', 'smiling face with heart-eyes', 'love crush'],
      ['🤩', 'star-struck', 'excited amazed'],
      ['😘', 'face blowing a kiss', 'kiss love'],
      ['😋', 'face savoring food', 'yum delicious'],
      ['😛', 'face with tongue', 'playful'],
      ['😜', 'winking face with tongue', 'silly'],
      ['🤪', 'zany face', 'crazy goofy'],
      ['🤨', 'face with raised eyebrow', 'skeptical'],
      ['🧐', 'face with monocle', 'curious inspect'],
      ['🤓', 'nerd face', 'glasses smart'],
      ['😎', 'smiling face with sunglasses', 'cool'],
      ['🥳', 'partying face', 'celebrate party'],
      ['😏', 'smirking face', 'smirk'],
      ['😒', 'unamused face', 'meh'],
      ['😔', 'pensive face', 'sad'],
      ['😌', 'relieved face', 'calm'],
      ['😴', 'sleeping face', 'sleep tired'],
      ['🤔', 'thinking face', 'think hmm'],
      ['🤗', 'hugging face', 'hug'],
      ['🤭', 'face with hand over mouth', 'oops giggle'],
      ['🤫', 'shushing face', 'quiet shh'],
      ['😮', 'face with open mouth', 'wow surprised'],
      ['😲', 'astonished face', 'shocked'],
      ['😳', 'flushed face', 'embarrassed'],
      ['🥺', 'pleading face', 'please puppy'],
      ['😢', 'crying face', 'sad tear'],
      ['😭', 'loudly crying face', 'sob cry'],
      ['😤', 'face with steam from nose', 'proud frustrated'],
      ['😠', 'angry face', 'mad'],
      ['🤯', 'exploding head', 'mind blown'],
      ['😬', 'grimacing face', 'awkward'],
      ['❤️', 'red heart', 'love heart'],
      ['🧡', 'orange heart', 'love heart'],
      ['💛', 'yellow heart', 'love heart'],
      ['💚', 'green heart', 'love heart'],
      ['💙', 'blue heart', 'love heart'],
      ['💜', 'purple heart', 'love heart'],
      ['🤍', 'white heart', 'love heart'],
      ['💔', 'broken heart', 'sad heart'],
      ['💯', 'hundred points', '100 perfect'],
      ['✨', 'sparkles', 'shine magic'],
      ['🔥', 'fire', 'lit hot'],
      ['💬', 'speech balloon', 'chat message'],
    ],
  },
  {
    id: 'people',
    label: 'People & Body',
    icon: '👋',
    emojis: [
      ['👋', 'waving hand', 'hello hi bye'],
      ['🤚', 'raised back of hand', 'hand'],
      ['🖐️', 'hand with fingers splayed', 'high five'],
      ['✋', 'raised hand', 'stop high five'],
      ['👌', 'ok hand', 'ok perfect'],
      ['🤌', 'pinched fingers', 'chef kiss'],
      ['✌️', 'victory hand', 'peace'],
      ['🤞', 'crossed fingers', 'luck hope'],
      ['🤟', 'love-you gesture', 'love'],
      ['🤘', 'sign of the horns', 'rock'],
      ['🤙', 'call me hand', 'call shaka'],
      ['👈', 'backhand index pointing left', 'left'],
      ['👉', 'backhand index pointing right', 'right'],
      ['👆', 'backhand index pointing up', 'up'],
      ['👇', 'backhand index pointing down', 'down'],
      ['👍', 'thumbs up', 'like approve yes'],
      ['👎', 'thumbs down', 'dislike no'],
      ['✊', 'raised fist', 'power'],
      ['👊', 'oncoming fist', 'fist bump'],
      ['👏', 'clapping hands', 'applause bravo'],
      ['🙌', 'raising hands', 'celebrate hooray'],
      ['🫶', 'heart hands', 'love thanks'],
      ['🤝', 'handshake', 'deal networking agree'],
      ['🙏', 'folded hands', 'thanks please pray'],
      ['💪', 'flexed biceps', 'strong gym'],
      ['✍️', 'writing hand', 'write note'],
      ['🙋', 'person raising hand', 'question volunteer'],
      ['🙋‍♀️', 'woman raising hand', 'question volunteer'],
      ['🙋‍♂️', 'man raising hand', 'question volunteer'],
      ['🧑‍💻', 'technologist', 'developer coding laptop'],
      ['🧑‍🎓', 'student', 'graduate university'],
      ['🧑‍🏫', 'teacher', 'mentor professor'],
    ],
  },
  {
    id: 'animals',
    label: 'Animals & Nature',
    icon: '🐻',
    emojis: [
      ['🐶', 'dog face', 'puppy pet'],
      ['🐱', 'cat face', 'kitty pet'],
      ['🐭', 'mouse face', 'animal'],
      ['🐹', 'hamster', 'pet'],
      ['🐰', 'rabbit face', 'bunny'],
      ['🦊', 'fox', 'animal'],
      ['🐻', 'bear', 'animal'],
      ['🐼', 'panda', 'animal'],
      ['🐨', 'koala', 'animal'],
      ['🐯', 'tiger face', 'animal'],
      ['🦁', 'lion', 'animal'],
      ['🐮', 'cow face', 'animal'],
      ['🐸', 'frog', 'animal'],
      ['🐵', 'monkey face', 'animal'],
      ['🐥', 'front-facing baby chick', 'bird'],
      ['🦉', 'owl', 'wisdom bird'],
      ['🦋', 'butterfly', 'nature'],
      ['🐝', 'honeybee', 'bee nature'],
      ['🐢', 'turtle', 'slow'],
      ['🐬', 'dolphin', 'ocean'],
      ['🌸', 'cherry blossom', 'flower spring'],
      ['🌻', 'sunflower', 'flower'],
      ['🌹', 'rose', 'flower'],
      ['🌱', 'seedling', 'growth plant'],
      ['🌲', 'evergreen tree', 'nature'],
      ['🌞', 'sun with face', 'morning sunshine'],
      ['☀️', 'sun', 'weather bright'],
      ['🌙', 'crescent moon', 'night'],
      ['⭐', 'star', 'favorite'],
      ['🌟', 'glowing star', 'shine'],
      ['🌈', 'rainbow', 'pride color'],
      ['⚡', 'high voltage', 'energy fast'],
    ],
  },
  {
    id: 'food',
    label: 'Food & Drink',
    icon: '🍔',
    emojis: [
      ['☕', 'hot beverage', 'coffee tea morning'],
      ['🍵', 'teacup without handle', 'tea matcha'],
      ['🧋', 'bubble tea', 'boba'],
      ['🥤', 'cup with straw', 'drink soda'],
      ['🍺', 'beer mug', 'cheers'],
      ['🥂', 'clinking glasses', 'toast celebrate'],
      ['🍎', 'red apple', 'fruit'],
      ['🍊', 'tangerine', 'orange fruit'],
      ['🍋', 'lemon', 'fruit'],
      ['🍌', 'banana', 'fruit'],
      ['🍉', 'watermelon', 'fruit'],
      ['🍓', 'strawberry', 'fruit'],
      ['🥑', 'avocado', 'food'],
      ['🥐', 'croissant', 'breakfast bakery'],
      ['🥯', 'bagel', 'breakfast'],
      ['🍕', 'pizza', 'lunch dinner'],
      ['🍔', 'hamburger', 'burger lunch'],
      ['🍟', 'french fries', 'snack'],
      ['🌮', 'taco', 'food'],
      ['🍜', 'steaming bowl', 'noodles ramen'],
      ['🍣', 'sushi', 'food'],
      ['🥗', 'green salad', 'healthy'],
      ['🍪', 'cookie', 'dessert sweet'],
      ['🎂', 'birthday cake', 'celebrate birthday'],
      ['🍰', 'shortcake', 'dessert cake'],
      ['🍩', 'doughnut', 'sweet'],
      ['🍫', 'chocolate bar', 'sweet'],
      ['🍿', 'popcorn', 'movie snack'],
    ],
  },
  {
    id: 'activities',
    label: 'Activities',
    icon: '⚽',
    emojis: [
      ['⚽', 'soccer ball', 'sport football'],
      ['🏀', 'basketball', 'sport'],
      ['🏈', 'american football', 'sport'],
      ['⚾', 'baseball', 'sport'],
      ['🎾', 'tennis', 'sport'],
      ['🏐', 'volleyball', 'sport'],
      ['🏓', 'ping pong', 'sport'],
      ['🏸', 'badminton', 'sport'],
      ['🏆', 'trophy', 'win award'],
      ['🥇', 'first place medal', 'winner gold'],
      ['🎖️', 'military medal', 'award'],
      ['🎉', 'party popper', 'congrats celebrate'],
      ['🎊', 'confetti ball', 'celebrate party'],
      ['🎈', 'balloon', 'party'],
      ['🎁', 'wrapped gift', 'present'],
      ['🎨', 'artist palette', 'art design'],
      ['🎬', 'clapper board', 'film video'],
      ['🎤', 'microphone', 'speak podcast'],
      ['🎧', 'headphone', 'music audio'],
      ['🎵', 'musical note', 'music'],
      ['🎸', 'guitar', 'music'],
      ['🎮', 'video game', 'gaming'],
      ['🧩', 'puzzle piece', 'solve'],
      ['♟️', 'chess pawn', 'strategy game'],
    ],
  },
  {
    id: 'travel',
    label: 'Travel & Places',
    icon: '✈️',
    emojis: [
      ['✈️', 'airplane', 'flight travel'],
      ['🚀', 'rocket', 'launch startup fast'],
      ['🚗', 'automobile', 'car drive'],
      ['🚕', 'taxi', 'cab'],
      ['🚌', 'bus', 'transit'],
      ['🚆', 'train', 'commute'],
      ['🚲', 'bicycle', 'bike'],
      ['⛵', 'sailboat', 'boat'],
      ['🗺️', 'world map', 'travel'],
      ['🧭', 'compass', 'direction'],
      ['🏔️', 'snow-capped mountain', 'nature'],
      ['🏖️', 'beach with umbrella', 'vacation'],
      ['🏙️', 'cityscape', 'city'],
      ['🏫', 'school', 'campus university'],
      ['🏢', 'office building', 'work company'],
      ['🏛️', 'classical building', 'campus museum'],
      ['🏠', 'house', 'home'],
      ['🌍', 'globe showing Europe-Africa', 'world earth'],
      ['🌎', 'globe showing Americas', 'world earth'],
      ['🌐', 'globe with meridians', 'web internet'],
      ['⏰', 'alarm clock', 'time reminder'],
      ['⏱️', 'stopwatch', 'timer'],
      ['📅', 'calendar', 'schedule date'],
      ['📍', 'round pushpin', 'location pin'],
    ],
  },
  {
    id: 'objects',
    label: 'Objects',
    icon: '💡',
    emojis: [
      ['💡', 'light bulb', 'idea'],
      ['🎓', 'graduation cap', 'alumni degree education'],
      ['📚', 'books', 'study library'],
      ['📖', 'open book', 'read'],
      ['📝', 'memo', 'note write'],
      ['✏️', 'pencil', 'edit write'],
      ['📎', 'paperclip', 'attach'],
      ['🔗', 'link', 'url'],
      ['💼', 'briefcase', 'career job work'],
      ['💻', 'laptop', 'computer code'],
      ['📱', 'mobile phone', 'phone'],
      ['📧', 'e-mail', 'email mail'],
      ['📩', 'envelope with arrow', 'message'],
      ['📊', 'bar chart', 'analytics data'],
      ['📈', 'chart increasing', 'growth'],
      ['🔬', 'microscope', 'research science'],
      ['🔭', 'telescope', 'explore'],
      ['🧠', 'brain', 'smart think'],
      ['🔑', 'key', 'access'],
      ['🔒', 'locked', 'security'],
      ['📣', 'megaphone', 'announce'],
      ['🔔', 'bell', 'notification'],
      ['🏆', 'trophy', 'achievement'],
      ['🛠️', 'hammer and wrench', 'tools build'],
    ],
  },
  {
    id: 'symbols',
    label: 'Symbols',
    icon: '❤️',
    emojis: [
      ['✅', 'check mark', 'done yes'],
      ['☑️', 'check box with check', 'done'],
      ['✔️', 'check mark symbol', 'ok'],
      ['❌', 'cross mark', 'no cancel'],
      ['❗', 'exclamation mark', 'important'],
      ['❓', 'question mark', 'help'],
      ['‼️', 'double exclamation mark', 'urgent'],
      ['➕', 'plus', 'add'],
      ['➖', 'minus', 'remove'],
      ['➡️', 'right arrow', 'next'],
      ['⬅️', 'left arrow', 'back'],
      ['⬆️', 'up arrow', 'up'],
      ['⬇️', 'down arrow', 'down'],
      ['🔄', 'counterclockwise arrows button', 'refresh'],
      ['🔁', 'repeat button', 'loop'],
      ['ℹ️', 'information', 'info'],
      ['⚠️', 'warning', 'alert'],
      ['🚫', 'prohibited', 'no'],
      ['♻️', 'recycling symbol', 'recycle'],
      ['💬', 'speech balloon', 'comment'],
      ['💭', 'thought balloon', 'idea'],
      ['🔊', 'speaker high volume', 'sound'],
      ['🔕', 'bell with slash', 'mute'],
      ['🏁', 'chequered flag', 'finish'],
    ],
  },
  {
    id: 'flags',
    label: 'Flags',
    icon: '🏁',
    emojis: [
      ['🏁', 'chequered flag', 'finish race'],
      ['🚩', 'triangular flag', 'milestone'],
      ['🏳️', 'white flag', 'flag'],
      ['🏴', 'black flag', 'flag'],
      ['🏳️‍🌈', 'rainbow flag', 'pride'],
      ['🇺🇸', 'flag United States', 'usa us america'],
      ['🇬🇧', 'flag United Kingdom', 'uk britain'],
      ['🇨🇦', 'flag Canada', 'canada'],
      ['🇦🇺', 'flag Australia', 'australia'],
      ['🇮🇳', 'flag India', 'india'],
      ['🇩🇪', 'flag Germany', 'germany'],
      ['🇫🇷', 'flag France', 'france'],
      ['🇯🇵', 'flag Japan', 'japan'],
      ['🇰🇷', 'flag South Korea', 'korea'],
      ['🇧🇷', 'flag Brazil', 'brazil'],
      ['🇲🇽', 'flag Mexico', 'mexico'],
      ['🇳🇬', 'flag Nigeria', 'nigeria'],
      ['🇿🇦', 'flag South Africa', 'south africa'],
      ['🇸🇬', 'flag Singapore', 'singapore'],
      ['🇦🇪', 'flag United Arab Emirates', 'uae'],
    ],
  },
];

export const ALL_EMOJIS = (() => {
  const seen = new Set();
  const list = [];
  for (const category of EMOJI_CATEGORIES) {
    if (category.id === 'recent') continue;
    for (const entry of category.emojis) {
      const [emoji] = entry;
      if (seen.has(emoji)) continue;
      seen.add(emoji);
      list.push(entry);
    }
  }
  return list;
})();

const EMOJI_ENTRY_BY_CHAR = new Map(ALL_EMOJIS.map(entry => [entry[0], entry]));

export function readRecentEmojis(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return [];
  try {
    const raw = storage.getItem(RECENT_EMOJIS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(item => typeof item === 'string' && item.length > 0)
      .slice(0, MAX_RECENT_EMOJIS)
      .map(char => EMOJI_ENTRY_BY_CHAR.get(char) || [char, 'recent emoji', '']);
  } catch {
    return [];
  }
}

export function recordRecentEmoji(emojiChar, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  const existing = readRecentEmojis(storage).map(([char]) => char);
  const nextChars = [emojiChar, ...existing.filter(char => char !== emojiChar)].slice(0, MAX_RECENT_EMOJIS);
  if (storage) {
    try {
      storage.setItem(RECENT_EMOJIS_STORAGE_KEY, JSON.stringify(nextChars));
    } catch {
      // Ignore storage quota or restricted environment errors.
    }
  }
  return nextChars.map(char => EMOJI_ENTRY_BY_CHAR.get(char) || [char, 'recent emoji', '']);
}

export function searchEmojis(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const terms = normalized.split(/\s+/).filter(Boolean);
  return ALL_EMOJIS.filter(([emoji, name, keywords = '']) => {
    const haystack = `${emoji} ${name} ${keywords}`.toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}
