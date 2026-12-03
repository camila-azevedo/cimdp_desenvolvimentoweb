import { BadRequestException, Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { randomBytes } from 'node:crypto';
import * as QRCode from 'qrcode';
import { JwtAuthGuard, PerfisGuard } from '../auth/guards';
import { Perfis } from '../auth/roles.decorator';
import { definirCabecalhoPaginacao, opcoesPaginacao } from '../common/paginacao';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';
import { CriarQrCodeDto } from './dto/qrcode.dto';
import { ListarQrCodesQueryDto } from './dto/listar-qrcodes-query.dto';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

/** Código curto, aleatório e sem caracteres confusos (0/O, 1/l) */
export function gerarCodigo(tamanho = 8): string {
  const bytes = randomBytes(tamanho);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join('');
}

@ApiTags('QR Codes')
@Controller('qrcodes')
export class QrCodesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  @Get('abrir/:codigo')
  @ApiOperation({ summary: 'Resolve QR Code escaneado', description: 'Público. Incrementa a contagem de leitura e retorna código e produto associado, se houver.' })
  @ApiParam({ name: 'codigo', type: String, description: 'Código QR de 4 a 16 caracteres: letras, números, hífen ou sublinhado.', example: 'CODIGO01' })
  @ApiResponse({ status: 200, description: 'QR ativo localizado; a leitura foi incrementada.', schema: { example: { codigo: 'CODIGO01', produtoId: '22222222-2222-4222-8222-222222222222' } } })
  @ApiErrosSwagger(404, 429, 500)
  async abrir(@Param('codigo') codigo: string) {
    if (!/^[A-Za-z0-9_-]{4,16}$/.test(codigo)) throw new NotFoundException('QR Code inválido');
    const qr = await this.prisma.qrCode.findFirst({ where: { codigo, ativo: true } });
    if (!qr) throw new NotFoundException('QR Code não encontrado ou desativado');
    await this.prisma.qrCode.update({
      where: { id: qr.id },
      data: { leituras: { increment: 1 }, ultimaLeitura: new Date() },
    });
    return { codigo: qr.codigo, produtoId: qr.produtoId };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista QR Codes para impressão', description: 'Exige Bearer JWT válido; qualquer perfil autenticado pode acessar. Ordena por criação decrescente e ID decrescente.' })
  @ApiQuery({ name: 'page', type: Number, required: false, description: 'Página (padrão 1; máximo 1.000.000)' })
  @ApiQuery({ name: 'limit', type: Number, required: false, description: 'Itens por página (padrão 50; máximo 100)' })
  @ApiResponse({ status: 200, description: 'Array paginado, com URL, imagem Data URL, produto associado e contagem de cálculos.', headers: { 'X-Pagination': { description: 'Objeto JSON serializado com page, limit, total e totalPages.', schema: { type: 'string', example: '{"page":1,"limit":50,"total":3,"totalPages":1}' } } }, schema: { type: 'array', items: { type: 'object' }, example: [{ id: '44444444-4444-4444-8444-444444444444', codigo: 'CODIGO01', descricao: 'Local fictício de instalação', produtoId: null, leituras: 0, ultimaLeitura: null, ativo: true, criadoEm: '2026-12-03T12:00:00.000Z', produto: null, _count: { calculos: 0 }, url: 'https://exemplo.invalid/q/CODIGO01', imagem: 'data:image/png;base64,<conteúdo gerado>' }] } })
  @ApiErrosSwagger(400, 401, 429, 500)
  async listar(@Query() query: ListarQrCodesQueryDto, @Res({ passthrough: true }) response: Response) {
    const [qrs, total] = await this.prisma.$transaction([
      this.prisma.qrCode.findMany({
        orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
        ...opcoesPaginacao(query),
        include: { produto: { select: { nome: true } }, _count: { select: { calculos: true } } },
      }),
      this.prisma.qrCode.count(),
    ]);
    const urlFront = this.config.get('FRONTEND_URL', 'http://localhost:5173');
    const itens = await Promise.all(
      qrs.map(async (qr) => {
        const url = `${urlFront}/q/${qr.codigo}`;
        return { ...qr, url, imagem: await QRCode.toDataURL(url, { width: 320, margin: 2 }) };
      }),
    );
    definirCabecalhoPaginacao(response, query, total);
    return itens;
  }

  @Post()
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('ADMIN', 'FUNCIONARIO')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Gera QR Code', description: 'Exige Bearer JWT e perfil ADMIN ou FUNCIONARIO. O código é gerado pelo servidor; se informado, o produto precisa estar ativo.' })
  @ApiBody({ type: CriarQrCodeDto })
  @ApiResponse({ status: 201, description: 'QR Code criado.', schema: { example: { id: '44444444-4444-4444-8444-444444444444', codigo: 'CODIGO01', descricao: 'Local fictício de instalação', produtoId: null, leituras: 0, ultimaLeitura: null, ativo: true, criadoEm: '2026-12-03T12:00:00.000Z' } } })
  @ApiErrosSwagger(400, 401, 403, 422, 429, 500)
  async criar(@Body() dto: CriarQrCodeDto) {
    // QR para produto inativo levaria o cliente a "Produto não encontrado"
    if (dto.produtoId && !(await this.prisma.produto.findFirst({ where: { id: dto.produtoId, ativo: true }, select: { id: true } }))) {
      throw new BadRequestException('Escolha um produto ativo para o QR Code');
    }
    return this.prisma.qrCode.create({ data: { ...dto, codigo: gerarCodigo() } });
  }

  @Patch(':id/desativar')
  @UseGuards(JwtAuthGuard, PerfisGuard)
  @Perfis('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Desativa QR Code', description: 'Exige Bearer JWT e perfil ADMIN. Preserva o registro e seus cálculos históricos.' })
  @ApiParam({ name: 'id', type: String, description: 'UUID do QR Code.' })
  @ApiResponse({ status: 200, description: 'QR Code desativado.', schema: { example: { id: '44444444-4444-4444-8444-444444444444', codigo: 'CODIGO01', descricao: 'Local fictício de instalação', produtoId: null, leituras: 0, ultimaLeitura: null, ativo: false, criadoEm: '2026-12-03T12:00:00.000Z' } } })
  @ApiErrosSwagger(400, 401, 403, 404, 429, 500)
  desativar(@Param('id', ParseUUIDPipe) id: string) {
    return this.prisma.qrCode.update({ where: { id }, data: { ativo: false } });
  }
}
