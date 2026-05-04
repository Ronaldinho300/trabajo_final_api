import { getToken } from './authService';

const API_URL = 'http://localhost:3000/api/categorias';

export const getCategorias = async () => {
  const res = await fetch(API_URL, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener categorías');
  return res.json();
};

export const getCategoriaById = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al obtener categoría');
  return res.json();
};

export const createCategoria = async (categoria) => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(categoria)
  });
  if (!res.ok) throw new Error('Error al crear categoría');
  return res.json();
};

export const updateCategoria = async (id, categoria) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(categoria)
  });
  if (!res.ok) throw new Error('Error al actualizar categoría');
  return res.json();
};

export const deleteCategoria = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });
  if (!res.ok) throw new Error('Error al eliminar categoría');
  return res.json();
};