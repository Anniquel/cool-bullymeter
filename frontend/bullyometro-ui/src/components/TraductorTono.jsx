import React, { useState } from 'react';

export function TraductorTono({ resultado, cargando, onTraducir }) {
  const [texto, setTexto] = useState('');
  const [modo, setModo] = useState('decodificar');

  return (
    <div className="bg-slate-900 border border-amber-400/40 rounded-2xl p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-extrabold text-amber-300 text-base">🕵️ Traductor Pasivo-Agresivo</h2>
        <div className="flex bg-slate-800 p-1 rounded-xl text-xs">
          <button
            onClick={() => setModo('decodificar')}
            className={`px-2.5 py-1 rounded-lg font-bold ${
              modo === 'decodificar' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            Decodificar
          </button>
          <button
            onClick={() => setModo('suavizar')}
            className={`px-2.5 py-1 rounded-lg font-bold ${
              modo === 'suavizar' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            Suavizar
          </button>
        </div>
      </div>

      <textarea
        rows={3}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={
          modo === 'decodificar'
            ? 'Pega aquí un mensaje sospechoso (ej: "Como mencioné en mi correo anterior...")'
            : 'Escribe lo que piensas en caliente y lo volvemos corporativo...'
        }
        className="w-full rounded-xl bg-slate-800 border border-slate-700 p-3 text-sm text-white focus:outline-none focus:border-amber-400"
      />

      <button
        onClick={() => onTraducir(texto, modo)}
        disabled={cargando}
        className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-sm"
      >
        {cargando ? 'Analizando subtexto...' : 'Traducir con IA'}
      </button>

      {resultado && (
        <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2 text-sm">
          <p className="font-bold text-amber-200">{resultado.traduccion_real}</p>
          <p className="text-xs text-slate-300">💡 {resultado.consejo}</p>
          <p className="text-xs text-slate-400 pt-1 border-t border-slate-700">
            Nivel detectado: <strong className="text-white">{resultado.etiqueta_nivel}</strong>
          </p>
        </div>
      )}
    </div>
  );
}