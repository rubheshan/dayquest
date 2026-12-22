import type { ReactNode } from 'react';
import { PEOPLE } from './people';
import { THINGS } from './things';

export const DRAWINGS: Record<string, ReactNode> = { ...THINGS, ...PEOPLE };

/** Emoji stored in the database show as our own drawings. */
export const EMOJI_DRAWINGS: Record<string, string> = {
  '⭐': 'star', '👟': 'shoe', '🥄': 'spoon', '🦷': 'smile', '⚽': 'ball', '🍞': 'bread',
  '👕': 'shirt', '🧦': 'socks', '🦶': 'foot', '🧤': 'gloves', '✋': 'hand', '👋': 'wave',
  '😠': 'shout', '😴': 'sleep', '😊': 'happy', '😢': 'sad', '🤕': 'hurt', '🎁': 'present',
  '🛏️': 'bed', '🍽️': 'plate', '💧': 'water', '✏️': 'pencil', '☂️': 'umbrella', '🌧️': 'rain',
  '📚': 'books', '🚶': 'walk', '🔑': 'key', '🍚': 'rice',
};
