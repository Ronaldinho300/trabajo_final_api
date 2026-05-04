import { getToken } from './authService';

const API_URL = 'http://localhost:3000/api/alertas';

export const getAlertas = async (soloNoLeidas = false) => {
  const url = soloNoLeidas ? `${API_URL}?no_leidas=true` : API_URL;
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener alertas');
  return res.json();
};

export const generarAlertas = async () => {
  const res = await fetch(`${API_URL}/generar`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al generar alertas');
  return res.json();
};

export const marcarLeida = async (id) => {
  const res = await fetch(`${API_URL}/leer/${id}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al marcar alerta como leída');
  return res.json();
};

export const marcarTodasLeidas = async () => {
  const res = await fetch(`${API_URL}/leer-todas`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al marcar todas como leídas');
  return res.json();
};

export const eliminarAlerta = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al eliminar alerta');
  return res.json();
};