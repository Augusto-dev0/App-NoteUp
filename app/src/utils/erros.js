// Mostra uma mensagem de erro clara para o usuário (RF09).
import { Alert } from 'react-native';
import { mensagemDeErro } from '../services/api';

export function tratarErro(erro, titulo = 'Erro') {
  Alert.alert(titulo, mensagemDeErro(erro));
}
