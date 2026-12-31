import React, { useEffect, useState } from 'react';
import { useBullyometroData } from './hooks/useBullyometroData';
import { useAsistenteIA } from './hooks/useAsistenteIA';
import { Navbar } from './components/Navbar';
import { TableroPuntos } from './components/TableroPuntos';
import { JuezPazModal } from './components/JuezPazModal';
import { TraductorTono } from './components/TraductorTono';
import { AdventurerEditor } from './components/AdventurerEditor';
import { Shield } from 'lucide-react';

export default function App() {
  const [pestana, setPestana] = useState('bullyometro');
  const [modalIntegrante, setModalIntegrante] = useState(false);
  const [nombreIntegrante, setNombreIntegrante] = useState('');
  const [apodoIntegrante, setApodoIntegrante] = useState('');
  const [guardandoIntegrante, setGuardandoIntegrante] = useState(false);
  const [reportandoComoId, setReportandoComoId] = useState('');
  const [integranteEditandoId, setIntegranteEditandoId] = useState(null);
  const [avatarConfig, setAvatarConfig] = useState({
    seed: 'Bullymetro',
    backgroundColor: ['b6e3f4'],
  });
  const {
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
    cerrarMensajeBloqueo,
  } = useBullyometroData();
  const { veredicto, cargandoJuez, pedirVeredicto, traduccion, cargandoTono, traducirTono } = useAsistenteIA();
  const [mensajeReporte, setMensajeReporte] = useState('');
  const [comentarioReporte, setComentarioReporte] = useState('');
  const [panelReportes, setPanelReportes] = useState(false);
  const [modalComentario, setModalComentario] = useState(null);
  const [mensajeReportePropio, setMensajeReportePropio] = useState('');
  const [personasAutoDeshabilitadas, setPersonasAutoDeshabilitadas] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('bullyometro_personas_auto_deshabilitadas') || '[]'
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setReportandoComoId('');
  }, []);

  useEffect(() => {
    if (!errorDatos) return;
    setMensajeReporte(errorDatos);
    const timeout = window.setTimeout(() => setMensajeReporte(''), 7000);
    return () => window.clearTimeout(timeout);
  }, [errorDatos]);

  const cerrarModalIntegrante = () => {
    setModalIntegrante(false);
    setNombreIntegrante('');
    setApodoIntegrante('');
    setIntegranteEditandoId(null);
    setAvatarConfig({ seed: 'Bullymetro', backgroundColor: ['b6e3f4'] });
  };

  const abrirNuevoIntegrante = () => {
    setIntegranteEditandoId(null);
    setNombreIntegrante('');
    setApodoIntegrante('');
    setAvatarConfig({ seed: 'Bullymetro', backgroundColor: ['b6e3f4'] });
    setModalIntegrante(true);
  };

  const abrirEdicionIntegrante = (integrante) => {
    setIntegranteEditandoId(integrante.id);
    setNombreIntegrante(integrante.nombre || '');
    setApodoIntegrante(integrante.apodo || '');
    setAvatarConfig(
      integrante.avatar_info && typeof integrante.avatar_info === 'object'
        ? integrante.avatar_info
        : { seed: integrante.nombre || 'Bullymetro', backgroundColor: ['b6e3f4'] }
    );
    setModalIntegrante(true);
  };

  const guardarIntegrante = async (event) => {
    event.preventDefault();
    if (!nombreIntegrante.trim()) return;

    setGuardandoIntegrante(true);
    const guardado = integranteEditandoId
      ? await actualizarIntegrante(
          integranteEditandoId,
          nombreIntegrante,
          apodoIntegrante,
          avatarConfig
        )
      : await agregarIntegrante(nombreIntegrante, apodoIntegrante, avatarConfig);
    setGuardandoIntegrante(false);
    if (guardado) cerrarModalIntegrante();
  };

  const reportesRecientes = reportesPublicos.slice(0, 3);

  return (
    <div className="app-shell">
      {mensajeReporte && (
        <div className="report-toast" role="alert">
          <span>¡Atención!</span>
          {mensajeReporte}
        </div>
      )}
      {confirmacionLimite && (
        <div className="modal-backdrop limit-backdrop">
          <section className="limit-modal" role="dialog" aria-modal="true">
            <h2>{confirmacionLimite.titulo}</h2>
            <p>{confirmacionLimite.mensaje}</p>
            <div className="limit-actions">
              <button type="button" onClick={() => responderConfirmacionLimite(false)}>
                No, detener
              </button>
              <button type="button" onClick={() => responderConfirmacionLimite(true)}>
                Sí, continuar
              </button>
            </div>
          </section>
        </div>
      )}
      {mensajeBloqueo && (
        <div className="modal-backdrop limit-backdrop">
          <section className="limit-modal" role="dialog" aria-modal="true">
            <h2>
              {mensajeBloqueo.includes('TI MISMO')
                ? 'TE VAS A REPORTAR A TI MISMO BUEN ÑAME?'
                : '¡Ya está bueno!'}
            </h2>
            {!mensajeBloqueo.includes('TI MISMO') && (
              <p>A dar querella a otro lado por un tiempo.</p>
            )}
            <div className="limit-actions">
              <button type="button" onClick={cerrarMensajeBloqueo}>
                Entendido
              </button>
            </div>
          </section>
        </div>
      )}
      {mensajeReportePropio && (
        <div className="modal-backdrop limit-backdrop">
          <section className="limit-modal" role="dialog" aria-modal="true">
            <h2>TE VAS A REPORTAR A TI MISMO BUEN ÑAME?</h2>
            <div className="limit-actions">
              <button type="button" onClick={() => setMensajeReportePropio('')}>
                Entendido
              </button>
            </div>
          </section>
        </div>
      )}
      {modalComentario && (
        <div
          className="modal-backdrop comment-backdrop"
          onMouseDown={() => setModalComentario(null)}
        >
          <section
            className="comment-modal"
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setModalComentario(null)}
              aria-label="Cerrar"
            >
              ×
            </button>
            <h2>Comentario anónimo</h2>
            <p>Opcional. No se mostrará quién lo escribió.</p>
            <textarea
              value={comentarioReporte}
              onChange={(event) => setComentarioReporte(event.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Escribe una breve explicación..."
            />
            <div className="comment-actions">
              <button type="button" onClick={() => setModalComentario(null)}>
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const comentario = comentarioReporte.trim();
                  setModalComentario(null);
                  await sumarPunto(
                    modalComentario.integranteId,
                    modalComentario.tablero,
                    modalComentario.color,
                    reportandoComoId,
                    comentario
                  );
                  setComentarioReporte('');
                }}
              >
                Registrar punto
              </button>
            </div>
          </section>
        </div>
      )}
      {panelReportes && (
        <div
          className="modal-backdrop reports-backdrop"
          onMouseDown={() => setPanelReportes(false)}
        >
          <section
            className="reports-modal"
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setPanelReportes(false)}
              aria-label="Cerrar"
            >
              ×
            </button>
            <h2>Todos los reportes</h2>
            <div className="reports-list">
              {reportesPublicos.map((reporte) => (
                <article className="public-report" key={reporte.id}>
                  <div>
                    <strong>                    {reporte.reportado_nombre ||
                      reporte.reportado ||
                      reporte.nombre ||
                      'Integrante'}</strong>
                    <span className={`public-report-color ${reporte.color}`}>
                      {reporte.color}
                    </span>
                  </div>
                  <p>{reporte.comentario || 'Reporte sin comentario.'}</p>
                  {reporte.creado_en && (
                    <time>
                      {new Date(reporte.creado_en).toLocaleString()}
                    </time>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
      <header className="top-bar">
        <div className="brand">
          <span className="brand-icon"><Shield size={20} /></span>
          <div>
            <strong>Observatorio de Convivencia</strong>
            <span className="incident-badge">⚠️ Días sin incidentes: 0</span>
          </div>
        </div>
        <div className="header-actions">
          <label className="reporter-select">
            <span>Reportando a nombre de:</span>
            <select
              value={reportandoComoId}
              onChange={(event) => setReportandoComoId(event.target.value)}
              disabled={integrantes.length === 0}
            >
              <option value="">Seleccionar integrante</option>
              {integrantes.map((integrante) => (
                <option key={integrante.id} value={integrante.id}>
                  {integrante.nombre}
                </option>
              ))}
            </select>
          </label>
          <button
            className="companeros-button"
            type="button"
            onClick={abrirNuevoIntegrante}
          >
            <span>♧</span> + Compañeros
          </button>
        </div>
      </header>

      <main className="content">
        {!supabaseConfigurado && (
          <div className="config-warning">
            Falta configurar Supabase. Crea un archivo <code>.env</code> con
            <code> VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, y reinicia Vite.
          </div>
        )}
        {errorDatos && (
          <div className="config-warning">
            Error cargando Supabase: {errorDatos}. Revisa las políticas RLS y permisos de lectura.
          </div>
        )}

        <Navbar pestana={pestana} onCambiarPestana={setPestana} />

        {reportesRecientes.length > 0 && (
          <section className="recent-reports" aria-label="Reportes recientes">
            <div className="recent-reports-title">Actividad reciente</div>
            {reportesRecientes.map((reporte) => (
              <div className="recent-report" key={reporte.id}>
                <span>
                  {reporte.reportado_nombre ||
                    reporte.reportado ||
                    reporte.nombre ||
                    'Integrante'} fue reportado
                </span>
                <strong className="recent-report-detail">
                  {reporte.color && (
                    <span className={`recent-report-color ${reporte.color}`}>
                      {reporte.color}
                    </span>
                  )}
                  <span className="recent-report-comment">
                    {reporte.comentario || 'Sin comentario'}
                  </span>
                </strong>
              </div>
            ))}
            <button
              type="button"
              className="recent-reports-more"
              onClick={() => {
                cargarReportesPublicos();
                setPanelReportes(true);
              }}
            >
              Ver más
            </button>
          </section>
        )}

        {pestana !== 'traductor' ? (
          <>
            <TableroPuntos
              tablero={pestana}
              integrantes={integrantes}
              puntos={puntos}
              onSumarPunto={(integranteId, tablero, color) => {
                setModalComentario({ integranteId, tablero, color });
                return Promise.resolve(false);
              }}
              reportandoComoId={reportandoComoId}
              personasAutoDeshabilitadas={personasAutoDeshabilitadas}
              onIntentarReportePropio={() => {
                setMensajeReportePropio(
                  'TE VAS A REPORTAR A TI MISMO BUEN ÑAME?'
                );
                if (reportandoComoId) {
                  setPersonasAutoDeshabilitadas((prev) => {
                    const siguiente = prev.includes(reportandoComoId)
                      ? prev
                      : [...prev, reportandoComoId];
                    localStorage.setItem(
                      'bullyometro_personas_auto_deshabilitadas',
                      JSON.stringify(siguiente)
                    );
                    return siguiente;
                  });
                }
              }}
              onEditarIntegrante={abrirEdicionIntegrante}
            />
            <JuezPazModal
              veredicto={veredicto}
              cargando={cargandoJuez}
              onPedirVeredicto={() => pedirVeredicto(integrantes, puntos)}
            />
          </>
        ) : (
          <TraductorTono
            resultado={traduccion}
            cargando={cargandoTono}
            onTraducir={traducirTono}
          />
        )}
      </main>

      {modalIntegrante && (
        <div className="modal-backdrop" role="presentation" onMouseDown={cerrarModalIntegrante}>
          <form
            className="member-modal"
            onSubmit={guardarIntegrante}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={cerrarModalIntegrante}
              aria-label="Cerrar"
            >
              ×
            </button>
            <h2>
              <span>♧</span>{' '}
              {integranteEditandoId ? 'Editar Integrante' : 'Nuevo Integrante al Tablero'}
            </h2>
            <label>
              Nombre y apodo / área *
              <input
                value={nombreIntegrante}
                onChange={(event) => setNombreIntegrante(event.target.value)}
                placeholder="Andrea (Contabilidad)"
                autoFocus
                required
              />
            </label>
            <label>
              Apodo o frase corta (opcional)
              <input
                value={apodoIntegrante}
                onChange={(event) => setApodoIntegrante(event.target.value)}
                placeholder='"Eso no estaba en el correo"'
              />
            </label>
            <div className="avatar-section">
              <div className="avatar-section-title">Avatar Adventurer</div>
              <AdventurerEditor
                initialConfig={avatarConfig}
                onConfigChange={setAvatarConfig}
              />
            </div>
            <div className="modal-actions">
              <button type="button" onClick={cerrarModalIntegrante}>Cancelar</button>
              <button type="submit" disabled={guardandoIntegrante}>
                {guardandoIntegrante ? 'Guardando...' : 'Colgar en el Tablero'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}