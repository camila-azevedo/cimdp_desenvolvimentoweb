import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { PaginacaoQueryDto } from '../../common/paginacao.dto';

export class ListarRegrasQueryDto extends PaginacaoQueryDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('all', { message: 'Produto inválido' })
  produtoId?: string;
}