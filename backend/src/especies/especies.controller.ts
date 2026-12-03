import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Espécies')
@Controller('especies')
export class EspeciesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Lista espécies de animais e culturas', description: 'Público. Ordena por tipo e nome.' })
  @ApiResponse({ status: 200, description: 'Espécies disponíveis.', schema: { type: 'array', items: { type: 'object' }, example: [{ id: 1, nome: 'Espécie Exemplo', tipo: 'ANIMAL' }] } })
  @ApiErrosSwagger(429, 500)
  listar() {
    return this.prisma.especie.findMany({ orderBy: [{ tipo: 'asc' }, { nome: 'asc' }] });
  }
}
