import { VoiceOption, Accent, Style } from './types';

// Gemini Voices: Puck, Charon, Kore, Fenrir, Zephyr
// We map 10 voices (5 male, 5 female) to these available base voices.
export const VOICES: VoiceOption[] = [
  // Male Voices
  { id: 'm1', name: 'Mateo (Grave)', gender: 'male', apiVoiceName: 'Fenrir' },
  { id: 'm2', name: 'Santiago (Suave)', gender: 'male', apiVoiceName: 'Charon' },
  { id: 'm3', name: 'Diego (Natural)', gender: 'male', apiVoiceName: 'Charon' },
  { id: 'm4', name: 'Alejandro (Profundo)', gender: 'male', apiVoiceName: 'Fenrir' },
  { id: 'm5', name: 'Carlos (Narrador)', gender: 'male', apiVoiceName: 'Charon' },
  // Female Voices
  { id: 'f1', name: 'Valentina (Clara)', gender: 'female', apiVoiceName: 'Kore' },
  { id: 'f2', name: 'Isabella (Dulce)', gender: 'female', apiVoiceName: 'Puck' },
  { id: 'f3', name: 'Camila (Enérgica)', gender: 'female', apiVoiceName: 'Kore' },
  { id: 'f4', name: 'Sofía (Serena)', gender: 'female', apiVoiceName: 'Zephyr' }, // Zephyr can be unisex depending on pitch
  { id: 'f5', name: 'Lucía (Alegre)', gender: 'female', apiVoiceName: 'Puck' }
];

export const ACCENTS = Object.values(Accent);
export const STYLES = Object.values(Style);

export const TAGS = [
  { label: 'Pausa (2s)', tag: '[pausa]' },
  { label: 'Risa', tag: '[risa]' },
  { label: 'Grito', tag: '[grito]' },
  { label: 'Llanto', tag: '[llanto]' },
];