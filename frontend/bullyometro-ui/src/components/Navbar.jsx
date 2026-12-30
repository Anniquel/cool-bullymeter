import React from 'react';
import { ShieldAlert, HeartCrack, MessageSquareWarning } from 'lucide-react';

export function Navbar({ pestana, onCambiarPestana }) {
  return (
    <nav className="tabs">
      <button
        onClick={() => onCambiarPestana('bullyometro')}
        className={`tab ${
          pestana === 'bullyometro' ? 'active bullyometro' : ''
        }`}
      >
        <ShieldAlert size={18} /> Bullymetro
      </button>
      <button
        onClick={() => onCambiarPestana('bullygnometro')}
        className={`tab ${
          pestana === 'bullygnometro' ? 'active bullygnometro' : ''
        }`}
      >
        <HeartCrack size={18} /> Bullygnómetro
      </button>
      <button
        onClick={() => onCambiarPestana('traductor')}
        className={`tab ${
          pestana === 'traductor' ? 'active traductor' : ''
        }`}
      >
        <MessageSquareWarning size={22} />
        <span><b>Traductor IA</b><small>Traductor Pasivo-Agresivo</small></span>
      </button>
    </nav>
  );
}