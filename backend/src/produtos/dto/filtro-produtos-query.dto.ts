import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CategoriaProduto } from '../../generated/prisma/enums';

export class FiltroProdutosQueryDto {
  @ApiPropertyOptional({ enum: CategoriaProduto })
  @IsOptional()
  @IsEnum(CategoriaProduto)
  categoria?: CategoriaProduto;
}