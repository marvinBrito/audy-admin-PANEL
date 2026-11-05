import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

// Clave pública (anon/publishable): es la misma que usa la app Flutter.
// Nunca pongas aquí la service_role.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configuracionCompleta = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = configuracionCompleta
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// ── Acceso directo desde la app ──────────────────────────────────────────
// La app abre el panel con https://.../#token=<access_token> (en el "#",
// que el navegador nunca envía al servidor). Se lee una sola vez, se borra
// de la barra de direcciones y se guarda solo en memoria: si recargas la
// página o el token vence (1 hora), el panel pide iniciar sesión.
// Solo se pasa el access token, nunca el refresh token, para no interferir
// con la sesión de la app.
let tokenApp = null;

export function tomarTokenDeLaUrl() {
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  const params = new URLSearchParams(hash);
  const token = params.get('token');
  if (hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  tokenApp = token && token.split('.').length === 3 ? token : null;
  return tokenApp;
}

export function olvidarTokenApp() {
  tokenApp = null;
}

// Cliente HTTP del backend: agrega el token de la sesión actual a cada
// petición. supabase-js lo renueva solo cuando está por vencer.
export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  let token = tokenApp;
  if (!token) {
    const { data } = await supabase.auth.getSession();
    token = data.session?.access_token ?? null;
  }
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token de la app venció mientras usabas el panel, se vuelve al login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && tokenApp) {
      tokenApp = null;
      window.dispatchEvent(new Event('audy:sesion-vencida'));
    }
    return Promise.reject(error);
  }
);
