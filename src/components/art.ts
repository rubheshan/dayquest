/**
 * Crayon drawings made by the scripts in /art. They are part of the app, so
 * they never depend on another website.
 */
const files = import.meta.glob<string>('../assets/art/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const ART = new Map(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\/|\.webp$/g, ''), url]),
);

// Emoji can be stored with or without this invisible character.
const plain = (text: string) => text.replaceAll('\uFE0F', '');

/** Emoji stored in the database show as our own drawings. */
const DRAWING_FOR_EMOJI = new Map(
  Object.entries({
    '⭐': 'star', '👟': 'shoe', '🥄': 'spoon', '🦷': 'smile', '⚽': 'ball', '🍞': 'bread',
    '👕': 'shirt', '🧦': 'socks', '🦶': 'foot', '🧤': 'gloves', '✋': 'hand', '👋': 'wave',
    '😠': 'shout', '😴': 'sleep', '😊': 'happy', '😢': 'sad', '🤕': 'hurt', '🎁': 'present',
    '🛏️': 'bed', '🍽️': 'plate', '💧': 'water', '✏️': 'pencil', '☂️': 'umbrella', '🌧️': 'rain',
    '📚': 'books', '🚶': 'walk', '🔑': 'key', '🍚': 'rice',
  }).map(([emoji, name]) => [plain(emoji), name]),
);

export function getArt(name: string): string | undefined {
  return ART.get(DRAWING_FOR_EMOJI.get(plain(name)) ?? name);
}

// Held on to, because a browser may forget a picture that nothing uses.
const kept: HTMLImageElement[] = [];

/**
 * Fetches every drawing once the first page is ready, so a child who loses
 * Wi-Fi later still sees every picture.
 */
export function preloadArt(): void {
  window.setTimeout(() => {
    for (const url of ART.values()) {
      const image = new Image();
      image.src = url;
      kept.push(image);
    }
  }, 1500);
}
