
import React, { useState, useRef, useEffect } from 'react';
import { AudioHistoryItem, VoiceOption, Accent, Style } from './types';
import { VOICES } from './constants';
import { generateSpeech } from './services/geminiService';
import { audioBufferToWav } from './utils/audioUtils';
import { HistoryList } from './components/HistoryList';
import { Controls } from './components/Controls';
import { TAGS } from './constants';
import { Bot, Wand2, Loader2, PlayCircle, StopCircle, Plus } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [text, setText] = useState<string>("");
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(VOICES[0].id);
  const [selectedAccent, setSelectedAccent] = useState<Accent>(Accent.ESPANA);
  const [selectedStyle, setSelectedStyle] = useState<Style>(Style.NATURAL);
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(0);
  const [history, setHistory] = useState<AudioHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentAudioId, setCurrentAudioId] = useState<string | null>(null);

  // Refs
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  // Initialize AudioContext on user interaction if needed (browser policy), 
  // but we usually init it when playing.
  
  const handleTagClick = (tag: string) => {
    if (textAreaRef.current) {
      const start = textAreaRef.current.selectionStart;
      const end = textAreaRef.current.selectionEnd;
      const newText = text.substring(0, start) + tag + text.substring(end);
      setText(newText);
      
      // Restore focus and cursor position after React render
      setTimeout(() => {
        if (textAreaRef.current) {
          textAreaRef.current.focus();
          textAreaRef.current.selectionStart = textAreaRef.current.selectionEnd = start + tag.length;
        }
      }, 0);
    } else {
      setText(prev => prev + tag);
    }
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    try {
      const voice = VOICES.find(v => v.id === selectedVoiceId) || VOICES[0];
      
      const { audioBuffer, duration } = await generateSpeech({
        text,
        voice,
        accent: selectedAccent,
        style: selectedStyle,
        speed,
        pitch
      });

      // Convert to Blob for playback and download
      const wavBlob = audioBufferToWav(audioBuffer);
      const blobUrl = URL.createObjectURL(wavBlob);

      const newItem: AudioHistoryItem = {
        id: crypto.randomUUID(),
        text: text.length > 50 ? text.substring(0, 50) + '...' : text,
        voiceName: voice.name,
        timestamp: Date.now(),
        blobUrl,
        duration
      };

      setHistory(prev => [newItem, ...prev]);
      
      // Auto play generated audio
      playAudioBlob(blobUrl, newItem.id);

    } catch (error) {
      console.error("Failed to generate speech", error);
      alert("Error al generar el audio. Por favor verifica tu API Key o intenta más tarde.");
    } finally {
      setIsLoading(false);
    }
  };

  const playAudioBlob = async (url: string, id: string) => {
    stopAudio(); // Stop current

    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Resume context if suspended (browser policy)
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        setCurrentAudioId(null);
      };

      source.start(0);
      sourceNodeRef.current = source;
      setIsPlaying(true);
      setCurrentAudioId(id);

    } catch (e) {
      console.error("Error playing audio", e);
      setIsPlaying(false);
      setCurrentAudioId(null);
    }
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {
        // ignore if already stopped
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
    setCurrentAudioId(null);
  };

  const handleDeleteHistory = (id: string) => {
    if (currentAudioId === id) stopAudio();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans selection:bg-purple-500/30">
      
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              VozGenius AI
            </h1>
          </div>
          <div className="text-sm text-gray-500 font-mono hidden sm:block">
            Gemini 2.5 TTS
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Controls */}
          <div className="lg:col-span-3">
            <Controls 
              selectedVoice={selectedVoiceId}
              onChangeVoice={setSelectedVoiceId}
              selectedAccent={selectedAccent}
              onChangeAccent={setSelectedAccent}
              selectedStyle={selectedStyle}
              onChangeStyle={setSelectedStyle}
              speed={speed}
              onChangeSpeed={setSpeed}
              pitch={pitch}
              onChangePitch={setPitch}
            />
          </div>

          {/* Center Panel: Input & Action */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 opacity-50"></div>
              
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Texto a convertir
              </label>
              
              <textarea
                ref={textAreaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe algo aquí para que la IA lo lea..."
                className="w-full h-48 bg-gray-900/50 border border-gray-600 rounded-lg p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all"
              />

              {/* Tags Toolbar */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-xs text-gray-500 flex items-center mr-2">Etiquetas:</span>
                {TAGS.map((t) => (
                  <button
                    key={t.tag}
                    onClick={() => handleTagClick(t.tag)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-full text-xs font-medium text-gray-300 transition-colors"
                    title={`Insertar ${t.label}`}
                  >
                    <Plus className="w-3 h-3" /> {t.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !text.trim()}
                  className="relative overflow-hidden group bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-900/30"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-5 h-5" />
                      Generar Voz
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Audio Visualization / Status Area (Optional placeholder) */}
            {isPlaying && (
              <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4 flex items-center justify-center animate-pulse">
                <div className="flex items-center gap-3 text-purple-300">
                  <PlayCircle className="w-6 h-6 animate-pulse" />
                  <span className="font-medium">Reproduciendo audio...</span>
                  <button 
                    onClick={stopAudio}
                    className="ml-4 text-xs bg-purple-800/50 px-3 py-1 rounded hover:bg-purple-800"
                  >
                    Detener
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: History (or Bottom on mobile) */}
          <div className="lg:col-span-3">
             <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 h-full shadow-xl">
               <HistoryList 
                 history={history}
                 currentAudioId={currentAudioId}
                 onPlay={(item) => playAudioBlob(item.blobUrl, item.id)}
                 onDelete={handleDeleteHistory}
               />
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
