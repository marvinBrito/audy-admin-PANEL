import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Login from './components/Login.jsx';
import CrearCliente from './pages/CrearCliente.jsx';
import ActualizarDatos from './pages/ActualizarDatos.jsx';
import {
  api,
  configuracionCompleta,
  olvidarTokenApp,
  supabase,
  tomarTokenDeLaUrl,
} from './lib/supabase.js';
import './App.css';

// Las versiones anteriores de la app abrían el panel con ?email=...&contra=...
// en la URL. Ya no se usan: se borran de la barra de direcciones al cargar.
function limpiarCredencialesDeUrl() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('email') || url.searchParams.has('contra')) {
    url.searchParams.delete('email');
    url.searchParams.delete('contra');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
}

export default function App() {
  const [seccionActiva, setSeccionActiva] = useState('nuevo-cliente');
  // undefined = leyendo la sesión guardada, null = sin sesión
  const [sesion, setSesion] = useState(undefined);
  // null = todavía verificando, true = autorizado, false = rechazado
  const [autorizado, setAutorizado] = useState(null);
  const [emailAdmin, setEmailAdmin] = useState('');
  // Token que manda la app al abrir el panel (acceso directo, sin login).
  const [tokenApp, setTokenApp] = useState(null);

  useEffect(() => {
    limpiarCredencialesDeUrl();
    if (!configuracionCompleta) return;

    setTokenApp(tomarTokenDeLaUrl());
    const alVencer = () => setTokenApp(null);
    window.addEventListener('audy:sesion-vencida', alVencer);

    supabase.auth.getSession().then(({ data }) => setSesion(data.session ?? null));
    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener('audy:sesion-vencida', alVencer);
    };
  }, []);

  // Cada vez que cambia la cuenta, el backend confirma que es el admin maestro.
  const usuarioId = tokenApp ? `app:${tokenApp.slice(-16)}` : sesion?.user?.id;
  useEffect(() => {
    if (!usuarioId) {
      setAutorizado(null);
      return;
    }
    setAutorizado(null);
    api
      .post('/auth/verificar-admin')
      .then((res) => {
        setEmailAdmin(res.data.email || '');
        setAutorizado(true);
      })
      .catch(() => setAutorizado(false));
  }, [usuarioId]);

  async function cerrarSesion() {
    olvidarTokenApp();
    setTokenApp(null);
    await supabase.auth.signOut();
    setEmailAdmin('');
  }

  if (!configuracionCompleta) {
    return (
      <div className="acceso-bloqueado">
        <div className="eyebrow">Configuración</div>
        <h1>Panel sin configurar</h1>
        <p>Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en las variables de entorno.</p>
      </div>
    );
  }

  const conAcceso = Boolean(tokenApp || sesion);

  if (sesion === undefined || (conAcceso && autorizado === null)) {
    return (
      <div className="acceso-bloqueado">
        <div className="eyebrow">Verificando</div>
        <h1 className="acceso-verificando">Comprobando sesión…</h1>
      </div>
    );
  }

  if (!conAcceso) {
    return <Login />;
  }

  if (!autorizado) {
    return (
      <div className="acceso-bloqueado">
        <div className="eyebrow">Acceso restringido</div>
        <h1>No autorizado</h1>
        <p>Esta cuenta no es la del admin maestro, o está desactivada.</p>
        <button type="button" className="login-link focus-ring" onClick={cerrarSesion}>
          Usar otra cuenta
        </button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        active={seccionActiva}
        onSelect={setSeccionActiva}
        email={emailAdmin}
        onLogout={cerrarSesion}
      />
      <main className="app-main">
        {seccionActiva === 'nuevo-cliente' && <CrearCliente />}
        {seccionActiva === 'actualizar-datos' && <ActualizarDatos />}
      </main>
    </div>
  );
}
