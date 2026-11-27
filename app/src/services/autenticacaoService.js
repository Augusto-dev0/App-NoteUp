// Chamadas de autenticação e de perfil do usuário.
import api from './api';
import { usuarioDaApi } from './adaptadores';

export async function cadastrar(nome, email, senha) {
  const { data } = await api.post('/auth/cadastro', { nome, email, senha });
  return { token: data.token, usuario: usuarioDaApi(data.usuario) };
}

export async function entrar(email, senha) {
  const { data } = await api.post('/auth/login', { email, senha });
  return { token: data.token, usuario: usuarioDaApi(data.usuario) };
}

export async function buscarPerfil() {
  const { data } = await api.get('/usuarios/me');
  return usuarioDaApi(data);
}

// dados: { nome?, foto? }
export async function atualizarPerfil(dados) {
  const { data } = await api.put('/usuarios/me', dados);
  return usuarioDaApi(data);
}

export async function excluirConta(senha) {
  await api.delete('/usuarios/me', { data: { senha } });
}
