-- ============================================================
-- NoteUp - Esquema do banco de dados
-- Funciona em MySQL 8+ e MariaDB 10.4+ (o que vem no XAMPP).
--
-- Para criar o banco, escolha uma das opcoes:
--   1) Dentro da pasta backend:  npm run banco
--   2) Terminal:                 mysql -u root -p < banco/schema.sql
--   3) phpMyAdmin:               aba Importar > escolher este arquivo
--
-- Se voce ja tem uma versao antiga do banco app_Lembretes, apague antes:
--   DROP DATABASE app_Lembretes;
-- ============================================================

CREATE DATABASE IF NOT EXISTS `app_Lembretes`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `app_Lembretes`;

-- ------------------------------------------------------------
-- 1) usuarios
-- A foto fica guardada como texto (data URI em base64).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nome`        VARCHAR(100) NOT NULL,
  `email`       VARCHAR(70)  NOT NULL,
  `senha_hash`  VARCHAR(255) NOT NULL,
  `foto`        MEDIUMTEXT   NULL,
  `criado_em`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_usuarios_email` (`email`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2) listas  (um usuario tem varias listas)
-- A lixeira usa exclusao logica: quando deletado_em esta preenchido,
-- a lista aparece na Lixeira e nao nas listas normais.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `listas` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `usuario_id`  INT UNSIGNED NOT NULL,
  `nome`        VARCHAR(60)  NOT NULL,
  `cor`         VARCHAR(7)   NOT NULL,                   -- ex.: #4F46E5
  `icone`       VARCHAR(30)  NOT NULL DEFAULT 'list',    -- nome do icone Feather
  `criado_em`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `deletado_em` DATETIME     NULL,
  PRIMARY KEY (`id`),
  KEY `idx_listas_usuario` (`usuario_id`, `deletado_em`),
  CONSTRAINT `fk_listas_usuario` FOREIGN KEY (`usuario_id`)
    REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3) lembretes  (pertencem a um usuario e, opcionalmente, a uma lista)
-- tem_hora = 0 quando o usuario escolheu so a data.
-- antecipacao e repeticao guardam o id da opcao ("30min", "diario"...)
-- ou "personalizado" junto com valor e unidade.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `lembretes` (
  `id`                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `usuario_id`           INT UNSIGNED NOT NULL,
  `lista_id`             INT UNSIGNED NULL,
  `titulo`               VARCHAR(150) NOT NULL,
  `notas`                TEXT         NULL,
  `data_hora`            DATETIME     NOT NULL,
  `tem_hora`             TINYINT(1)   NOT NULL DEFAULT 1,
  `categoria`            VARCHAR(50)  NULL,
  `url`                  VARCHAR(500) NULL,
  `prioridade`           ENUM('baixa','media','alta') NULL,
  `antecipacao`          VARCHAR(20)  NULL,
  `antecipacao_valor`    INT UNSIGNED NULL,
  `antecipacao_unidade`  ENUM('minutos','horas','dias','semanas','meses') NULL,
  `repeticao`            VARCHAR(20)  NULL,
  `repeticao_valor`      INT UNSIGNED NULL,
  `repeticao_unidade`    ENUM('horas','dias','semanas','meses') NULL,
  `concluido`            TINYINT(1)   NOT NULL DEFAULT 0,
  `criado_em`            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em`        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deletado_em`          DATETIME     NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lembretes_usuario` (`usuario_id`, `deletado_em`),
  KEY `idx_lembretes_lista` (`lista_id`),
  CONSTRAINT `fk_lembretes_usuario` FOREIGN KEY (`usuario_id`)
    REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lembretes_lista` FOREIGN KEY (`lista_id`)
    REFERENCES `listas` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4) subtarefas  (um lembrete tem varias subtarefas)
-- Apagar o lembrete de vez apaga as subtarefas dele.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `subtarefas` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `lembrete_id`  INT UNSIGNED NOT NULL,
  `titulo`       VARCHAR(150) NOT NULL,
  `concluida`    TINYINT(1)   NOT NULL DEFAULT 0,
  `criado_em`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_subtarefas_lembrete` (`lembrete_id`),
  CONSTRAINT `fk_subtarefas_lembrete` FOREIGN KEY (`lembrete_id`)
    REFERENCES `lembretes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
