import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CriarQrCodeDto {
  @ApiProperty({ example: 'Local fictício de instalação', minLength: 3, maxLength: 120 })
  @IsString() @MinLength(3) @MaxLength(120)
  descricao: string;

  @ApiPropertyOptional({ description: 'Se informado, o QR já abre a calculadora com o produto escolhido', format: 'uuid' })
  @IsOptional() @IsUUID()
  produtoId?: string;
}
