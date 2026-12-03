import { Body, Controller, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { CalculosService } from './calculos.service';
import { CalcularDto, PedidoLembreteDto } from './dto/calcular.dto';

@ApiTags('Calculadora')
@Controller('calculos')
export class CalculosController {
  constructor(private readonly calculos: CalculosService) {}

  @Post()
  @HttpCode(201)
  // Rota pública: limite de 20 cálculos por minuto por IP contra abuso
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Calcula dose e duração da embalagem', description: 'Público. Usa uma regra ativa cadastrada pela loja; se não houver regra compatível, retorna 422. O lembrete opcional exige consentimento.' })
  @ApiBody({ type: CalcularDto })
  @ApiResponse({ status: 201, description: 'Cálculo registrado no histórico.', schema: { example: { id: '11111111-1111-4111-8111-111111111111', produto: { id: '22222222-2222-4222-8222-222222222222', nome: 'Produto fictício' }, especie: { id: 1, nome: 'Espécie Exemplo' }, medida: 12.5, quantidade: 1, unidade: 'G', dosePorAplicacao: 100, totalPorAplicacao: 100, vezesPorDia: 2, intervaloDias: 1, aplicacoesPorEmbalagem: 150, duracaoDias: 75, dataTermino: '2026-12-03', embalagemInsuficiente: false, fonte: 'Fonte fictícia de demonstração', lembreteAgendadoPara: null, aviso: 'Orientação calculada a partir da tabela do fabricante cadastrada pela loja. Não substitui a avaliação de um médico-veterinário ou engenheiro-agrônomo. Em caso de dúvida, sintomas ou animal doente, procure um profissional.' } } })
  @ApiErrosSwagger(400, 404, 422, 429, 500)
  calcular(@Body() dto: CalcularDto) {
    return this.calculos.calcular(dto);
  }

  @Post(':id/lembrete')
  @HttpCode(201)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Agenda lembrete para um cálculo recente', description: 'Público. O cálculo precisa ter menos de 2 horas, ainda não possuir lembrete e permitir o agendamento. O corpo exige consentimento explícito.' })
  @ApiParam({ name: 'id', type: String, description: 'UUID do cálculo recém-realizado.' })
  @ApiBody({ type: PedidoLembreteDto })
  @ApiResponse({ status: 201, description: 'Lembrete agendado.', schema: { example: { lembreteAgendadoPara: '2026-12-10T12:00:00.000Z' } } })
  @ApiErrosSwagger(400, 404, 409, 422, 429, 500)
  pedirLembrete(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PedidoLembreteDto) {
    return this.calculos.pedirLembrete(id, dto);
  }
}
