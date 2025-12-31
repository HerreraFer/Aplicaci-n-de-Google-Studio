import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceOption, Accent, Style } from '../types';
import { base64ToUint8Array, decodePCM } from '../utils/audioUtils';

const API_KEY = process.env.API_KEY || '';

// Initialize outside to reuse if possible, though creating new instance per request is safer for key changes
const genAI = new GoogleGenAI({ apiKey: API_KEY });

interface GenerateSpeechParams {
  text: string;
  voice: VoiceOption;
  accent: Accent;
  style: Style;
  speed: number; // 0.5 to 2.0
  pitch: number; // -10 to 10 (arbitrary scale for prompt)
}

export const generateSpeech = async ({
  text,
  voice,
  accent,
  style,
  speed,
  pitch
}: GenerateSpeechParams): Promise<{ audioBuffer: AudioBuffer; duration: number }> => {
  
  if (!API_KEY) {
    throw new Error("API Key is missing.");
  }

  // Construct a rich prompt to guide the prosody and acting
  // Since specific speed/pitch params might be limited in the API directly, 
  // we use the powerful instruction following capabilities of the model.
  
  const speedDesc = speed < 0.8 ? 'muy lenta' : speed < 1.0 ? 'lenta' : speed === 1.0 ? 'normal' : speed < 1.5 ? 'rápida' : 'muy rápida';
  const pitchDesc = pitch < -5 ? 'muy grave' : pitch < 0 ? 'grave' : pitch === 0 ? 'neutro' : pitch < 5 ? 'agudo' : 'muy agudo';

  const promptText = `
    Instrucción de Actuación de Voz:
    Idioma: Español.
    Acento Regional: ${accent}.
    Estilo Emocional: ${style}.
    Velocidad de habla: ${speedDesc} (Factor: ${speed}).
    Tono de voz: ${pitchDesc}.
    
    Instrucciones Especiales:
    - Interpreta sonoramente las etiquetas [risa], [grito], [llanto].
    - Haz una pausa de silencio real cuando encuentres [pausa].
    - El objetivo es una voz humana, natural y expresiva acorde al estilo seleccionado.

    Texto a leer:
    "${text}"
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice.apiVoiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from Gemini.");
    }

    // Decode Audio
    const audioBytes = base64ToUint8Array(base64Audio);
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    // Gemini returns raw PCM 16-bit 24kHz mono. Browser's decodeAudioData requires a file container (WAV/MP3).
    // We must manually decode the PCM data.
    const decodedBuffer = await decodePCM(audioBytes, audioContext, 24000, 1);

    return {
      audioBuffer: decodedBuffer,
      duration: decodedBuffer.duration
    };

  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};
