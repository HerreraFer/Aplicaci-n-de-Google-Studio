export interface VoiceOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  apiVoiceName: string; // Map to Gemini API voice names (Puck, Charon, Kore, Fenrir, Zephyr)
}

export enum Accent {
  ESPANA = 'España',
  MEXICO = 'México',
  ARGENTINA = 'Argentina',
  ECUADOR = 'Ecuador',
  PARAGUAY = 'Paraguay',
  CHILE = 'Chile',
  COLOMBIA = 'Colombia',
  PERU = 'Perú',
  VENEZUELA = 'Venezuela',
  BOLIVIA = 'Bolivia'
}

export enum Style {
  ALEGRE = 'alegre',
  TRISTE = 'triste',
  SUSURRAR = 'susurrando',
  ENOJADO = 'enojado',
  STORYTELLER = 'narrador de historias',
  NATURAL = 'natural'
}

export interface AudioHistoryItem {
  id: string;
  text: string;
  voiceName: string;
  timestamp: number;
  blobUrl: string;
  duration: number;
}
