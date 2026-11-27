// Cliente HTTP (axios) usado por todos os serviços que falam com o nosso backend.
import axios from 'axios';
import { API_URL } from '../config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

let tokenAtual = null;
let aoSessaoExpirar = null;

export function definirToken(token) {
  tokenAtual = token;
}

// O AuthContext registra aqui o que fazer quando o servidor disser que a sessão expirou.
export function definirAoSessaoExpirar(funcao) {
  aoSessaoExpirar = funcao;
}

// Antes de cada requisição, anexa o token de login.
api.interceptors.request.use((config) => {
  if (tokenAtual) config.headers.Authorization = `Bearer ${tokenAtual}`;
  return config;
});

// Se o servidor responder 401 estando logado, a sessão expirou: faz logout automático.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    if (erro.response?.status === 401 && tokenAtual && aoSessaoExpirar) {
      aoSessaoExpirar();
    }
    return Promise.reject(erro);
  }
);

// Transforma qualquer erro de requisição em um texto que podemos mostrar na tela.
export function mensagemDeErro(erro) {
  if (erro.response?.data?.erro) {
    const campos = erro.response.data.campos;
    // Se o backend apontou campos específicos, mostra o primeiro motivo.
    const detalhe = campos ? Object.values(campos)[0] : null;
    return detalhe || erro.response.data.erro;
  }
  if (erro.code === 'ECONNABORTED') return 'O servidor demorou para responder. Tente novamente.';
  return 'Não foi possível conectar ao servidor. Verifique a internet e se o backend está ligado.';
}

export default api;
