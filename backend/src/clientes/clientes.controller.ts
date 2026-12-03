import { Controller, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Clientes (LGPD)')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Link enviado em toda mensagem. Retira o consentimento e, pelo trigger do
   * banco, cancela todos os lembretes pendentes do cliente.
   * Responde sempre igual, para não revelar se o token existe.
   */
  @Post('descadastro/:token')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Descadastra o cliente dos lembretes', description: 'Público. Atualiza o consentimento e cancela lembretes pendentes. A resposta é igual para token existente ou inexistente.' })
  @ApiParam({ name: 'token', type: String, description: 'Token UUID de descadastro recebido na mensagem.' })
  @ApiResponse({ status: 200, description: 'Confirmação genérica do descadastro.', schema: { example: { message: 'Pronto! Você não vai mais receber lembretes da loja.' } } })
  @ApiErrosSwagger(400, 429, 500)
  async descadastrar(@Param('token', ParseUUIDPipe) token: string) {
    await this.prisma.cliente.updateMany({
      where: { tokenDescadastro: token, consentimento: true },
      data: { consentimento: false },
    });
    return { message: 'Pronto! Você não vai mais receber lembretes da loja.' };
  }
}
