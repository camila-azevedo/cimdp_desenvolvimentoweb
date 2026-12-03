import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';

/** Usado pelo provedor de hospedagem para saber se a API está no ar */
@ApiTags('Saúde')
@SkipThrottle()
@Controller('saude')
export class SaudeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Verifica a disponibilidade da API e do banco', description: 'Público e excluído do throttling. Retorna 503 quando a consulta ao banco falha.' })
  @ApiResponse({ status: 200, description: 'API e banco disponíveis.', schema: { example: { status: 'ok', banco: 'ok' } } })
  @ApiResponse({ status: 503, description: 'Banco indisponível.', schema: { example: { status: 'erro', banco: 'indisponível' } } })
  @ApiErrosSwagger(500)
  async verificar() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', banco: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'erro', banco: 'indisponível' });
    }
  }
}
