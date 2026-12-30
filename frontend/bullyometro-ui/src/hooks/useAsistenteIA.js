import { useState } from 'react';
import { API_URL } from '../utils/constantes';
import { generarResumenParaIA } from '../utils/calculos';

export function useAsistenteIA() {
  const [veredicto, setVeredicto] = useState('');
  const [cargandoJuez, setCargandoJuez] = useState(false);

  const [traduccion, setTraduccion] = useState(null);
  const [cargandoTono, setCargandoTono] = useState(false);

  const pedirVeredicto = async (integrantes, puntos) => {
    setCargandoJuez(true);
    try {
      const participantes = generarResumenParaIA(integrantes, puntos);
      const res = await fetch(`${API_URL}/analizar-drama`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantes }),
      });
      const data = await res.json();
      setVeredicto(data.veredicto);
    } catch {
      setVeredicto('⚠️ No se pudo conectar con el servidor Python (FastAPI).');
    } finally {
      setCargandoJuez(false);
    }
  };

  const traducirTono = async (texto, modo) => {
    if (!texto.trim()) return;
    setCargandoTono(true);
    try {
      const res = await fetch(`${API_URL}/traducir-tono`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto, modo }),
      });
      const data = await res.json();
      setTraduccion(data);
    } catch {
      alert('Error conectando con FastAPI.');
    } finally {
      setCargandoTono(false);
    }
  };

  return { veredicto, cargandoJuez, pedirVeredicto, traduccion, cargandoTono, traducirTono };
}