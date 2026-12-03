import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsPositive, IsString, Max, MaxLength, MinLength } from 'class-validator';
import { CategoriaProduto, UnidadeDose } from '../../generated/prisma/enums';

export class CriarProdutoDto {
  @ApiProperty({ example: 'Produto fictício para demonstração', minLength: 3, maxLength: 120 })
  @IsString() @MinLength(3) @MaxLength(120)
  nome: string;

  @ApiProperty({ example: 'Marca Fictícia', minLength: 2, maxLength: 80 })
  @IsString() @MinLength(2) @MaxLength(80)
  marca: string;

  @ApiProperty({ enum: CategoriaProduto })
  @IsEnum(CategoriaProduto)
  categoria: CategoriaProduto;

  @ApiProperty({ example: 15000, description: 'Conteúdo da embalagem, na mesma unidade da dose', minimum: 0, exclusiveMinimum: true, maximum: 99999999 })
  @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() @Max(99_999_999)
  conteudoEmbalagem: number;

  @ApiProperty({ enum: UnidadeDose })
  @IsEnum(UnidadeDose)
  unidade: UnidadeDose;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional() @IsString() @MaxLength(500)
  descricao?: string;
}

export class AtualizarProdutoDto extends PartialType(CriarProdutoDto) {
  @ApiPropertyOptional()
  @IsOptional() @IsBoolean()
  ativo?: boolean;
}
