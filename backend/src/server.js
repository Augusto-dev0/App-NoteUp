const app = require('./app');

const porta = Number(process.env.PORT) || 3000;

// 0.0.0.0 permite que o celular, na mesma rede Wi-Fi, acesse o backend do computador.
app.listen(porta, '0.0.0.0', () => {
  console.log(`NoteUp API rodando na porta ${porta}`);
  console.log(`Teste no navegador: http://localhost:${porta}/saude`);
});
