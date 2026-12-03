-- Ambientes (salas, laboratórios, etc.)
CREATE TABLE ambientes (
  id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome  TEXT NOT NULL CHECK (length(btrim(nome)) > 0)
);
CREATE UNIQUE INDEX ux_ambientes_nome ON ambientes (lower(nome));

-- Chamados
CREATE TABLE chamados (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ambiente_id   BIGINT NOT NULL REFERENCES ambientes(id),
  titulo        TEXT NOT NULL CHECK (length(btrim(titulo)) > 0),
  descricao     TEXT NOT NULL CHECK (length(btrim(descricao)) > 0),
  prioridade    TEXT NOT NULL DEFAULT 'baixa'
                CHECK (prioridade IN ('baixa', 'media', 'alta')),
  situacao      TEXT NOT NULL DEFAULT 'aberto'
                CHECK (situacao IN ('aberto', 'em atendimento', 'concluido')),
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  concluido_em  TIMESTAMPTZ,
  CHECK ((situacao = 'concluido') = (concluido_em IS NOT NULL))
);

CREATE INDEX ix_chamados_situacao ON chamados (situacao);
CREATE INDEX ix_chamados_ambiente ON chamados (ambiente_id);
CREATE INDEX ix_chamados_criado   ON chamados (criado_em DESC);

-- Histórico de mudanças de situação
CREATE TABLE historico_situacoes (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chamado_id    UUID NOT NULL REFERENCES chamados(id) ON DELETE CASCADE,
  de_situacao   TEXT,
  para_situacao TEXT NOT NULL,
  alterado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_historico_chamado ON historico_situacoes (chamado_id);

-- Regra de transição: aberto -> em atendimento -> concluido
CREATE OR REPLACE FUNCTION validar_transicao() RETURNS trigger AS $$
BEGIN
  IF NEW.situacao <> OLD.situacao THEN
    IF NOT ((OLD.situacao = 'aberto'         AND NEW.situacao = 'em atendimento')
         OR (OLD.situacao = 'em atendimento' AND NEW.situacao = 'concluido')) THEN
      RAISE EXCEPTION 'Transição inválida: % -> %', OLD.situacao, NEW.situacao;
    END IF;
    NEW.concluido_em := CASE WHEN NEW.situacao = 'concluido' THEN now() END;
    INSERT INTO historico_situacoes (chamado_id, de_situacao, para_situacao)
    VALUES (OLD.id, OLD.situacao, NEW.situacao);
  END IF;
  NEW.atualizado_em := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_chamados_transicao
BEFORE UPDATE ON chamados
FOR EACH ROW EXECUTE FUNCTION validar_transicao();