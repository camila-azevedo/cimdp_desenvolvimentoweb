import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { JwtAuthGuard, PerfisGuard } from '../auth/guards';
import { Perfis } from '../auth/roles.decorator';
import { Logado } from '../auth/usuario-logado';
import type { UsuarioLogado } from '../auth/usuario-logado';
import { definirCabecalhoPaginacao, opcoesPaginacao } from '../common/paginacao';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';
import { ListarRegrasQueryDto } from './dto/listar-regras-query.dto';
import { CriarRegraDto } from './dto/regra.dto';

/**
 * Regras de dosagem: a "tabela da bula" cadastrada e conferida pela loja.
 * Uma regra nunca é editada nem apagada, só desativada. Para mudar uma dose,
 * desativa-se a antiga e cadastra-se outra. Assim o histórico de cálculos
 * continua apontando para a regra que estava valendo na época.
 */
@ApiTags('Regras de dosagem')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PerfisGuard)
@Perfis('ADMIN', 'FUNCIONARIO')
@Controller('regras')
export class RegrasController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiQuery({ name: 'produtoId', required: false })
  @ApiQuery({ name: 'page', type: Number, required: false, description: 'Página (padrão 1; máximo 1.000.000)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, description: 'Itens por página (padrão 50; máximo 100)' })
  @ApiResponse({ status: 200, description: 'Array paginado na ordem produto, espécie e faixa.', headers: { 'X-Pagination': { description: 'Objeto JSON serializado com page, limit, total e totalPages.', schema: { type: 'string', example: '{"page":1,"limit":50,"total":125,"totalPages":3}' } } }, schema: { type: 'array', items: { type: 'object' }, example: [{ id: '33333333-3333-4333-8333-333333333333', produtoId: '22222222-2222-4222-8222-222222222222', especieId: 1, faixaMin: '1.00', faixaMax: '10.00', baseCalculo: 'POR_UNIDADE_DE_MEDIDA', doseValor: '1.000', vezesPorDia: 1, intervaloDias: 1, fonte: 'Fonte fictícia de demonstração', validadoPorId: '11111111-1111-4111-8111-111111111111', validadoEm: '2026-12-03T12:00:00.000Z', ativa: true, especie: { id: 1, nome: 'Espécie Exemplo', tipo: 'ANIMAL' }, produto: { nome: 'Produto fictício', unidade: 'G' }, validadoPor: { nome: 'Usuário Exemplo' } }] } })
  @ApiOperation({ summary: 'Lista regras de dosagem', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. produtoId é opcional; ordena por produto, espécie e faixa.' })
  @ApiErrosSwagger(400, 401, 403, 429, 500)
  async listar(@Query() query: ListarRegrasQueryDto, @Res({ passthrough: true }) response: Response) {
    const where = query.produtoId ? { produtoId: query.produtoId } : {};
    const [regras, total] = await this.prisma.$transaction([
      this.prisma.regraDosagem.findMany({
        where,
        orderBy: [{ produtoId: 'asc' }, { especieId: 'asc' }, { faixaMin: 'asc' }, { id: 'asc' }],
        ...opcoesPaginacao(query),
        include: {
          especie: true,
          produto: { select: { nome: true, unidade: true } },
          validadoPor: { select: { nome: true } },
        },
      }),
      this.prisma.regraDosagem.count({ where }),
    ]);
    definirCabecalhoPaginacao(response, query, total);
    return regras;
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra regra de dosagem', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. O usuário autenticado fica registrado como responsável pela validação.' })
  @ApiBody({ type: CriarRegraDto })
  @ApiResponse({ status: 201, description: 'Regra cadastrada e associada à espécie.', schema: { example: { id: '33333333-3333-4333-8333-333333333333', produtoId: '22222222-2222-4222-8222-222222222222', especieId: 1, faixaMin: '1.00', faixaMax: '10.00', baseCalculo: 'POR_UNIDADE_DE_MEDIDA', doseValor: '1.000', vezesPorDia: 1, intervaloDias: 1, fonte: 'Fonte fictícia de demonstração', validadoPorId: '11111111-1111-4111-8111-111111111111', validadoEm: '2026-12-03T12:00:00.000Z', ativa: true, especie: { id: 1, nome: 'Espécie Exemplo', tipo: 'ANIMAL' } } } })
  @ApiErrosSwagger(400, 401, 403, 409, 422, 429, 500)
  async criar(@Body() dto: CriarRegraDto, @Logado() usuario: UsuarioLogado) {
    if (dto.faixaMax <= dto.faixaMin) {
      throw new BadRequestException('O fim da faixa precisa ser maior que o início');
    }
    const produto = await this.prisma.produto.findUnique({ where: { id: dto.produtoId } });
    if (!produto) throw new BadRequestException('Produto não encontrado');

    // Comprimido não se divide em frações arbitrárias: a bula sempre traz
    // a quantidade de comprimidos por faixa de peso
    if (produto.unidade === 'COMPRIMIDO' && dto.baseCalculo !== 'FIXA') {
      throw new BadRequestException('Produtos em comprimido devem usar dose FIXA por faixa de peso, como na bula');
    }

    return this.prisma.regraDosagem.create({
      data: { ...dto, validadoPorId: usuario.id },
      include: { especie: true },
    });
  }

  @Patch(':id/desativar')
  @ApiOperation({ summary: 'Desativa regra de dosagem', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. Não apaga a regra nem altera cálculos históricos.' })
  @ApiParam({ name: 'id', type: String, description: 'UUID da regra.' })
  @ApiResponse({ status: 200, description: 'Regra desativada.', schema: { example: { id: '33333333-3333-4333-8333-333333333333', produtoId: '22222222-2222-4222-8222-222222222222', especieId: 1, faixaMin: '1.00', faixaMax: '10.00', baseCalculo: 'POR_UNIDADE_DE_MEDIDA', doseValor: '1.000', vezesPorDia: 1, intervaloDias: 1, fonte: 'Fonte fictícia de demonstração', validadoPorId: '11111111-1111-4111-8111-111111111111', validadoEm: '2026-12-03T12:00:00.000Z', ativa: false } } })
  @ApiErrosSwagger(400, 401, 403, 404, 429, 500)
  desativar(@Param('id', ParseUUIDPipe) id: string) {
    return this.prisma.regraDosagem.update({ where: { id }, data: { ativa: false } });
  }
}
