import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsPositive, IsString, Max, MaxLength, MinLength } from 'class-validator';
import { CategoriaProduto, UnidadeDose } from '../../generated/prisma/enums';

export class CriarProdutoDto {
  @ApiProperty({ example: 'Produto fictício para demonstração', minLength: 3, maxLength: 120 })
  @IsString({ message: 'Informe o nome do produto' })
  @MinLength(3, { message: 'O nome precisa ter pelo menos 3 caracteres' })
  @MaxLength(120, { message: 'O nome pode ter no máximo 120 caracteres' })
  nome: string;

  @ApiProperty({ example: 'Marca Fictícia', minLength: 2, maxLength: 80 })
  @IsString({ message: 'Informe a marca' })
  @MinLength(2, { message: 'A marca precisa ter pelo menos 2 caracteres' })
  @MaxLength(80, { message: 'A marca pode ter no máximo 80 caracteres' })
  marca: string;

  @ApiProperty({ enum: CategoriaProduto })
  @IsEnum(CategoriaProduto, { message: 'Escolha a categoria' })
  categoria: CategoriaProduto;

  @ApiProperty({ example: 15000, description: 'Conteúdo da embalagem, na mesma unidade da dose', minimum: 0, exclusiveMinimum: true, maximum: 99999999 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Informe o conteúdo da embalagem (até 2 casas decimais)' })
  @IsPositive({ message: 'O conteúdo da embalagem precisa ser maior que zero' })
  @Max(99_999_999, { message: 'O conteúdo da embalagem está grande demais' })
  conteudoEmbalagem: number;

  @ApiProperty({ enum: UnidadeDose })
  @IsEnum(UnidadeDose, { message: 'Escolha a unidade' })
  unidade: UnidadeDose;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional() @IsString({ message: 'Descrição inválida' })
  @MaxLength(500, { message: 'A descrição pode ter no máximo 500 caracteres' })
  descricao?: string;
}

export class AtualizarProdutoDto extends PartialType(CriarProdutoDto) {
  @ApiPropertyOptional()
  @IsOptional() @IsBoolean({ message: 'Ativo precisa ser verdadeiro ou falso' })
  ativo?: boolean;
}
