import { useState, useEffect, useRef } from 'react';
import { supabase, supabaseConfigurado } from '../lib/supabaseClient';

export function useBullyometroData() {
  const [integrantes, setIntegrantes] = useState([]);
  const [puntos, setPuntos] = useState([]);
  const [reportesPublicos, setReportesPublicos] = useState([]);
  const [errorDatos, setErrorDatos] = useState('');
  const [historialReportes, setHistorialReportes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bullyometro_historial') || '[]');
    } catch {
      return [];
    }
  });
  const [estadoBloqueo, setEstadoBloqueo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bullyometro_bloqueos') || '{}');
    } catch {
      return {};
    }
  });
  const [confirmacionLimite, setConfirmacionLimite] = useState(null);
  const [mensajeBloqueo, setMensajeBloqueo] = useState('');
  const resolverConfirmacion = useRef(null);

  const guardarHistorial = (historial) => {
    setHistorialReportes(historial);
    localStorage.setItem('bullyometro_historial', JSON.stringify(historial));
  };

  const guardarBloqueos = (bloqueos) => {
    setEstadoBloqueo(bloqueos);
    localStorage.setItem('bullyometro_bloqueos', JSON.stringify(bloqueos));
  };

  const pedirConfirmacionLimite = () =>
    new Promise((resolve) => {
      resolverConfirmacion.current = resolve;
      setConfirmacionLimite({
        titulo: 'Ay pero este si llora',
        mensaje: '¿Quieres seguir reportando?',
      });
    });

  const responderConfirmacionLimite = (continuar) => {
    setConfirmacionLimite(null);
    if (resolverConfirmacion.current) {
      resolverConfirmacion.current(continuar);
      resolverConfirmacion.current = null;
    }
  };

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
      const { data: reportes, error: errorReportes } = await supabase
        .from('reportes_publicos')
        .select('*')
        .order('creado_en', { ascending: false })
        .limit(30);

      const error = errorIntegrantes || errorPuntos || errorReportes;
      if (error) {
        setErrorDatos(`Supabase ${error.code || ''}: ${error.message}`);
        console.error('Error cargando datos de Supabase:', error);
      }
      if (personas) setIntegrantes(personas);
      if (registros) setPuntos(registros);
      if (reportes) setReportesPublicos(reportes);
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

  const cargarReportesPublicos = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('reportes_publicos')
      .select('*')
      .order('creado_en', { ascending: false })
      .limit(30);

    if (!error && data) setReportesPublicos(data);
  };

  const sumarPunto = async (
    integranteId,
    tablero,
    color,
    reportandoComoId,
    comentario = ''
  ) => {
    if (!supabase) return false;

    if (tablero === 'bullygnometro') return false;
    if (!reportandoComoId) {
      setErrorDatos('Buen ñame, indique a nombre de quien esta reportando');
      return false;
    }
    if (String(integranteId) === String(reportandoComoId)) {
      setMensajeBloqueo('TE VAS A REPORTAR A TI MISMO BUEN ÑAME?');
      return false;
    }

    const ahora = Date.now();
    let bloqueosGuardados = estadoBloqueo;
    try {
      bloqueosGuardados = JSON.parse(localStorage.getItem('bullyometro_bloqueos') || '{}');
    } catch {
      bloqueosGuardados = estadoBloqueo;
    }
    const bloqueoActual = bloqueosGuardados[reportandoComoId];
    if (bloqueoActual && bloqueoActual > ahora) {
      setMensajeBloqueo('Ya está bueno, a dar querella a otro lado por un tiempo.');
      return false;
    }

    const ventanaInicio = ahora - (10 * 60 * 1000);
    let historialGuardado = historialReportes;
    try {
      historialGuardado = JSON.parse(localStorage.getItem('bullyometro_historial') || '[]');
    } catch {
      historialGuardado = historialReportes;
    }
    const reportesRecientes = historialGuardado.filter(
      (reporte) =>
        reporte.reportandoComoId === reportandoComoId &&
        reporte.timestamp >= ventanaInicio
    );

    if (reportesRecientes.length >= 10) {
      const nuevoBloqueo = ahora + (5 * 60 * 1000);
      guardarBloqueos({
        ...bloqueosGuardados,
        [reportandoComoId]: nuevoBloqueo,
      });
      setMensajeBloqueo('Ya está bueno, a dar querella a otro lado por un tiempo.');
      return false;
    }

    if (reportesRecientes.length >= 5) {
      let confirmados = {};
      try {
        confirmados = JSON.parse(
          localStorage.getItem('bullyometro_confirmados_limite') || '{}'
        );
      } catch {
        confirmados = {};
      }

      const confirmacionExpira = confirmados[reportandoComoId] || 0;
      if (confirmacionExpira < ahora) {
        const continuar = await pedirConfirmacionLimite();
        if (!continuar) {
          setErrorDatos('Reporte cancelado.');
          return false;
        }
        confirmados[reportandoComoId] = ahora + (10 * 60 * 1000);
        localStorage.setItem(
          'bullyometro_confirmados_limite',
          JSON.stringify(confirmados)
        );
      }
    }

    const reportGroupId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const comentarioFinal = comentario.trim().slice(0, 500) || null;
    const registros = [
      {
        integrante_id: integranteId,
        tablero: 'bullyometro',
        color,
        comentario: comentarioFinal,
        reportante_id: reportandoComoId,
        report_group_id: reportGroupId,
        creado_en: new Date().toISOString(),
      },
      {
        integrante_id: reportandoComoId,
        tablero: 'bullygnometro',
        color,
        comentario: comentarioFinal,
        reportante_id: reportandoComoId,
        report_group_id: reportGroupId,
        creado_en: new Date().toISOString(),
      },
    ];

    const { error } = await supabase.from('puntos').insert(registros);
    if (error) {
      setErrorDatos(`Supabase ${error.code || ''}: ${error.message}`);
      return false;
    } else {
      setErrorDatos('');
      const reporte = {
        reportandoComoId,
        integranteId,
        tablero,
        color,
        timestamp: ahora,
      };
      const nuevoHistorial = [
        reporte,
        ...historialGuardado.filter(
          (item) => item.timestamp >= ahora - (10 * 60 * 1000)
        ),
      ].slice(0, 100);
      guardarHistorial(nuevoHistorial);
      await cargarReportesPublicos();
      return true;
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
    historialReportes,
    estadoBloqueo,
    reportesPublicos,
    cargarReportesPublicos,
    confirmacionLimite,
    responderConfirmacionLimite,
    mensajeBloqueo,
    cerrarMensajeBloqueo: () => setMensajeBloqueo(''),
  };
}