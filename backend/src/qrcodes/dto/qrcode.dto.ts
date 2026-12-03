import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CriarQrCodeDto {
  @ApiProperty({ example: 'Local fictício de instalação', minLength: 3, maxLength: 120 })
  @IsString({ message: 'Diga onde o QR Code vai ficar' })
  @MinLength(3, { message: 'Diga onde o QR Code vai ficar (pelo menos 3 caracteres)' })
  @MaxLength(120, { message: 'A descrição pode ter no máximo 120 caracteres' })
  descricao: string;

  @ApiPropertyOptional({ description: 'Se informado, o QR já abre a calculadora com o produto escolhido', format: 'uuid' })
  @IsOptional() @IsUUID('all', { message: 'Produto inválido' })
  produtoId?: string;
}
