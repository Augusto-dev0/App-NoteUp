// LoginScreen.jsx
// Tela de entrada do app — email e senha

import { View, Text, StyleSheet, TouchableOpacity, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useContext, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { useTema } from '../../hooks/useTema';
import { useTemaContext } from '../../context/TemaContext';
import CampoTexto from '../../components/CampoTexto';
import BotaoPrincipal from '../../components/BotaoPrincipal';
import { validarEmail, validarSenha } from '../../utils/validacao';
import { tratarErro } from '../../utils/erros';

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const { cores, fontes } = useTema();
  const { modoEscuro, alternarTema } = useTemaContext();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState({});

  // Valida os campos em tempo real ao sair de cada input
  function validarCampo(campo, valor) {
    const mensagem = campo === 'email' ? validarEmail(valor) : validarSenha(valor);
    setErros(prev => ({ ...prev, [campo]: mensagem }));
  }

  async function handleLogin() {
    if (!email || !senha) return Alert.alert('Atenção', 'Preencha todos os campos');
    setCarregando(true);
    try {
      await login(email.trim(), senha);
    } catch (e) {
      tratarErro(e, 'Não foi possível entrar');
    } finally {
      setCarregando(false);
    }
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    inner: { flex: 1, padding: 24, justifyContent: 'center' },
    logoContainer: { alignItems: 'center', marginBottom: -70, height: 180, },
    logoPlaceholder: { width: 80, height: 80, borderRadius: 20, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center'},
    titulo: { fontSize: 28, fontFamily: fontes.negrito, color: cores.texto, textAlign: 'center', marginBottom: 10 },
    subtitulo: { fontSize: 15, fontFamily: fontes.regular, color: cores.textoClaro, textAlign: 'center', marginBottom: 33 },
    separador: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 10 },
    separadorLinha: { flex: 1, height: 1, backgroundColor: cores.borda },
    rodape: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10, gap: 4 },
    rodapeTexto: { fontSize: 14, fontFamily: fontes.regular, color: cores.textoClaro },
    rodapeLink: { fontSize: 14, fontFamily: fontes.negrito, color: cores.texto, },
  });

  return (
    <SafeAreaView style={s.container}>
      {/* Botão de tema no canto superior direito */}
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 24, paddingTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: s.container.backgroundColor, borderRadius: 20, padding: 6, borderWidth: 1, borderColor: cores.borda }}>
          <Feather name={modoEscuro ? 'moon' : 'sun'} size={16} color={cores.textoClaro} />
          <Switch
            value={modoEscuro}
            onValueChange={alternarTema}
            trackColor={{ false: cores.borda, true: cores.primaria }}
            thumbColor={cores.fundo}
            style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
          />
        </View>
      </View>

      <View style={s.inner}>

        {/* Logo do app — substituir pela imagem real quando o grupo entregar */}
        <View style={s.logoContainer}>
          <View style={s.logoPlaceholder}>
          <Feather name="bell" size={36} color="#fff" />
          </View>
        </View>

        <Text style={s.titulo}>NoteUp</Text>
        <Text style={s.subtitulo}>Faça login para continuar</Text>

        {/* Campo de email com validação em tempo real */}
        <CampoTexto
          rotulo="Email"
          icone="user"
          erro={erros.email}
          value={email}
          onChangeText={setEmail}
          onBlur={() => validarCampo('email', email)}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="seu@email.com"
        />

        {/* Campo de senha com botão de mostrar/esconder */}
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

        <BotaoPrincipal
          titulo="Entrar"
          tituloCarregando="Entrando..."
          carregando={carregando}
          onPress={handleLogin}
        />

        {/* Separador */}
        <View style={s.separador}>
          <View style={s.separadorLinha} />
        </View>

        {/* Rodapé com link para cadastro */}
        <View style={s.rodape}>
          <Text style={s.rodapeTexto}>Não tem conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
            <Text style={s.rodapeLink}>Cadastre-se</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}
