import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsPositive, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import { BaseCalculo } from '../../generated/prisma/enums';

export class CriarRegraDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('all', { message: 'Produto inválido' })
  produtoId: string;

  @ApiProperty({ example: 1, minimum: 1, type: 'integer' })
  @IsInt({ message: 'Escolha para quem é a dose' }) @IsPositive({ message: 'Escolha para quem é a dose' })
  especieId: number;

  @ApiProperty({ example: 10, description: 'Início da faixa (inclusive), em kg ou m²; até 5.000 e com no máximo 2 casas decimais', minimum: 0, maximum: 5000 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Informe o início da faixa (até 2 casas decimais)' })
  @Min(0, { message: 'O início da faixa não pode ser negativo' })
  @Max(5000, { message: 'O início da faixa pode ser no máximo 5000' })
  faixaMin: number;

  @ApiProperty({ example: 25, description: 'Fim da faixa (exclusivo), em kg ou m²; positivo, até 5.000 e com no máximo 2 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 5000 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Informe o fim da faixa (até 2 casas decimais)' })
  @IsPositive({ message: 'O fim da faixa precisa ser maior que zero' })
  @Max(5000, { message: 'O fim da faixa pode ser no máximo 5000' })
  faixaMax: number;

  @ApiProperty({ enum: BaseCalculo })
  @IsEnum(BaseCalculo, { message: 'Escolha o tipo de dose' })
  baseCalculo: BaseCalculo;

  @ApiProperty({ example: 15, description: 'Dose por kg/m² ou dose fixa, na unidade do produto; positiva e com no máximo 3 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 1000000 })
  @IsNumber({ maxDecimalPlaces: 3 }, { message: 'Informe a dose (até 3 casas decimais)' })
  @IsPositive({ message: 'A dose precisa ser maior que zero' })
  @Max(1_000_000, { message: 'A dose está grande demais' })
  doseValor: number;

  @ApiProperty({ example: 2, minimum: 1, maximum: 6, type: 'integer' })
  @IsInt({ message: 'Vezes por dia precisa ser um número inteiro' })
  @Min(1, { message: 'Vezes por dia: mínimo 1' }) @Max(6, { message: 'Vezes por dia: máximo 6' })
  vezesPorDia: number;

  @ApiProperty({ example: 1, description: '1 = todo dia, 30 = mensal, 90 = a cada 3 meses', minimum: 1, maximum: 365, type: 'integer' })
  @IsInt({ message: 'O intervalo precisa ser um número inteiro de dias' })
  @Min(1, { message: 'O intervalo mínimo é 1 dia' }) @Max(365, { message: 'O intervalo máximo é 365 dias' })
  intervaloDias: number;

  @ApiProperty({ example: 'Fonte fictícia: tabela de exemplo', minLength: 5, maxLength: 200 })
  @IsString({ message: 'Informe de onde veio a dose' })
  @MinLength(5, { message: 'Diga de onde veio a dose (pelo menos 5 caracteres)' })
  @MaxLength(200, { message: 'A fonte pode ter no máximo 200 caracteres' })
  fonte: string;
}
