// Regras de validação usadas nos formulários (o backend valida tudo de novo).

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailValido = (email) => REGEX_EMAIL.test(email.trim());

// Cada função devolve a mensagem de erro, ou '' se estiver tudo certo.
export function validarNome(nome) {
  if (!nome.trim()) return 'Nome obrigatório';
  return '';
}

export function validarEmail(email) {
  if (!email.trim()) return 'Email obrigatório';
  if (!emailValido(email)) return 'Email inválido';
  return '';
}

export function validarSenha(senha) {
  if (!senha) return 'Senha obrigatória';
  if (senha.length < 6) return 'Mínimo 6 caracteres';
  return '';
}

export function validarConfirmacao(senha, confirmacao) {
  if (!confirmacao) return 'Confirme a senha';
  if (senha !== confirmacao) return 'As senhas não coincidem';
  return '';
}
