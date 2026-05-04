import { getToken } from './authService';

const API_URL = 'http://localhost:3000/api/auth';

// Obtener todos los usuarios (solo admin)
export const getUsers = async () => {
  const res = await fetch(`${API_URL}/users`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener usuarios');
  return res.json();
};

// Crear un nuevo usuario (solo admin)
export const registerUser = async (userData) => {
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(userData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al crear usuario');
  return data;
};