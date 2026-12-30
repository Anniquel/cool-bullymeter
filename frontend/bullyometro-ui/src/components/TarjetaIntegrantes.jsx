import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { createAvatar } from '@dicebear/core';
import * as adventurer from '@dicebear/adventurer';
import { COLORES } from '../utils/constantes';
import { contarPuntosPorColor } from '../utils/calculos';

export function TarjetaIntegrante({
  persona,
  tablero,
  puntos,
  onSumarPunto,
  soloLectura = false,
  martirId = null,
  onEditarIntegrante,
  deshabilitadoPorSeleccionPropia = false,
  onIntentarReportePropio,
  reportandoComoId,
}) {
  const [animandoColor, setAnimandoColor] = useState(null);

  const manejarClic = (colorId) => {
    if (soloLectura) return;
    if (
      reportandoComoId &&
      String(persona.id) === String(reportandoComoId)
    ) {
      onIntentarReportePropio?.();
      return;
    }
    if (deshabilitadoPorSeleccionPropia) {
      onIntentarReportePropio?.();
      return;
    }
    const reportado = onSumarPunto(persona.id, tablero, colorId);
    if (reportado && typeof reportado.then === 'function') {
      reportado.then((exito) => {
        if (!exito) return;
        setAnimandoColor(colorId);
        setTimeout(() => setAnimandoColor(null), 650);
      });
      return;
    }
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

  const avatarDataUri = useMemo(() => {
    const config = persona.avatar_info && typeof persona.avatar_info === 'object'
      ? persona.avatar_info
      : { seed: persona.nombre || 'Bullymetro', backgroundColor: ['b6e3f4'] };
    return createAvatar(adventurer, config).toDataUri();
  }, [persona.avatar_info, persona.nombre]);

  const puntosColor = Object.fromEntries(
    COLORES.map((color) => [
      color.id,
      contarPuntosPorColor(puntos, persona.id, tablero, color.id),
    ])
  );

  const integrantesTotales = puntos
    .filter((punto) => punto.tablero === tablero)
    .reduce((totales, punto) => {
      totales[punto.integrante_id] = (totales[punto.integrante_id] || 0) + 1;
      return totales;
    }, {});
  const mayorCantidad = Math.max(0, ...Object.values(integrantesTotales));
  const cantidadPersona = integrantesTotales[persona.id] || 0;

  let etiquetaEspecial = '';
  if (soloLectura) {
    if (String(martirId) === String(persona.id)) {
      etiquetaEspecial = 'Mártir Oficial de la Oficina';
    } else if (total >= 4) {
      etiquetaEspecial = 'Aguanta Vara';
    } else if (total >= 4) {
      etiquetaEspecial = 'Aguanta Vara';
    } else if (total >= 1) {
      etiquetaEspecial = 'Necesita un Café';
    }
  } else {
    if (puntosPersona.length === 0 || (puntosColor.verde > 0 && puntosPersona.length === puntosColor.verde)) {
      etiquetaEspecial = 'Angelito de la oficina';
    } else if (puntosColor.rosado >= 5) {
      etiquetaEspecial = 'Amenaza Nivel RRHH';
    } else if (puntosColor.naranja >= 1) {
      etiquetaEspecial = 'Francotirador verbal';
    } else if (cantidadPersona > 0 && cantidadPersona === mayorCantidad) {
      etiquetaEspecial = 'Top Bully';
    } else if (puntosColor.naranja >= 2 || puntosColor.amarillo >= 2) {
      etiquetaEspecial = 'Alerta de Tensión';
    }
  }

  return (
    <article className={`member-card ${soloLectura ? 'readonly-card' : ''}`}>
      <div className="member-head">
        <div className="member-info">
          <button
            type="button"
            className="avatar"
            onClick={() => onEditarIntegrante?.(persona)}
            aria-label={`Editar avatar de ${persona.nombre}`}
            title="Editar integrante y avatar"
          >
            <img src={avatarDataUri} alt={`Avatar de ${persona.nombre}`} />
          </button>
          <div>
            <h3>{persona.nombre}</h3>
            {persona.apodo && <span className="member-nickname">{persona.apodo}</span>}
            {etiquetaEspecial && (
              <span className={`special-badge ${
                puntosColor.rosado >= 2 || etiquetaEspecial === 'Mártir Oficial de la Oficina'
                  ? 'danger'
                  : ''
              }`}>
                {etiquetaEspecial === 'Mártir Oficial de la Oficina'
                  ? '🎖 ' + etiquetaEspecial
                  : etiquetaEspecial === 'Sobreviviente Heroico'
                    ? '🛡 ' + etiquetaEspecial
                    : etiquetaEspecial === 'Aguanta Vara'
                      ? '💪 ' + etiquetaEspecial
                      : etiquetaEspecial === 'Necesita un Café'
                        ? '☕ ' + etiquetaEspecial
                        : puntosColor.rosado >= 2
                          ? '⚠ ' + etiquetaEspecial
                          : etiquetaEspecial === 'Top Bully'
                            ? '🏆 ' + etiquetaEspecial
                            : etiquetaEspecial === 'Angelito de la oficina'
                              ? '😇 ' + etiquetaEspecial
                              : etiquetaEspecial === 'Francotirador verbal'
                                ? '🎯 ' + etiquetaEspecial
                                : '⚡ ' + etiquetaEspecial}
              </span>
            )}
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

      {soloLectura ? (
        <div className="readonly-color-detail" aria-label="Detalle de puntos por color">
          {COLORES.map((color) => {
            const cantidad = contarPuntosPorColor(
              puntos,
              persona.id,
              tablero,
              color.id
            );

            return (
              <div className={`readonly-color ${color.id}`} key={color.id}>
                <span className={`readonly-dot ${color.id}`} />
                <span className="readonly-label">{color.etiqueta}</span>
                <strong>{cantidad}</strong>
              </div>
            );
          })}
        </div>
      ) : (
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
                } ${deshabilitadoPorSeleccionPropia ? 'self-disabled' : ''}`}
              >
                <Plus size={12} />
                1
                {animandoColor === color.id && (
                  <span className="point-feedback" aria-hidden="true">+1</span>
                )}
                {cantidad > 0 && <span className="color-count">{cantidad}</span>}
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
