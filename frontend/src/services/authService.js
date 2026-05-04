const API_URL = 'http://localhost:3000/api/auth';

// ========== AUTENTICACIÓN BÁSICA ==========
export const login = async (email, password) => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error en login');
  if (data.token) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    // Guardar permisos (si la API los devuelve; si no, array vacío)
    localStorage.setItem('permisos', JSON.stringify(data.permisos || []));
  }
  return data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('permisos');
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const getPermisos = () => {
  const permisos = localStorage.getItem('permisos');
  return permisos ? JSON.parse(permisos) : [];
};

export const getToken = () => localStorage.getItem('token');

// ========== RECUPERACIÓN Y BLOQUEO ==========
export const checkEstado = async (email) => {
  const response = await fetch(`${API_URL}/estado`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error al verificar estado');
  return data;
};

export const solicitarRecuperacion = async (email) => {
  const response = await fetch(`${API_URL}/recuperar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error al solicitar recuperación');
  return data;
};

export const desbloquearCuenta = async (token) => {
  const response = await fetch(`${API_URL}/desbloquear`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error al desbloquear cuenta');
  return data;
};