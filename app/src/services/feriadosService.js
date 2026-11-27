// API externa: BrasilAPI (feriados nacionais). Não precisa de chave.
// Documentação: https://brasilapi.com.br/docs
import axios from 'axios';

const URL_BASE = 'https://brasilapi.com.br/api/feriados/v1';

// Guarda os feriados de cada ano para não consultar a API toda vez que a data muda.
const cache = {};

async function feriadosDoAno(ano) {
  if (!cache[ano]) {
    const { data } = await axios.get(`${URL_BASE}/${ano}`, { timeout: 8000 });
    cache[ano] = data; // [{ date: '2026-12-25', name: 'Natal', type: 'national' }, ...]
  }
  return cache[ano];
}

// Recebe um Date. Devolve o feriado ({ date, name, type }) ou null se não for feriado.
// Se a API falhar, o erro sobe para quem chamou tratar.
export async function buscarFeriado(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  const feriados = await feriadosDoAno(ano);
  return feriados.find((f) => f.date === `${ano}-${mes}-${dia}`) ?? null;
}
