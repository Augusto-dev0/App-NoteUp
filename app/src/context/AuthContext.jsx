// AuthContext.jsx
// Controla quem está logado. O token de login fica salvo no celular (AsyncStorage),
// então o usuário continua logado depois de fechar e abrir o app.

import { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as autenticacao from '../services/autenticacaoService';
import { definirToken, definirAoSessaoExpirar } from '../services/api';

const CHAVE_TOKEN = '@noteup:token';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // true enquanto o app confere se existe uma sessão salva
  const [iniciando, setIniciando] = useState(true);

  async function iniciarSessao(token, dadosUsuario) {
    definirToken(token);
    await AsyncStorage.setItem(CHAVE_TOKEN, token);
    setUsuario(dadosUsuario);
  }

  async function encerrarSessao() {
    definirToken(null);
    await AsyncStorage.removeItem(CHAVE_TOKEN);
    setUsuario(null);
  }

  // Ao abrir o app: se houver token salvo, busca o perfil para confirmar que ainda vale.
  useEffect(() => {
    // Se o servidor disser que a sessão expirou, volta para o login.
    definirAoSessaoExpirar(encerrarSessao);

    async function restaurarSessao() {
      try {
        const token = await AsyncStorage.getItem(CHAVE_TOKEN);
        if (token) {
          definirToken(token);
          setUsuario(await autenticacao.buscarPerfil());
        }
      } catch {
        // Sem conexão ou token inválido: segue para a tela de login.
        definirToken(null);
      } finally {
        setIniciando(false);
      }
    }

    restaurarSessao();
  }, []);

  async function login(email, senha) {
    const { token, usuario: dados } = await autenticacao.entrar(email, senha);
    await iniciarSessao(token, dados);
  }

  async function cadastrar(nome, email, senha) {
    const { token, usuario: dados } = await autenticacao.cadastrar(nome, email, senha);
    await iniciarSessao(token, dados);
  }

  // A foto é enviada como texto (data URI em base64) e salva no banco.
  async function atualizarFoto(foto) {
    setUsuario(await autenticacao.atualizarPerfil({ foto }));
  }

  async function atualizarNome(novoNome) {
    setUsuario(await autenticacao.atualizarPerfil({ nome: novoNome }));
  }

  async function removerFoto() {
    setUsuario(await autenticacao.atualizarPerfil({ foto: null }));
  }

  async function excluirConta(senha) {
    await autenticacao.excluirConta(senha);
    await encerrarSessao();
  }

  function logout() {
    return encerrarSessao();
  }

  return (
    <AuthContext.Provider value={{
      usuario, iniciando,
      login, cadastrar, logout,
      atualizarFoto, atualizarNome, removerFoto, excluirConta,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
