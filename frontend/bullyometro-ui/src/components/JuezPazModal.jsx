import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export function JuezPazModal({
  veredicto,
  cargando,
  onPedirVeredicto,
}) {
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    if (veredicto) setModalAbierto(true);
  }, [veredicto]);

  return (
    <>
      <div className="bottom-actions">
        <button
          type="button"
          onClick={onPedirVeredicto}
          disabled={cargando}
          className="action-button drama"
        >
          <Sparkles size={18} />
          <span>
            <b>{cargando ? 'Analizando...' : 'Analizar Drama'}</b>
            <small>Juez de Paz IA</small>
          </span>
        </button>
      </div>

      {modalAbierto && veredicto && (
        <div
          className="modal-backdrop judge-backdrop"
          role="presentation"
          onMouseDown={() => setModalAbierto(false)}
        >
          <section
            className="judge-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="judge-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setModalAbierto(false)}
              aria-label="Cerrar"
            >
              ×
            </button>
            <div className="judge-icon"><Sparkles size={22} /></div>
            <h2 id="judge-title">Veredicto del Juez IA</h2>
            <div className="judge-verdict">{veredicto}</div>
            <button
              type="button"
              className="judge-close-button"
              onClick={() => setModalAbierto(false)}
            >
              Entendido
            </button>
          </section>
        </div>
      )}
    </>
  );
}