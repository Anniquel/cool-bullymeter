import { useState, useEffect } from 'react';
import { supabase, supabaseConfigurado } from '../lib/supabaseClient';

export function useBullyometroData() {
  const [integrantes, setIntegrantes] = useState([]);
  const [puntos, setPuntos] = useState([]);
  const [errorDatos, setErrorDatos] = useState('');

  useEffect(() => {
    if (!supabaseConfigurado || !supabase) return;

    const cargarInicial = async () => {
      setErrorDatos('');
      const { data: personas, error: errorIntegrantes } = await supabase
        .from('integrantes')
        .select('*')
        .order('nombre');
      const { data: registros, error: errorPuntos } = await supabase
        .from('puntos')
        .select('*');

      const error = errorIntegrantes || errorPuntos;
      if (error) {
        setErrorDatos(`Supabase ${error.code || ''}: ${error.message}`);
        console.error('Error cargando datos de Supabase:', error);
      }
      if (personas) setIntegrantes(personas);
      if (registros) setPuntos(registros);
    };

    cargarInicial();

    // Escuchar nuevos puntos en tiempo real desde cualquier celular
    const canal = supabase
      .channel('cambios-puntos')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'puntos' }, (payload) => {
        setPuntos((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => supabase.removeChannel(canal);
  }, []);

  const sumarPunto = async (integranteId, tablero, color, reportandoComoId) => {
    if (!supabase) return;

    if (tablero === 'bullygnometro') return;
    if (!reportandoComoId) {
      setErrorDatos('Selecciona quién está reportando antes de sumar un punto.');
      return;
    }

    const registros = [
      { integrante_id: integranteId, tablero: 'bullyometro', color },
      { integrante_id: reportandoComoId, tablero: 'bullygnometro', color },
    ];

    const { error } = await supabase.from('puntos').insert(registros);
    if (error) {
      setErrorDatos(`Supabase ${error.code || ''}: ${error.message}`);
    } else {
      setErrorDatos('');
    }
  };

  const agregarIntegrante = async (nombre, apodo, avatarInfo = {}) => {
    if (!supabase) return false;

    const { data, error } = await supabase
      .from('integrantes')
      .insert([{
        nombre: nombre.trim(),
        apodo: apodo.trim() || null,
        avatar_info: avatarInfo,
      }])
      .select()
      .single();

    if (error) return false;
    if (data) setIntegrantes((prev) => [...prev, data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    return true;
  };

  const actualizarIntegrante = async (id, nombre, apodo, avatarInfo) => {
    if (!supabase) return false;

    const { data, error } = await supabase
      .from('integrantes')
      .update({
        nombre: nombre.trim(),
        apodo: apodo.trim() || null,
        avatar_info: avatarInfo,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      setErrorDatos(`Supabase ${error.code || ''}: ${error.message}`);
      return false;
    }

    if (data) {
      setIntegrantes((prev) =>
        prev
          .map((integrante) => String(integrante.id) === String(id) ? data : integrante)
          .sort((a, b) => a.nombre.localeCompare(b.nombre))
      );
    }
    return true;
  };

  return {
    integrantes,
    puntos,
    sumarPunto,
    agregarIntegrante,
    actualizarIntegrante,
    supabaseConfigurado,
    errorDatos,
  };
}