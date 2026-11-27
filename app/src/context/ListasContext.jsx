// ListasContext.jsx
// Gerencia as listas personalizadas do usuário. Os dados vêm do backend.

import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import * as servico from '../services/listasService';
import { mensagemDeErro } from '../services/api';

export const ListasContext = createContext();

export function ListasProvider({ children }) {
  const { usuario } = useContext(AuthContext);

  const [listas, setListas] = useState([]);
  const [lixeiraListas, setLixeiraListas] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [ativas, excluidas] = await Promise.all([servico.listar(), servico.listarLixeira()]);
      setListas(ativas);
      setLixeiraListas(excluidas);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (usuario) {
      recarregar();
    } else {
      setListas([]);
      setLixeiraListas([]);
      setErro(null);
    }
  }, [usuario?.id, recarregar]);

  async function adicionarLista(dados) {
    const nova = await servico.criar(dados);
    setListas(prev => [...prev, nova]);
  }

  async function editarLista(id, dados) {
    const atualizada = await servico.atualizar(id, dados);
    setListas(prev => prev.map(l => (l.id === id ? atualizada : l)));
  }

  // Move uma ou mais listas para a lixeira
  async function excluirListas(ids) {
    const resultados = await Promise.allSettled(ids.map(id => servico.moverParaLixeira(id)));
    const excluidasComSucesso = ids.filter((id, i) => resultados[i].status === 'fulfilled');
    const agora = new Date().toISOString();

    setLixeiraListas(prev => [
      ...listas.filter(l => excluidasComSucesso.includes(l.id)).map(l => ({ ...l, excluidoEm: agora })),
      ...prev,
    ]);
    setListas(prev => prev.filter(l => !excluidasComSucesso.includes(l.id)));

    // Se alguma falhou, avisa depois de atualizar as que deram certo
    const falha = resultados.find(r => r.status === 'rejected');
    if (falha) throw falha.reason;
  }

  async function restaurarLista(id) {
    const restaurada = await servico.restaurar(id).then(() => lixeiraListas.find(l => l.id === id));
    if (!restaurada) return;
    const { excluidoEm, ...resto } = restaurada;
    setListas(prev => [...prev, resto]);
    setLixeiraListas(prev => prev.filter(l => l.id !== id));
  }

  async function excluirListaDefinitivo(id) {
    await servico.excluirDefinitivo(id);
    setLixeiraListas(prev => prev.filter(l => l.id !== id));
  }

  async function esvaziarLixeiraListas() {
    await servico.esvaziarLixeira();
    setLixeiraListas([]);
  }

  return (
    <ListasContext.Provider value={{
      listas, lixeiraListas, carregando, erro, recarregar,
      adicionarLista, editarLista,
      excluirListas, restaurarLista, excluirListaDefinitivo, esvaziarLixeiraListas,
    }}>
      {children}
    </ListasContext.Provider>
  );
}

export function useListas() {
  return useContext(ListasContext);
}
