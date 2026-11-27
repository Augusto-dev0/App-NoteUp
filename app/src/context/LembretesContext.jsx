// LembretesContext.jsx
// Centraliza todos os lembretes e a lixeira do app.
// Os dados vêm do backend (banco de dados). Qualquer tela que precisar ler ou
// modificar lembretes usa o hook useLembretes().
// As funções que falam com o servidor são assíncronas e lançam erro se algo falhar;
// quem chama (a tela) mostra a mensagem para o usuário.

import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import * as servico from '../services/lembretesService';
import { mensagemDeErro } from '../services/api';

export const LembretesContext = createContext();

export function LembretesProvider({ children }) {
  const { usuario } = useContext(AuthContext);

  const [lembretes, setLembretes] = useState([]);
  const [lixeira, setLixeira] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  // Busca lembretes e lixeira no servidor
  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [ativos, excluidos] = await Promise.all([servico.listar(), servico.listarLixeira()]);
      setLembretes(ativos);
      setLixeira(excluidos);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  // Carrega quando alguém faz login e limpa tudo quando sai
  useEffect(() => {
    if (usuario) {
      recarregar();
    } else {
      setLembretes([]);
      setLixeira([]);
      setErro(null);
    }
  }, [usuario?.id, recarregar]);

  const substituir = (atualizado) =>
    setLembretes(prev => prev.map(l => (l.id === atualizado.id ? atualizado : l)));

  // Cria um novo lembrete e adiciona no topo da lista
  async function adicionar(dados) {
    const novo = await servico.criar(dados);
    setLembretes(prev => [novo, ...prev]);
    return novo;
  }

  // Atualiza os dados de um lembrete pelo id
  async function editar(id, dados) {
    substituir(await servico.atualizar(id, dados));
  }

  // Move o lembrete para a lixeira em vez de apagar direto
  async function excluir(id) {
    const lembrete = lembretes.find(l => l.id === id);
    if (!lembrete) return;
    await servico.moverParaLixeira(id);
    setLixeira(prev => [{ ...lembrete, excluidoEm: new Date().toISOString() }, ...prev]);
    setLembretes(prev => prev.filter(l => l.id !== id));
  }

  // Tira o lembrete da lixeira e devolve para a lista principal
  async function restaurar(id) {
    const restaurado = await servico.restaurar(id);
    setLembretes(prev => [restaurado, ...prev]);
    setLixeira(prev => prev.filter(l => l.id !== id));
  }

  // Remove permanentemente da lixeira (sem volta)
  async function excluirDefinitivo(id) {
    await servico.excluirDefinitivo(id);
    setLixeira(prev => prev.filter(l => l.id !== id));
  }

  async function esvaziarLixeira() {
    await servico.esvaziarLixeira();
    setLixeira([]);
  }

  // Alterna entre concluído e não concluído
  async function concluir(id) {
    const lembrete = lembretes.find(l => l.id === id);
    if (!lembrete) return;
    substituir(await servico.definirConcluido(id, !lembrete.concluido));
  }

  // ---------- subtarefas ----------

  const alterarSubtarefas = (lembreteId, funcao) =>
    setLembretes(prev => prev.map(l =>
      l.id === lembreteId ? { ...l, subtarefas: funcao(l.subtarefas ?? []) } : l
    ));

  async function adicionarSubtarefa(lembreteId, titulo) {
    const nova = await servico.criarSubtarefa(lembreteId, titulo);
    alterarSubtarefas(lembreteId, lista => [...lista, nova]);
  }

  async function alternarSubtarefa(lembreteId, subtarefa) {
    const atualizada = await servico.atualizarSubtarefa(subtarefa.id, { concluida: !subtarefa.concluida });
    alterarSubtarefas(lembreteId, lista => lista.map(s => (s.id === atualizada.id ? atualizada : s)));
  }

  async function excluirSubtarefa(lembreteId, subtarefaId) {
    await servico.excluirSubtarefa(subtarefaId);
    alterarSubtarefas(lembreteId, lista => lista.filter(s => s.id !== subtarefaId));
  }

  return (
    <LembretesContext.Provider value={{
      lembretes,
      lixeira,
      carregando,
      erro,
      recarregar,
      adicionar,
      editar,
      excluir,
      restaurar,
      excluirDefinitivo,
      esvaziarLixeira,
      concluir,
      adicionarSubtarefa,
      alternarSubtarefa,
      excluirSubtarefa,
    }}>
      {children}
    </LembretesContext.Provider>
  );
}

// Hook personalizado para acessar o contexto sem precisar importar o LembretesContext direto
export function useLembretes() {
  return useContext(LembretesContext);
}
