import { useState } from 'react';
import { api } from '../lib/supabase.js';
import FileDropzone from '../components/FileDropzone.jsx';
import './CrearCliente.css';

// Réplica ligera de la lógica del backend, solo para mostrar una vista previa
// inmediata. La validación real ocurre en el servidor.
function previsualizarNombre(nombreArchivo) {
  const sinExtension = nombreArchivo.replace(/\.[^/.]+$/, '');
  const partes = sinExtension.split('_');
  if (partes.length < 2) return null;
  const sufijo = partes[partes.length - 1].trim().toUpperCase();
  const nombreComercial = partes.slice(0, -1).join('_').trim();
  if (!sufijo || !nombreComercial) return null;
  return { nombreComercial, sufijo };
}

export default function CrearCliente() {
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null); // { ok, mensaje, detalle }

  const preview = archivo ? previsualizarNombre(archivo.name) : null;

  function onFileSelected(file) {
    setResultado(null);
    setArchivo(file);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!archivo || cargando) return;

    setCargando(true);
    setResultado(null);

    const formData = new FormData();
    formData.append('archivo', archivo);

    api
      .post('/clientes/crear', formData)
      .then((res) => {
        setResultado({ ok: true, data: res.data });
      })
      .catch((err) => {
        const mensaje = err.response?.data?.error || 'No se pudo conectar con el servidor';
        setResultado({ ok: false, mensaje });
      })
      .finally(() => setCargando(false));
  }

  function limpiarArchivo() {
    setArchivo(null);
    setResultado(null);
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="eyebrow">Config. de clientes</div>
        <h1>Nuevo cliente</h1>
        <p className="page-subtitle">
          Sube el catálogo del cliente. El nombre del archivo debe tener el formato{' '}
          <span className="mono">NOMBRE COMERCIAL_SUFIJO.xlsx</span> o{' '}
          <span className="mono">NOMBRE COMERCIAL_SUFIJO.csv</span>
        </p>
      </header>

      <form onSubmit={onSubmit} className="form-grid">
        {/* ── Dropzone / ficha de archivo ───────────────────── */}
        {!archivo ? (
          <FileDropzone onFileSelected={onFileSelected} stampText="NOMBRE COMERCIAL_SUFIJO.xlsx / .csv" />
        ) : (
          <div className="ticket">
            <span className="dropzone-fold" />
            <div className="ticket-row">
              <div className="ticket-file">
                <span className="ticket-file-icon">📄</span>
                <div>
                  <div className="ticket-file-name">{archivo.name}</div>
                  <div className="ticket-file-size">{(archivo.size / 1024).toFixed(0)} KB</div>
                </div>
              </div>
              <button type="button" className="ticket-remove" onClick={limpiarArchivo}>
                Quitar
              </button>
            </div>

            <div className="ticket-divider" />

            {preview ? (
              <div className="ticket-preview">
                <div className="ticket-tag">
                  <span className="eyebrow">Cliente</span>
                  <span>{preview.nombreComercial}</span>
                </div>
                <div className="ticket-tag ticket-tag-accent">
                  <span className="eyebrow">Sufijo</span>
                  <span className="mono">{preview.sufijo}</span>
                </div>
              </div>
            ) : (
              <div className="ticket-warning">
                No se pudo leer el formato "Nombre_SUFIJO" del nombre del archivo. Verifica antes de
                continuar.
              </div>
            )}
          </div>
        )}

        <button type="submit" className="submit-btn focus-ring" disabled={!archivo || cargando}>
          {cargando ? 'Creando cliente…' : 'Crear cliente'}
        </button>
      </form>

      {resultado && (
        <div className={`result-box ${resultado.ok ? 'is-ok' : 'is-error'}`}>
          {resultado.ok ? (
            <>
              <div className="result-title">✅ {resultado.data.mensaje}</div>
              <div className="result-line">
                <span className="mono">{resultado.data.cliente.nombre_comercial}</span> ·{' '}
                <span className="mono">{resultado.data.cliente.sufijo}</span>
              </div>
              <div className="result-line">
                {resultado.data.productos.insertados} productos insertados
                {resultado.data.productos.fallidos.length > 0 &&
                  ` · ${resultado.data.productos.fallidos.length} fallidos`}
                {resultado.data.productos.cantidades?.actualizados > 0 &&
                  ` · ${resultado.data.productos.cantidades.actualizados} cantidades cargadas`}
                {resultado.data.productos.cantidades?.aviso &&
                  ` · ⚠ ${resultado.data.productos.cantidades.aviso}`}
              </div>
              {resultado.data.aviso && (
                <div className="result-line">⚠ {resultado.data.aviso}</div>
              )}
              {resultado.data.productos.fallidos.length > 0 && (
                <ul className="result-fails">
                  {resultado.data.productos.fallidos.slice(0, 8).map((f, i) => (
                    <li key={i}>
                      <span className="mono">{f.fila}</span> — {f.motivo}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="result-title">❌ {resultado.mensaje}</div>
          )}
        </div>
      )}
    </div>
  );
}