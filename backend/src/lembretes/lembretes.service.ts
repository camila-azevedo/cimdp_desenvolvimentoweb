import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { opcoesPaginacao } from '../common/paginacao';
import { PrismaService } from '../prisma/prisma.service';
import { Mensageiro } from './mensageiro/mensageiro';
import { ListarLembretesQueryDto } from './dto/listar-lembretes-query.dto';

interface LembreteReservado {
  id: string;
  calculo_id: string;
  cliente_id: string;
  tentativas: number;
}

export function montarTextoLembrete(p: {
  nome: string; produto: string; dataTermino: Date; linkDescadastro: string;
}): string {
  const data = p.dataTermino.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  return (
    `Olá, ${p.nome}! Pelo cálculo que você fez na loja, o produto "${p.produto}" ` +
    `deve acabar por volta de ${data}. Que tal já garantir o próximo? ` +
    `Para não receber mais lembretes: ${p.linkDescadastro}`
  );
}

@Injectable()
export class LembretesService {
  private readonly logger = new Logger(LembretesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mensageiro: Mensageiro,
    private readonly config: ConfigService,
  ) {}

  /**
   * Envia os lembretes vencidos. A função do banco fn_reservar_lembretes
   * marca os lembretes como ENVIANDO de forma atômica, então mesmo com duas
   * instâncias da API rodando, cada lembrete é enviado uma única vez.
   */
  async processarPendentes(limite = 50): Promise<{ enviados: number; falhas: number }> {
    const reservados = await this.prisma.$queryRaw<LembreteReservado[]>`
      SELECT id, calculo_id, cliente_id, tentativas FROM fn_reservar_lembretes(${limite}::int)`;

    let enviados = 0;
    let falhas = 0;
    const urlFront = this.config.get('FRONTEND_URL', 'http://localhost:5173');

    for (const r of reservados) {
      // Tudo dentro do try: qualquer erro (banco ou WhatsApp) devolve o lembrete
      // para FALHOU em vez de deixá-lo travado em ENVIANDO e parar o laço.
      // As gravações só valem se o lembrete ainda estiver ENVIANDO: se o cliente
      // se descadastrou no meio do envio, o CANCELADO não é sobrescrito.
      const reservado = { id: r.id, status: 'ENVIANDO' as const };
      try {
        const dados = await this.prisma.lembrete.findUniqueOrThrow({
          where: { id: r.id },
          include: { cliente: true, calculo: { include: { produto: true } } },
        });
        await this.mensageiro.enviar(
          dados.cliente.whatsapp,
          montarTextoLembrete({
            nome: dados.cliente.nome,
            produto: dados.calculo.produto.nome,
            dataTermino: dados.calculo.dataTermino,
            linkDescadastro: `${urlFront}/descadastro/${dados.cliente.tokenDescadastro}`,
          }),
        );
        await this.prisma.lembrete.updateMany({
          where: reservado,
          data: { status: 'ENVIADO', enviadoEm: new Date(), tentativas: { increment: 1 }, ultimoErro: null },
        });
        enviados++;
      } catch (erro) {
        falhas++;
        // Volta para FALHOU: o agendador tenta de novo, até 5 vezes. Se nem isso
        // gravar (banco fora do ar), a reserva expira em 15 min e ele é retomado.
        await this.prisma.lembrete
          .updateMany({
            where: reservado,
            data: { status: 'FALHOU', tentativas: { increment: 1 }, ultimoErro: String((erro as Error)?.message).slice(0, 300) },
          })
          .catch((e: Error) => this.logger.error(`Não foi possível registrar a falha do lembrete ${r.id}: ${e.message}`));
      }
    }
    if (reservados.length) this.logger.log(`Lembretes: ${enviados} enviados, ${falhas} falhas`);
    return { enviados, falhas };
  }

  async listar(query: ListarLembretesQueryDto) {
    const [itens, total] = await this.prisma.$transaction([
      this.prisma.lembrete.findMany({
        orderBy: [{ enviarEm: 'asc' }, { id: 'asc' }],
        ...opcoesPaginacao(query),
        select: {
          id: true, enviarEm: true, status: true, tentativas: true, enviadoEm: true,
          cliente: { select: { nome: true } },
          calculo: { select: { dataTermino: true, produto: { select: { nome: true } } } },
        },
      }),
      this.prisma.lembrete.count(),
    ]);
    return { itens, total };
  }
}
