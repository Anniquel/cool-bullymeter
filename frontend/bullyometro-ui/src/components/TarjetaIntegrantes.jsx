import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { COLORES } from '../utils/constantes';
import { contarPuntosPorColor } from '../utils/calculos';

export function TarjetaIntegrante({ persona, tablero, puntos, onSumarPunto }) {
  const [animandoColor, setAnimandoColor] = useState(null);

  const manejarClic = (colorId) => {
    setAnimandoColor(colorId);
    setTimeout(() => setAnimandoColor(null), 350);
    onSumarPunto(persona.id, tablero, colorId);
  };

  const puntosPersona = puntos.filter(
    (punto) => punto.integrante_id === persona.id && punto.tablero === tablero
  );
  const total = puntosPersona.reduce((suma, punto) => {
    const color = COLORES.find((item) => item.id === punto.color);
    return suma + (color?.peso || 0);
  }, 0);

  const iniciales = persona.nombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase();

  return (
    <article className="member-card">
      <div className="member-head">
        <div className="member-info">
          <span className="avatar">{iniciales}</span>
          <div>
            <h3>{persona.nombre}</h3>
            {persona.apodo && <span>{persona.apodo}</span>}
          </div>
        </div>
        <div className="member-score">
          <b>◆ PUNTOS</b>
          <strong>{total}</strong>
        </div>
      </div>

      <div className="point-dots">
        {puntosPersona.slice(-5).map((punto, index) => (
          <span
            key={`${punto.id || index}-${index}`}
            className={`dot ${punto.color}`}
          />
        ))}
      </div>

      <div className="color-actions">
        {COLORES.map((color) => {
          const cantidad = contarPuntosPorColor(
            puntos,
            persona.id,
            tablero,
            color.id
          );

          return (
            <button
              key={color.id}
              type="button"
              onClick={() => manejarClic(color.id)}
              className={`color-button ${color.id} ${
                animandoColor === color.id ? 'is-active' : ''
              }`}
            >
              <Plus size={12} />
              1
              {cantidad > 0 && <span className="color-count">{cantidad}</span>}
            </button>
          );
        })}
      </div>
    </article>
  );
}
