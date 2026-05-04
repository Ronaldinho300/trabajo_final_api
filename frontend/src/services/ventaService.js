import { getToken } from './authService';

const API_URL = 'http://localhost:3000/api/ventas';

export const getVentas = async () => {
  const res = await fetch(API_URL, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener ventas');
  return res.json();
};

export const getVentaById = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener venta');
  return res.json();
};

export const createVenta = async (venta) => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(venta)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al registrar venta');
  return data;
};

export const anularVenta = async (id) => {
  const res = await fetch(`${API_URL}/anular/${id}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al anular venta');
  return res.json();
};

export const getResumenDiario = async () => {
  const res = await fetch(`${API_URL}/resumen-diario`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener resumen diario');
  return res.json();
};