import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar.jsx';
import CrearCliente from './pages/CrearCliente.jsx';
import ActualizarDatos from './pages/ActualizarDatos.jsx';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Las credenciales viajan SIEMPRE en la URL, nunca en un formulario:
// https://tu-panel.vercel.app?email=admin@correo.com&contra=xxxxxx
// Flutter abre el panel ya con esta URL armada usando lo que tiene
// guardado en SharedPreferences.
function useCredencialesDeUrl() {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    const password = params.get('contra');
    return { email, password };
  }, []);
}

export default function App() {
  const [seccionActiva, setSeccionActiva] = useState('nuevo-cliente');
  const { email, password } = useCredencialesDeUrl();
  // null = todavía verificando, true = autorizado, false = rechazado
  const [autorizado, setAutorizado] = useState(null);

  useEffect(() => {
    if (!email || !password) {
      setAutorizado(false);
      return;
    }
    axios
      .post(`${API_URL}/auth/verificar-admin`, { email, password })
      .then(() => setAutorizado(true))
      .catch(() => setAutorizado(false));
  }, [email, password]);

  if (autorizado === null) {
    return (
      <div className="acceso-bloqueado">
        <div className="eyebrow">Verificando</div>
        <h1 className="acceso-verificando">Comprobando credenciales…</h1>
      </div>
    );
  }

  if (!autorizado) {
    return (
      <div className="acceso-bloqueado">
        <div className="eyebrow">Acceso restringido</div>
        <h1>No autorizado</h1>
        <p>El correo y la contraseña de la URL no coinciden con el admin maestro.</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar active={seccionActiva} onSelect={setSeccionActiva} />
      <main className="app-main">
        {seccionActiva === 'nuevo-cliente' && (
          <CrearCliente email={email} password={password} />
        )}
        {seccionActiva === 'actualizar-datos' && (
          <ActualizarDatos email={email} password={password} />
        )}
      </main>
    </div>
  );
}