import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CriarQrCodeDto {
  @ApiProperty({ example: 'Balcão principal' })
  @IsString({ message: 'Diga onde o QR Code vai ficar' })
  @MinLength(3, { message: 'Diga onde o QR Code vai ficar (pelo menos 3 caracteres)' })
  @MaxLength(120, { message: 'A descrição pode ter no máximo 120 caracteres' })
  descricao: string;

  @ApiPropertyOptional({ description: 'Se informado, o QR já abre a calculadora com o produto escolhido' })
  @IsOptional() @IsUUID('all', { message: 'Produto inválido' })
  produtoId?: string;
}
