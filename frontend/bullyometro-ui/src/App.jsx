import React, { useEffect, useState } from 'react';
import { useBullyometroData } from './hooks/useBullyometroData';
import { useAsistenteIA } from './hooks/useAsistenteIA';
import { Navbar } from './components/Navbar';
import { TableroPuntos } from './components/TableroPuntos';
import { JuezPazModal } from './components/JuezPazModal';
import { TraductorTono } from './components/TraductorTono';
import { Shield } from 'lucide-react';

export default function App() {
  const [pestana, setPestana] = useState('bullyometro');
  const [modalIntegrante, setModalIntegrante] = useState(false);
  const [nombreIntegrante, setNombreIntegrante] = useState('');
  const [apodoIntegrante, setApodoIntegrante] = useState('');
  const [guardandoIntegrante, setGuardandoIntegrante] = useState(false);
  const [reportandoComoId, setReportandoComoId] = useState('');
  const { integrantes, puntos, sumarPunto, agregarIntegrante, supabaseConfigurado, errorDatos } = useBullyometroData();
  const { veredicto, cargandoJuez, pedirVeredicto, traduccion, cargandoTono, traducirTono } = useAsistenteIA();

  useEffect(() => {
    if (!reportandoComoId && integrantes.length > 0) {
      setReportandoComoId(String(integrantes[0].id));
    }
  }, [integrantes, reportandoComoId]);

  const cerrarModalIntegrante = () => {
    setModalIntegrante(false);
    setNombreIntegrante('');
    setApodoIntegrante('');
  };

  const guardarIntegrante = async (event) => {
    event.preventDefault();
    if (!nombreIntegrante.trim()) return;

    setGuardandoIntegrante(true);
    const guardado = await agregarIntegrante(nombreIntegrante, apodoIntegrante);
    setGuardandoIntegrante(false);
    if (guardado) cerrarModalIntegrante();
  };

  return (
    <div className="app-shell">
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
              {integrantes.length === 0 && <option value="">Sin integrantes</option>}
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
            onClick={() => setModalIntegrante(true)}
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

        {pestana !== 'traductor' ? (
          <>
            <TableroPuntos
              tablero={pestana}
              integrantes={integrantes}
              puntos={puntos}
              onSumarPunto={(integranteId, tablero, color) =>
                sumarPunto(integranteId, tablero, color, reportandoComoId)
              }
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
            <h2><span>♧</span> Nuevo Integrante al Tablero</h2>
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