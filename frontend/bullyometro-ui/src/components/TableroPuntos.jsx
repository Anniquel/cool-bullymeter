import React from 'react';
import { COLORES } from '../utils/constantes';
import { TarjetaIntegrante } from './TarjetaIntegrantes';

export function TableroPuntos({ tablero, integrantes, puntos, onSumarPunto }) {
  return (
    <section className="board">
      <div className="code-card">
        <div className="code-card-title">
          <h2>◇ Código de gravedad oficial</h2>
          <span>Toca los botones +1 en cada tarjeta para votar</span>
        </div>
        <div className="legend-grid">
          {COLORES.map((color) => (
            <div className="legend-item" key={color.id}>
              <span className={`legend-dot ${color.id}`} />
              <div>
                <b>{color.etiqueta}</b>
                <small>{{
                  verde: '"Solo fue una bromita"',
                  amarillo: '"Ya me está picando"',
                  naranja: '"Esto va a escalar"',
                  rosado: '"Llamen a Recursos Humanos"',
                }[color.id]}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="board-heading">
        <span className="board-tag">{tablero === 'bullyometro' ? 'Radar de agresores' : 'Radar de afectados'}</span>
        <h1>{tablero === 'bullyometro' ? 'El Bullymetro' : 'El Bullygnómetro'}</h1>
        <p>
          {tablero === 'bullyometro'
            ? '"Me he sentido agredido por las siguientes personas:"'
            : '"Las siguientes personas han sido agredidas:"'}
        </p>
      </div>

      <div className="member-list">
        {integrantes.map((persona) => (
          <TarjetaIntegrante
            key={persona.id}
            persona={persona}
            tablero={tablero}
            puntos={puntos}
            onSumarPunto={onSumarPunto}
          />
        ))}
      </div>
    </section>
  );
}