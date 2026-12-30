// Cuenta cuántos puntos de un color tiene una persona en un tablero específico
export function contarPuntosPorColor(puntos, integranteId, tablero, colorId) {
  return puntos.filter(
    (pt) => pt.integrante_id === integranteId && pt.tablero === tablero && pt.color === colorId
  ).length;
}

// Prepara el JSON resumido que espera tu endpoint /analizar-drama en Python
export function generarResumenParaIA(integrantes, puntos) {
  return integrantes.map((persona) => {
    const susPuntos = puntos.filter((pt) => pt.integrante_id === persona.id);
    return {
      nombre: persona.nombre,
      bullyometro_total: susPuntos.filter((pt) => pt.tablero === 'bullyometro').length,
      bullygnometro_total: susPuntos.filter((pt) => pt.tablero === 'bullygnometro').length,
      rosados: susPuntos.filter((pt) => pt.color === 'rosado').length,
    };
  });
}