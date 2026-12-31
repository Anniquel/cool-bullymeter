import React from 'react';
import { COLORES } from '../utils/constantes';
import { TarjetaIntegrante } from './TarjetaIntegrantes';

export function TableroPuntos({
  tablero,
  integrantes,
  puntos,
  onSumarPunto,
  onEditarIntegrante,
  reportandoComoId,
  onIntentarReportePropio,
  personasAutoDeshabilitadas = [],
}) {
  let martirId = null;

  const integrantesOrdenados = [...integrantes].sort((personaA, personaB) => {
    const totalA = puntos
      .filter(
        (punto) =>
          String(punto.integrante_id) === String(personaA.id) &&
          punto.tablero === tablero
      )
      .reduce((total, punto) => {
        const peso = COLORES.find((color) => color.id === punto.color)?.peso || 0;
        return total + peso;
      }, 0);
    const totalB = puntos
      .filter(
        (punto) =>
          String(punto.integrante_id) === String(personaB.id) &&
          punto.tablero === tablero
      )
      .reduce((total, punto) => {
        const peso = COLORES.find((color) => color.id === punto.color)?.peso || 0;
        return total + peso;
      }, 0);
    return totalB - totalA;
  });

  if (tablero === 'bullygnometro') {
    const candidatos = integrantes
      .map((persona) => {
        const personaId = String(persona.id);
        const puntosPersona = puntos.filter(
          (punto) => String(punto.integrante_id) === personaId && punto.tablero === 'bullygnometro'
        );
        const total = puntosPersona.reduce((suma, punto) => {
          const peso = COLORES.find((color) => color.id === punto.color)?.peso || 0;
          return suma + peso;
        }, 0);
        const rosados = puntosPersona.filter((punto) => punto.color === 'rosado').length;
        return { id: personaId, total, rosados };
      })
      .filter((persona) => persona.total >= 20 || persona.rosados >= 3)
      .sort((a, b) => b.total - a.total || b.rosados - a.rosados);

    martirId = candidatos.length > 0 ? candidatos[0].id : null;
  }

  return (
    <section className="board">
      <div className="code-card">
        <div className="code-card-title">
          <h2>◇ Código de gravedad oficial</h2>
          <span>{tablero === 'bullyometro' ? 'Toca los botones +1 en cada tarjeta para votar' : 'Panel de solo lectura'}</span>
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
                }[color.id]} · Vale {color.peso} {color.peso === 1 ? 'punto' : 'puntos'}</small>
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
        {integrantesOrdenados.map((persona) => (
          <TarjetaIntegrante
            key={persona.id}
            persona={persona}
            tablero={tablero}
            puntos={puntos}
            onSumarPunto={onSumarPunto}
            soloLectura={tablero === 'bullygnometro'}
            martirId={martirId}
            onEditarIntegrante={onEditarIntegrante}
            reportandoComoId={reportandoComoId}
            deshabilitadoPorSeleccionPropia={
              tablero === 'bullyometro' &&
              String(persona.id) === String(reportandoComoId) &&
              personasAutoDeshabilitadas.includes(String(reportandoComoId))
            }
            onIntentarReportePropio={onIntentarReportePropio}
          />
        ))}
      </div>
    </section>
  );
}