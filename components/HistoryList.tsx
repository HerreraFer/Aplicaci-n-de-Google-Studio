import React from 'react';
import { AudioHistoryItem } from '../types';
import { Play, Download, Trash2, Clock } from 'lucide-react';

interface HistoryListProps {
  history: AudioHistoryItem[];
  currentAudioId: string | null;
  onPlay: (item: AudioHistoryItem) => void;
  onDelete: (id: string) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, currentAudioId, onPlay, onDelete }) => {
  if (history.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10 bg-gray-800/50 rounded-xl border border-gray-700">
        <p>No hay historial de audios.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-purple-400" /> Historial Reciente
      </h3>
      <div className="grid gap-3">
        {history.map((item) => (
          <div 
            key={item.id} 
            className={`p-4 rounded-lg border transition-all duration-200 flex items-center justify-between gap-4
              ${currentAudioId === item.id 
                ? 'bg-purple-900/30 border-purple-500/50' 
                : 'bg-gray-800 border-gray-700 hover:border-gray-600'
              }`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate text-sm mb-1">"{item.text}"</p>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="bg-gray-700 px-2 py-0.5 rounded text-gray-300">{item.voiceName}</span>
                <span>{item.duration.toFixed(1)}s</span>
                <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onPlay(item)}
                className={`p-2 rounded-full transition-colors ${
                  currentAudioId === item.id 
                    ? 'bg-purple-500 text-white hover:bg-purple-600' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                title="Reproducir"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
              
              <a
                href={item.blobUrl}
                download={`voz-ai-${item.timestamp}.wav`}
                className="p-2 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                title="Descargar"
              >
                <Download className="w-4 h-4" />
              </a>

              <button
                onClick={() => onDelete(item.id)}
                className="p-2 rounded-full bg-gray-700 text-red-400 hover:bg-red-900/30 transition-colors"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
