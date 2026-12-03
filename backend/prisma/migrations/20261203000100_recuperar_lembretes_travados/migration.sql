-- =============================================================================
-- CIMDP | Migration 3 - recuperar lembretes travados em ENVIANDO
--
-- Se a API cair (ou der erro) depois de reservar um lembrete e antes de gravar
-- o resultado, ele ficava em ENVIANDO para sempre e nunca era enviado.
-- Agora a reserva guarda a hora em "reservado_em" e, depois de 15 minutos sem
-- resposta, o lembrete volta a poder ser reservado (conta como nova tentativa).
-- =============================================================================

ALTER TABLE "tbl_007_lembretes" ADD COLUMN "reservado_em" TIMESTAMPTZ(3);

-- Quem já está travado agora fica liberado na próxima execução
UPDATE "tbl_007_lembretes" SET "reservado_em" = now() - interval '1 day' WHERE "status" = 'ENVIANDO';

CREATE OR REPLACE FUNCTION "fn_reservar_lembretes"(p_limite INTEGER)
RETURNS SETOF "tbl_007_lembretes"
LANGUAGE sql AS $$
    UPDATE "tbl_007_lembretes" l
       SET "status" = 'ENVIANDO',
           "reservado_em" = now()
     WHERE l."id" IN (
            SELECT "id" FROM "tbl_007_lembretes"
             WHERE ("status" IN ('PENDENTE', 'FALHOU')
                    OR ("status" = 'ENVIANDO' AND "reservado_em" < now() - interval '15 minutes'))
               AND "tentativas" < 5
               AND "enviar_em" <= now()
             ORDER BY "enviar_em"
             LIMIT p_limite
             FOR UPDATE SKIP LOCKED)
    RETURNING l.*;
$$;

-- O descadastro também cancela os que estavam travados em ENVIANDO
CREATE OR REPLACE FUNCTION "fn_cancelar_lembretes_sem_consentimento"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF OLD."consentimento" AND NOT NEW."consentimento" THEN
        UPDATE "tbl_007_lembretes"
           SET "status" = 'CANCELADO'
         WHERE "cliente_id" = NEW."id"
           AND "status" IN ('PENDENTE', 'FALHOU', 'ENVIANDO');
    END IF;
    RETURN NEW;
END;
$$;
