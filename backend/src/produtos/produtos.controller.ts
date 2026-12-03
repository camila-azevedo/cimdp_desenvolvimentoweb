import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { JwtAuthGuard, PerfisGuard } from '../auth/guards';
import { Perfis } from '../auth/roles.decorator';
import { definirCabecalhoPaginacao, opcoesPaginacao } from '../common/paginacao';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';
import { FiltroProdutosQueryDto } from './dto/filtro-produtos-query.dto';
import { ListarProdutosQueryDto } from './dto/listar-produtos-query.dto';
import { AtualizarProdutoDto, CriarProdutoDto } from './dto/produto.dto';

@ApiTags('Produtos')
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Lista produtos disponíveis para cálculo', description: 'Público. Retorna produtos ativos com regra ativa; aceita filtro opcional por categoria e ordena pelo nome.' })
  @ApiQuery({ name: 'categoria', enum: ['RACAO', 'MEDICAMENTO', 'ADUBO', 'SUPLEMENTO'], required: false })
  @ApiResponse({ status: 200, description: 'Produtos disponíveis.', schema: { type: 'array', items: { type: 'object' }, example: [{ id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício', marca: 'Marca Exemplo', categoria: 'RACAO', conteudoEmbalagem: '15000.00', unidade: 'G', descricao: null }] } })
  @ApiErrosSwagger(400, 429, 500)
  listar(@Query() query: FiltroProdutosQueryDto) {
    return this.prisma.produto.findMany({
      where: { ativo: true, categoria: query.categoria, regras: { some: { ativa: true } } },
      orderBy: { nome: 'asc' },
      select: { id: true, nome: true, marca: true, categoria: true, conteudoEmbalagem: true, unidade: true, descricao: true },
    });
  }

  @Get('todos')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista todos os produtos do painel', description: 'Exige Bearer JWT válido; qualquer perfil autenticado pode acessar. Inclui produtos inativos e sem regra, ordenados por nome e ID.' })
  @ApiQuery({ name: 'page', type: Number, required: false, description: 'Página (padrão 1; máximo 1.000.000)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, description: 'Itens por página (padrão 50; máximo 100)' })
  @ApiResponse({ status: 200, description: 'Array paginado; os metadados ficam em X-Pagination.', headers: { 'X-Pagination': { description: 'Objeto JSON serializado com page, limit, total e totalPages.', schema: { type: 'string', example: '{"page":1,"limit":50,"total":125,"totalPages":3}' } } }, schema: { type: 'array', items: { type: 'object' }, example: [{ id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício', marca: 'Marca Exemplo', categoria: 'RACAO', conteudoEmbalagem: '15000.00', unidade: 'G', descricao: null, ativo: true, criadoEm: '2026-12-03T12:00:00.000Z', _count: { regras: 1, calculos: 2 } }] } })
  @ApiErrosSwagger(400, 401, 429, 500)
  async listarTodos(@Query() query: ListarProdutosQueryDto, @Res({ passthrough: true }) response: Response) {
    const [produtos, total] = await this.prisma.$transaction([
      this.prisma.produto.findMany({
        orderBy: [{ nome: 'asc' }, { id: 'asc' }],
        ...opcoesPaginacao(query),
        include: { _count: { select: { regras: { where: { ativa: true } }, calculos: true } } },
      }),
      this.prisma.produto.count(),
    ]);
    definirCabecalhoPaginacao(response, query, total);
    return produtos;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta produto e espécies atendidas', description: 'Público. Retorna apenas produto ativo e espécies com regra ativa.' })
  @ApiParam({ name: 'id', type: String, description: 'UUID do produto.' })
  @ApiResponse({ status: 200, description: 'Produto com espécies atendidas.', schema: { example: { id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício', marca: 'Marca Exemplo', categoria: 'RACAO', conteudoEmbalagem: '15000.00', unidade: 'G', descricao: null, especies: [{ id: 1, nome: 'Espécie Exemplo', tipo: 'ANIMAL' }] } } })
  @ApiErrosSwagger(400, 404, 429, 500)
  async detalhe(@Param('id', ParseUUIDPipe) id: string) {
    const produto = await this.prisma.produto.findFirst({
      where: { id, ativo: true },
      select: {
        id: true, nome: true, marca: true, categoria: true, conteudoEmbalagem: true, unidade: true, descricao: true,
        regras: { where: { ativa: true }, select: { especie: true }, distinct: ['especieId'] },
      },
    });
    if (!produto) throw new NotFoundException('Produto não encontrado');
    const { regras, ...dados } = produto;
    return { ...dados, especies: regras.map((r) => r.especie) };
  }

  @Post()
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('ADMIN', 'FUNCIONARIO')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cadastra produto', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO.' })
  @ApiBody({ type: CriarProdutoDto })
  @ApiResponse({ status: 201, description: 'Produto cadastrado.', schema: { example: { id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício', marca: 'Marca Exemplo', categoria: 'RACAO', conteudoEmbalagem: '15000.00', unidade: 'G', descricao: null, ativo: true, criadoEm: '2026-12-03T12:00:00.000Z' } } })
  @ApiErrosSwagger(400, 401, 403, 422, 429, 500)
  criar(@Body() dto: CriarProdutoDto) {
    return this.prisma.produto.create({ data: dto });
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('ADMIN', 'FUNCIONARIO')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza ou desativa produto', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. Atualização parcial; a desativação preserva o histórico.' })
  @ApiParam({ name: 'id', type: String, description: 'UUID do produto.' })
  @ApiBody({ type: AtualizarProdutoDto })
  @ApiResponse({ status: 200, description: 'Produto atualizado.', schema: { example: { id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício', marca: 'Marca Exemplo', categoria: 'RACAO', conteudoEmbalagem: '15000.00', unidade: 'G', descricao: null, ativo: false, criadoEm: '2026-12-03T12:00:00.000Z' } } })
  @ApiErrosSwagger(400, 401, 403, 404, 422, 429, 500)
  atualizar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AtualizarProdutoDto) {
    return this.prisma.produto.update({ where: { id }, data: dto });
  }
}
