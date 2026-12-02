import { useEffect, useState } from 'react';
import { api } from '../lib/supabase.js';
import FileDropzone from '../components/FileDropzone.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import '../pages/CrearCliente.css';
import './ActualizarDatos.css';

export default function ActualizarDatos() {
  const [clientes, setClientes] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(true);
  const [errorClientes, setErrorClientes] = useState('');

  const [clienteElegido, setClienteElegido] = useState(null); // { id, nombre_comercial, sufijo }
  const [archivo, setArchivo] = useState(null);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    api
      .post('/clientes/listar')
      .then((res) => setClientes(res.data.clientes || []))
      .catch(() => setErrorClientes('No se pudo cargar la lista de clientes.'))
      .finally(() => setCargandoClientes(false));
  }, []);

  function elegirCliente(cliente) {
    setClienteElegido(cliente);
    setArchivo(null);
    setResultado(null);
  }

  function onFileSelected(file) {
    setResultado(null);
    setArchivo(file);
  }

  function limpiarArchivo() {
    setArchivo(null);
    setResultado(null);
  }

  function ejecutarActualizacion() {
    setMostrarConfirmacion(false);
    setCargando(true);
    setResultado(null);

    const formData = new FormData();
    formData.append('archivo', archivo);
    formData.append('sufijo', clienteElegido.sufijo);

    api
      .post('/clientes/actualizar', formData)
      .then((res) => setResultado({ ok: true, data: res.data }))
      .catch((err) => {
        const mensaje = err.response?.data?.error || 'No se pudo conectar con el servidor';
        setResultado({ ok: false, mensaje });
      })
      .finally(() => setCargando(false));
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="eyebrow">Config. de clientes</div>
        <h1>Actualizar datos</h1>
        <p className="page-subtitle">
          Elige un cliente ya existente y sube su catálogo nuevo.
        </p>
      </header>

      {/* ── Selector de cliente ──────────────────────────── */}
      <div className="cliente-picker">
        {cargandoClientes && <div className="cliente-picker-msg">Cargando clientes…</div>}
        {errorClientes && <div className="cliente-picker-msg is-error">{errorClientes}</div>}
        {!cargandoClientes && !errorClientes && clientes.length === 0 && (
          <div className="cliente-picker-msg">No hay clientes registrados todavía.</div>
        )}
        {clientes.map((c) => (
          <button
            key={c.id}
            className={`cliente-chip focus-ring ${clienteElegido?.id === c.id ? 'is-active' : ''}`}
            onClick={() => elegirCliente(c)}
          >
            <span>{c.nombre_comercial}</span>
            <span className="mono cliente-chip-sufijo">{c.sufijo}</span>
          </button>
        ))}
      </div>

      {/* ── Dropzone / ficha, solo si ya hay cliente elegido ── */}
      {clienteElegido && (
        <div className="form-grid" style={{ marginTop: 18 }}>
          {!archivo ? (
            <FileDropzone onFileSelected={onFileSelected} stampText="CATÁLOGO NUEVO .xlsx / .csv" />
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

              <div className="ticket-preview">
                <div className="ticket-tag ticket-tag-accent">
                  <span className="eyebrow">Actualizando a</span>
                  <span>
                    {clienteElegido.nombre_comercial} · <span className="mono">{clienteElegido.sufijo}</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="submit-btn focus-ring"
            disabled={!archivo || cargando}
            onClick={() => setMostrarConfirmacion(true)}
          >
            {cargando ? 'Actualizando…' : 'Actualizar datos'}
          </button>
        </div>
      )}

      {resultado && (
        <div className={`result-box ${resultado.ok ? 'is-ok' : 'is-error'}`}>
          {resultado.ok ? (
            <>
              <div className="result-title">✅ {resultado.data.mensaje}</div>
              <div className="result-line">
                {resultado.data.productos.insertados} productos insertados
                {resultado.data.productos.fallidos.length > 0 &&
                  ` · ${resultado.data.productos.fallidos.length} fallidos`}
                {resultado.data.productos.cantidades?.actualizados > 0 &&
                  ` · ${resultado.data.productos.cantidades.actualizados} cantidades cargadas`}
                {resultado.data.productos.cantidades?.aviso &&
                  ` · ⚠ ${resultado.data.productos.cantidades.aviso}`}
              </div>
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

      {mostrarConfirmacion && (
        <ConfirmModal
          title={`¿Actualizar "${clienteElegido.nombre_comercial}"?`}
          description={`Esto va a borrar TODOS los registros de inventario y TODOS los productos actuales de ${clienteElegido.nombre_comercial} (${clienteElegido.sufijo}), y los va a reemplazar por lo que trae "${archivo?.name}". No se puede deshacer.`}
          confirmLabel="Sí, actualizar"
          onConfirm={ejecutarActualizacion}
          onCancel={() => setMostrarConfirmacion(false)}
        />
      )}
    </div>
  );
}