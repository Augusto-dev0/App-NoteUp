-- ============================================================
-- NoteUp - Dados de exemplo (opcional)
-- Rode depois do schema.sql:  npm run banco:seed  (dentro de backend/)
-- Pode ser executado varias vezes: ele recria o usuario de teste do zero.
--
-- Usuario de teste:  demo@noteup.com   senha: 123456
-- ============================================================
USE `app_Lembretes`;

-- Apaga o usuario de teste antigo (listas, lembretes e subtarefas dele saem junto)
DELETE FROM `usuarios` WHERE `email` = 'demo@noteup.com';

INSERT INTO `usuarios` (`nome`, `email`, `senha_hash`)
VALUES ('Usuario Demo', 'demo@noteup.com', '$2b$10$oe9YZuAjyRpF9Ca62VGxsO7U7ibIfaz0utX1lQIYcn0AHUHy027py');
SET @usuario = LAST_INSERT_ID();

INSERT INTO `listas` (`usuario_id`, `nome`, `cor`, `icone`) VALUES (@usuario, 'Faculdade', '#3949AB', 'book');
SET @faculdade = LAST_INSERT_ID();

INSERT INTO `listas` (`usuario_id`, `nome`, `cor`, `icone`) VALUES (@usuario, 'Casa', '#43A047', 'home');
SET @casa = LAST_INSERT_ID();

-- Lembrete com subtarefas
INSERT INTO `lembretes` (`usuario_id`, `lista_id`, `titulo`, `notas`, `data_hora`, `tem_hora`, `categoria`, `prioridade`, `antecipacao`)
VALUES (@usuario, @faculdade, 'Entregar projeto AV2', 'Subir tudo no Classroom', '2026-12-03 20:00:00', 1, 'Estudo', 'alta', '1d');
SET @projeto = LAST_INSERT_ID();

INSERT INTO `subtarefas` (`lembrete_id`, `titulo`, `concluida`) VALUES
  (@projeto, 'Gravar o video', 0),
  (@projeto, 'Revisar o README', 1),
  (@projeto, 'Conferir o relatorio de participacao', 0);

-- Antecipacao personalizada (2 horas antes)
INSERT INTO `lembretes` (`usuario_id`, `lista_id`, `titulo`, `data_hora`, `tem_hora`, `categoria`, `prioridade`, `antecipacao`, `antecipacao_valor`, `antecipacao_unidade`)
VALUES (@usuario, @faculdade, 'Ensaiar apresentacao', '2026-12-02 19:00:00', 1, 'Estudo', 'media', 'personalizado', 2, 'horas');

-- Lembrete so com data (sem hora) e repeticao mensal
INSERT INTO `lembretes` (`usuario_id`, `lista_id`, `titulo`, `data_hora`, `tem_hora`, `categoria`, `prioridade`, `repeticao`)
VALUES (@usuario, @casa, 'Pagar conta de luz', '2026-12-10 00:00:00', 0, 'Contas', 'media', 'mensal');

-- Lembrete ja concluido, sem lista
INSERT INTO `lembretes` (`usuario_id`, `titulo`, `data_hora`, `tem_hora`, `prioridade`, `concluido`)
VALUES (@usuario, 'Comprar presente', '2026-12-20 15:00:00', 1, 'baixa', 1);

-- Lembrete que ja esta na lixeira
INSERT INTO `lembretes` (`usuario_id`, `lista_id`, `titulo`, `notas`, `data_hora`, `tem_hora`, `deletado_em`)
VALUES (@usuario, @casa, 'Lembrete na lixeira', 'Exemplo de item excluido', '2026-12-05 10:00:00', 1, '2026-11-20 10:00:00');
