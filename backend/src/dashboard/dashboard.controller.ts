import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Painel')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Indicadores do painel', description: 'Exige Authorization: Bearer <JWT> válido. O handler não restringe acesso por perfil.' })
  @ApiResponse({ status: 200, description: 'Totais, contagens recentes e até cinco produtos mais calculados.', schema: { example: { calculosTotal: 125, calculosUltimos30Dias: 18, clientesComLembrete: 6, lembretesPendentes: 2, lembretesEnviados: 12, leiturasQrCode: 41, produtosMaisCalculados: [{ produto: 'Produto fictício', calculos: 8 }] } } })
  @ApiErrosSwagger(401, 429, 500)
  async indicadores() {
    const trintaDias = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [calculos, calculos30, clientes, pendentes, enviados, leituras, porProduto] = await Promise.all([
      this.prisma.calculo.count(),
      this.prisma.calculo.count({ where: { criadoEm: { gte: trintaDias } } }),
      this.prisma.cliente.count({ where: { consentimento: true } }),
      this.prisma.lembrete.count({ where: { status: { in: ['PENDENTE', 'FALHOU'] } } }),
      this.prisma.lembrete.count({ where: { status: 'ENVIADO' } }),
      this.prisma.qrCode.aggregate({ _sum: { leituras: true } }),
      this.prisma.calculo.groupBy({ by: ['produtoId'], _count: { _all: true }, orderBy: { _count: { produtoId: 'desc' } }, take: 5 }),
    ]);

    const nomes = await this.prisma.produto.findMany({
      where: { id: { in: porProduto.map((p) => p.produtoId) } },
      select: { id: true, nome: true },
    });
    const nomePorId = new Map(nomes.map((n) => [n.id, n.nome]));

    return {
      calculosTotal: calculos,
      calculosUltimos30Dias: calculos30,
      clientesComLembrete: clientes,
      lembretesPendentes: pendentes,
      lembretesEnviados: enviados,
      leiturasQrCode: leituras._sum.leituras ?? 0,
      produtosMaisCalculados: porProduto.map((p) => ({ produto: nomePorId.get(p.produtoId) ?? '-', calculos: p._count._all })),
    };
  }
}
