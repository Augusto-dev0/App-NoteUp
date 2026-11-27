// Chamadas das listas.
import api from './api';
import { listaDaApi } from './adaptadores';

export async function listar() {
  const { data } = await api.get('/listas');
  return data.map(listaDaApi);
}

export async function listarLixeira() {
  const { data } = await api.get('/listas/lixeira');
  return data.map(listaDaApi);
}

export async function criar({ nome, cor, icone }) {
  const { data } = await api.post('/listas', { nome, cor, icone });
  return listaDaApi(data);
}

export async function atualizar(id, { nome, cor, icone }) {
  const { data } = await api.put(`/listas/${id}`, { nome, cor, icone });
  return listaDaApi(data);
}

export const moverParaLixeira = (id) => api.delete(`/listas/${id}`);
export const restaurar = (id) => api.patch(`/listas/${id}/restaurar`);
export const excluirDefinitivo = (id) => api.delete(`/listas/${id}/definitivo`);
export const esvaziarLixeira = () => api.delete('/listas/lixeira');
