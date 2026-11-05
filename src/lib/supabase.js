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

// Cliente HTTP del backend: agrega el token de la sesión actual a cada
// petición. supabase-js lo renueva solo cuando está por vencer.
export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
