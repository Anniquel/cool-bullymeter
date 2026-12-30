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

  const sumarPunto = async (integranteId, tablero, color) => {
    if (!supabase) return;
    await supabase.from('puntos').insert([{ integrante_id: integranteId, tablero, color }]);
  };

  const agregarIntegrante = async (nombre, apodo) => {
    if (!supabase) return false;

    const { data, error } = await supabase
      .from('integrantes')
      .insert([{ nombre: nombre.trim(), apodo: apodo.trim() || null }])
      .select()
      .single();

    if (error) return false;
    if (data) setIntegrantes((prev) => [...prev, data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    return true;
  };

  return { integrantes, puntos, sumarPunto, agregarIntegrante, supabaseConfigurado, errorDatos };
}