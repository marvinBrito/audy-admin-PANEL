import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import '../pages/CrearCliente.css';

// Inicio de sesión del panel con Supabase Auth (la misma cuenta de la app).
// La contraseña solo se envía a Supabase Auth; nunca pasa por la URL ni
// se guarda en el navegador.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    if (cargando) return;
    setCargando(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      const mensaje = authError.message.toLowerCase();
      setError(
        mensaje.includes('invalid login credentials')
          ? 'Correo o contraseña incorrectos.'
          : mensaje.includes('banned')
            ? 'Tu cuenta está desactivada.'
            : 'No se pudo iniciar sesión. Intenta de nuevo.'
      );
      setCargando(false);
    }
    // Si sale bien, App detecta la sesión nueva y continúa sola.
  }

  return (
    <div className="acceso-bloqueado">
      <div className="eyebrow">Panel maestro</div>
      <h1 className="acceso-verificando">Iniciar sesión</h1>
      <p>Usa la misma cuenta de admin maestro de la app.</p>

      <form className="login-form" onSubmit={onSubmit}>
        <input
          className="login-input focus-ring"
          type="email"
          autoComplete="username"
          placeholder="Correo"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="login-input focus-ring"
          type="password"
          autoComplete="current-password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <div className="login-error">{error}</div>}
        <button type="submit" className="submit-btn focus-ring" disabled={cargando}>
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
