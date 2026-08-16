import { useRef, useState } from 'react';
import './FileDropzone.css';

const EXTENSIONES_VALIDAS = ['.xlsx', '.xls', '.csv'];

// Área de arrastrar/soltar reutilizable — solo muestra el estado "sin
// archivo todavía". Cada pantalla decide qué mostrar una vez hay archivo
// (la "ficha" con vista previa cambia según el caso de uso).
export default function FileDropzone({ onFileSelected, stampText }) {
  const inputRef = useRef(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState('');

  function validarYAsignar(file) {
    if (!file) return;
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!EXTENSIONES_VALIDAS.includes(ext)) {
      setError('Formato no válido. Usa .xlsx, .xls o .csv');
      return;
    }
    setError('');
    onFileSelected(file);
  }

  function onDrop(e) {
    e.preventDefault();
    setArrastrando(false);
    validarYAsignar(e.dataTransfer.files?.[0]);
  }

  return (
    <div
      className={`dropzone ${arrastrando ? 'is-dragging' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setArrastrando(true);
      }}
      onDragLeave={() => setArrastrando(false)}
      onDrop={onDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
    >
      <span className="dropzone-fold" />
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        hidden
        onChange={(e) => validarYAsignar(e.target.files?.[0])}
      />
      <div className="dropzone-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 15V4M12 4 7.5 8.5M12 4l4.5 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="dropzone-title">Arrastra el archivo aquí</div>
      <div className="dropzone-subtitle">o haz clic para buscarlo en tu equipo</div>
      <div className="dropzone-stamp">{stampText || 'ARCHIVO .xlsx / .csv'}</div>
      {error && <div className="dropzone-error">{error}</div>}
    </div>
  );
}