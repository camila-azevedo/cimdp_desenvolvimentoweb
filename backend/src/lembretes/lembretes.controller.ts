import { Controller, Get, HttpCode, Optional, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { JwtAuthGuard, PerfisGuard } from '../auth/guards';
import { Perfis } from '../auth/roles.decorator';
import { definirCabecalhoPaginacao } from '../common/paginacao';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { LembretesService } from './lembretes.service';
import { ListarLembretesQueryDto } from './dto/listar-lembretes-query.dto';
import { Mensageiro } from './mensageiro/mensageiro';
import { MensageiroSimulado } from './mensageiro/mensageiro-simulado';

@ApiTags('Lembretes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PerfisGuard)
@Controller('lembretes')
export class LembretesController {
  constructor(
    private readonly lembretes: LembretesService,
    @Optional() private readonly mensageiro?: Mensageiro,
  ) {}

  @Get()
  @Perfis('ADMIN', 'FUNCIONARIO')
  @ApiOperation({ summary: 'Lista lembretes', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. Ordena por data de envio crescente e ID crescente.' })
  @ApiQuery({ name: 'page', type: Number, required: false, description: 'Página (padrão 1; máximo 1.000.000)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, description: 'Itens por página (padrão 50; máximo 100)' })
  @ApiResponse({ status: 200, description: 'Array paginado; dados pessoais limitados ao nome do cliente.', headers: { 'X-Pagination': { description: 'Objeto JSON serializado com page, limit, total e totalPages.', schema: { type: 'string', example: '{"page":1,"limit":50,"total":125,"totalPages":3}' } } }, schema: { type: 'array', items: { type: 'object' }, example: [{ id: '55555555-5555-4555-8555-555555555555', enviarEm: '2026-12-10T12:00:00.000Z', status: 'PENDENTE', tentativas: 0, enviadoEm: null, cliente: { nome: 'Cliente Exemplo' }, calculo: { dataTermino: '2026-12-13T00:00:00.000Z', produto: { nome: 'Produto fictício' } } }] } })
  @ApiErrosSwagger(400, 401, 403, 429, 500)
  async listar(@Query() query: ListarLembretesQueryDto, @Res({ passthrough: true }) response: Response) {
    const pagina = await this.lembretes.listar(query);
    definirCabecalhoPaginacao(response, query, pagina.total);
    return pagina.itens;
  }

  @Post('processar')
  @HttpCode(200)
  @Perfis('ADMIN')
  @ApiOperation({ summary: 'Processa lembretes vencidos agora', description: 'Exige Bearer JWT e perfil ADMIN. Reserva e processa até 50 lembretes vencidos.' })
  @ApiResponse({ status: 200, description: 'Quantidade enviada e com falha durante esta execução.', schema: { example: { enviados: 2, falhas: 0 } } })
  @ApiErrosSwagger(401, 403, 429, 500)
  processar() {
    return this.lembretes.processarPendentes();
  }

  @Get('simulador')
  @Perfis('ADMIN')
  @ApiOperation({ summary: 'Lista mensagens do WhatsApp simulado', description: 'Exige Bearer JWT e perfil ADMIN. Retorna as mensagens em memória quando o mensageiro simulado está ativo; caso contrário retorna array vazio.' })
  @ApiResponse({ status: 200, description: 'Mensagens simuladas recentes, em memória; máximo de 50.', schema: { type: 'array', items: { type: 'object' }, example: [{ telefone: '5511999999999', texto: 'Mensagem fictícia com link de descadastro.', em: '2026-12-03T12:00:00.000Z' }] } })
  @ApiErrosSwagger(401, 403, 429, 500)
  simulador() {
    return this.mensageiro instanceof MensageiroSimulado ? this.mensageiro.enviadas : [];
  }
}
