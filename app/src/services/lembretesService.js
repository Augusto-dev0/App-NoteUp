// Chamadas dos lembretes e das subtarefas.
import api from './api';
import { lembreteDaApi, lembreteParaApi, subtarefaDaApi } from './adaptadores';

// filtros opcionais: { busca, prioridade, listaId, concluido }
export async function listar(filtros = {}) {
  const { data } = await api.get('/lembretes', { params: filtros });
  return data.map(lembreteDaApi);
}

export async function listarLixeira() {
  const { data } = await api.get('/lembretes/lixeira');
  return data.map(lembreteDaApi);
}

export async function criar(dados) {
  const { data } = await api.post('/lembretes', lembreteParaApi(dados));
  return lembreteDaApi(data);
}

export async function atualizar(id, dados) {
  const { data } = await api.put(`/lembretes/${id}`, lembreteParaApi(dados));
  return lembreteDaApi(data);
}

export async function definirConcluido(id, concluido) {
  const { data } = await api.patch(`/lembretes/${id}/concluir`, { concluido });
  return lembreteDaApi(data);
}

export const moverParaLixeira = (id) => api.delete(`/lembretes/${id}`);

export async function restaurar(id) {
  const { data } = await api.patch(`/lembretes/${id}/restaurar`);
  return lembreteDaApi(data);
}

export const excluirDefinitivo = (id) => api.delete(`/lembretes/${id}/definitivo`);
export const esvaziarLixeira = () => api.delete('/lembretes/lixeira');

// ---------- subtarefas ----------

export async function criarSubtarefa(lembreteId, titulo) {
  const { data } = await api.post(`/lembretes/${lembreteId}/subtarefas`, { titulo });
  return subtarefaDaApi(data);
}

export async function atualizarSubtarefa(id, dados) {
  const { data } = await api.patch(`/subtarefas/${id}`, dados);
  return subtarefaDaApi(data);
}

export const excluirSubtarefa = (id) => api.delete(`/subtarefas/${id}`);
