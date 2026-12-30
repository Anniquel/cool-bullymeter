import { useEffect, useState } from 'react';
import { API_URL } from '../utils/constantes';
import { generarResumenParaIA } from '../utils/calculos';

export function useAsistenteIA() {
  const [veredicto, setVeredicto] = useState('');
  const [cargandoJuez, setCargandoJuez] = useState(false);

  const [traduccion, setTraduccion] = useState(null);
  const [cargandoTono, setCargandoTono] = useState(false);

  const esperar = (milisegundos) =>
    new Promise((resolve) => window.setTimeout(resolve, milisegundos));

  const postConReintentos = async (ruta, payload, intentos = 3) => {
    let ultimoError;

    for (let intento = 1; intento <= intentos; intento += 1) {
      const controlador = new AbortController();
      const timeout = window.setTimeout(() => controlador.abort(), 45000);

      try {
        const respuesta = await fetch(`${API_URL}${ruta}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`HTTP ${respuesta.status}`);
        }

        return await respuesta.json();
      } catch (error) {
        ultimoError = error;
        if (intento < intentos) {
          await esperar(intento * 1800);
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    throw ultimoError;
  };

  useEffect(() => {
    const despertarBackend = async () => {
      try {
        await fetch(`${API_URL}/health`, { method: 'GET' });
      } catch {
        // El primer reintento de la acción se encargará de despertar el servicio.
      }
    };

    despertarBackend();
  }, []);

  const pedirVeredicto = async (integrantes, puntos) => {
    setCargandoJuez(true);
    try {
      const participantes = generarResumenParaIA(integrantes, puntos);
      const data = await postConReintentos('/analizar-drama', { participantes });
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
      const data = await postConReintentos('/traducir-tono', { texto, modo });
      setTraduccion(data);
    } catch {
      alert('Error conectando con FastAPI.');
    } finally {
      setCargandoTono(false);
    }
  };

  return { veredicto, cargandoJuez, pedirVeredicto, traduccion, cargandoTono, traducirTono };
}