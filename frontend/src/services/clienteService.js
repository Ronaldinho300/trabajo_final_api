import { getToken } from './authService';

const API_URL = 'http://localhost:3000/api/clientes';

export const getClientes = async () => {
  const res = await fetch(API_URL, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener clientes');
  return res.json();
};

export const getClienteById = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener cliente');
  return res.json();
};

export const createCliente = async (cliente) => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(cliente)
  });
  if (!res.ok) throw new Error('Error al crear cliente');
  return res.json();
};

export const updateCliente = async (id, cliente) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(cliente)
  });
  if (!res.ok) throw new Error('Error al actualizar cliente');
  return res.json();
};

export const deleteCliente = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al eliminar cliente');
  return res.json();
};