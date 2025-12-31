import React from 'react';
import { VoiceOption, Accent, Style } from '../types';
import { VOICES, ACCENTS, STYLES } from '../constants';
import { Settings2, Mic, Globe, Theater, Zap, Activity } from 'lucide-react';

interface ControlsProps {
  selectedVoice: string;
  onChangeVoice: (id: string) => void;
  selectedAccent: Accent;
  onChangeAccent: (accent: Accent) => void;
  selectedStyle: Style;
  onChangeStyle: (style: Style) => void;
  speed: number;
  onChangeSpeed: (val: number) => void;
  pitch: number;
  onChangePitch: (val: number) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  selectedVoice,
  onChangeVoice,
  selectedAccent,
  onChangeAccent,
  selectedStyle,
  onChangeStyle,
  speed,
  onChangeSpeed,
  pitch,
  onChangePitch
}) => {
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 h-full flex flex-col gap-6 shadow-xl">
      <div className="border-b border-gray-700 pb-4 mb-2">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-purple-400" /> Configuración
        </h2>
      </div>

      {/* Selector de Voz */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
          <Mic className="w-4 h-4 text-blue-400" /> Voz
        </label>
        <select 
          value={selectedVoice}
          onChange={(e) => onChangeVoice(e.target.value)}
          className="w-full bg-gray-900 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block p-2.5 transition-colors"
        >
          <optgroup label="Voces Masculinas">
            {VOICES.filter(v => v.gender === 'male').map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </optgroup>
          <optgroup label="Voces Femeninas">
            {VOICES.filter(v => v.gender === 'female').map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Selector de Acento */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
          <Globe className="w-4 h-4 text-green-400" /> Acento
        </label>
        <select 
          value={selectedAccent}
          onChange={(e) => onChangeAccent(e.target.value as Accent)}
          className="w-full bg-gray-900 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block p-2.5 transition-colors"
        >
          {ACCENTS.map(accent => (
            <option key={accent} value={accent}>{accent}</option>
          ))}
        </select>
      </div>

      {/* Selector de Estilo */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
          <Theater className="w-4 h-4 text-yellow-400" /> Estilo
        </label>
        <div className="grid grid-cols-2 gap-2">
          {STYLES.map(style => (
            <button
              key={style}
              onClick={() => onChangeStyle(style)}
              className={`px-3 py-2 text-xs font-medium rounded-lg transition-all capitalize border
                ${selectedStyle === style
                  ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/20'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:bg-gray-700'
                }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-6 pt-2">
        <div className="space-y-3">
          <div className="flex justify-between text-sm text-gray-300">
            <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-orange-400"/> Velocidad</span>
            <span className="text-gray-500 font-mono">{speed}x</span>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="2.0" 
            step="0.1"
            value={speed}
            onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-gray-500 px-1">
            <span>Lento</span>
            <span>Rápido</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm text-gray-300">
            <span className="flex items-center gap-2"><Activity className="w-4 h-4 text-pink-400"/> Tono</span>
            <span className="text-gray-500 font-mono">{pitch > 0 ? `+${pitch}` : pitch}</span>
          </div>
          <input 
            type="range" 
            min="-10" 
            max="10" 
            step="1"
            value={pitch}
            onChange={(e) => onChangePitch(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-gray-500 px-1">
            <span>Grave</span>
            <span>Agudo</span>
          </div>
        </div>
      </div>
    </div>
  );
};
