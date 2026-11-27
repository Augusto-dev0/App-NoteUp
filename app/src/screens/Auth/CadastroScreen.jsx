// CadastroScreen.jsx
// Tela de cadastro — nome, email, senha e confirmação

import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import { useTema } from '../../hooks/useTema';
import { AuthContext } from '../../context/AuthContext';
import CampoTexto from '../../components/CampoTexto';
import BotaoPrincipal from '../../components/BotaoPrincipal';
import { validarNome, validarEmail, validarSenha, validarConfirmacao } from '../../utils/validacao';
import { tratarErro } from '../../utils/erros';

export default function CadastroScreen({ navigation }) {
  const { cores, fontes } = useTema();
  const { cadastrar } = useContext(AuthContext);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState({});

  // Força da senha — retorna fraca, média ou forte
  function forcaSenha(s) {
    if (s.length < 6) return { label: 'Fraca', cor: cores.erro, largura: '30%' };
    if (s.length < 10 || !/[0-9]/.test(s)) return { label: 'Média', cor: '#FB8C00', largura: '60%' };
    return { label: 'Forte', cor: '#43A047', largura: '100%' };
  }

  // Valida os campos em tempo real ao sair de cada input
  function validarCampo(campo, valor) {
    const validadores = {
      nome: () => validarNome(valor),
      email: () => validarEmail(valor),
      senha: () => validarSenha(valor),
      confirmarSenha: () => validarConfirmacao(senha, valor),
    };
    setErros(prev => ({ ...prev, [campo]: validadores[campo]() }));
  }

  async function handleCadastro() {
    if (!nome || !email || !senha || !confirmarSenha) return Alert.alert('Atenção', 'Preencha todos os campos');
    if (senha !== confirmarSenha) return Alert.alert('Atenção', 'As senhas não coincidem');
    setCarregando(true);
    try {
      // Cria a conta no backend e já deixa o usuário logado
      await cadastrar(nome.trim(), email.trim(), senha);
      Alert.alert('Sucesso', 'Conta criada com sucesso!');
    } catch (e) {
      tratarErro(e, 'Não foi possível criar a conta');
    } finally {
      setCarregando(false);
    }
  }

  const forca = senha ? forcaSenha(senha) : null;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    conteudo: { padding: 24, flexGrow: 1, justifyContent: 'center' },
    titulo: { fontSize: 28, fontFamily: fontes.negrito, color: cores.texto, marginBottom: 4 },
    subtitulo: { fontSize: 15, fontFamily: fontes.regular, color: cores.textoClaro, marginBottom: 32 },
    // Indicador de força da senha
    forcaContainer: { marginBottom: 12 },
    forcaBarra: { height: 4, borderRadius: 2, backgroundColor: cores.borda, marginBottom: 4 },
    forcaPreenchimento: { height: 4, borderRadius: 2 },
    forcaTexto: { fontSize: 12, fontFamily: fontes.regular },
    rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24, gap: 4 },
    rodapeTexto: { fontSize: 14, fontFamily: fontes.regular, color: cores.textoClaro },
    rodapeLink: { fontSize: 14, fontFamily: fontes.negrito, color: cores.texto,},
  });

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Text style={s.titulo}>Criar conta</Text>
        <Text style={s.subtitulo}>Preencha os dados para se cadastrar</Text>

        <CampoTexto
          rotulo="Nome"
          icone="user"
          erro={erros.nome}
          value={nome}
          onChangeText={setNome}
          onBlur={() => validarCampo('nome', nome)}
          placeholder="Seu nome"
        />

        <CampoTexto
          rotulo="Email"
          icone="mail"
          erro={erros.email}
          value={email}
          onChangeText={setEmail}
          onBlur={() => validarCampo('email', email)}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="seu@email.com"
        />

        {/* Campo senha com indicador de força */}
        <CampoTexto
          rotulo="Senha"
          icone="lock"
          senha
          erro={erros.senha}
          value={senha}
          onChangeText={setSenha}
          onBlur={() => validarCampo('senha', senha)}
          placeholder="••••••••"
        />

        {/* Barra de força da senha */}
        {forca && (
          <View style={s.forcaContainer}>
            <View style={s.forcaBarra}>
              <View style={[s.forcaPreenchimento, { width: forca.largura, backgroundColor: forca.cor }]} />
            </View>
            <Text style={[s.forcaTexto, { color: forca.cor }]}>Senha {forca.label}</Text>
          </View>
        )}

        <CampoTexto
          rotulo="Confirmar senha"
          icone="lock"
          senha
          erro={erros.confirmarSenha}
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          onBlur={() => validarCampo('confirmarSenha', confirmarSenha)}
          placeholder="••••••••"
        />

        <BotaoPrincipal
          titulo="Cadastrar"
          tituloCarregando="Cadastrando..."
          carregando={carregando}
          onPress={handleCadastro}
          estilo={{ marginTop: 8 }}
        />

        {/* Rodapé com link para login */}
        <View style={s.rodape}>
          <Text style={s.rodapeTexto}>Já tem conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={s.rodapeLink}>Entrar</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
