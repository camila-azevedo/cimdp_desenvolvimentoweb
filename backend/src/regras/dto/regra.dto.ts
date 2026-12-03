import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsPositive, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import { BaseCalculo } from '../../generated/prisma/enums';

export class CriarRegraDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID()
  produtoId: string;

  @ApiProperty({ example: 1, minimum: 1, type: 'integer' }) @IsInt() @IsPositive()
  especieId: number;

  @ApiProperty({ example: 10, description: 'Início da faixa (inclusive), em kg ou m²; até 5.000 e com no máximo 2 casas decimais', minimum: 0, maximum: 5000 })
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(5000)
  faixaMin: number;

  @ApiProperty({ example: 25, description: 'Fim da faixa (exclusivo), em kg ou m²; positivo, até 5.000 e com no máximo 2 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 5000 })
  @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() @Max(5000)
  faixaMax: number;

  @ApiProperty({ enum: BaseCalculo })
  @IsEnum(BaseCalculo)
  baseCalculo: BaseCalculo;

  @ApiProperty({ example: 15, description: 'Dose por kg/m² ou dose fixa, na unidade do produto; positiva e com no máximo 3 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 1000000 })
  @IsNumber({ maxDecimalPlaces: 3 }) @IsPositive() @Max(1_000_000)
  doseValor: number;

  @ApiProperty({ example: 2, minimum: 1, maximum: 6, type: 'integer' }) @IsInt() @Min(1) @Max(6)
  vezesPorDia: number;

  @ApiProperty({ example: 1, description: '1 = todo dia, 30 = mensal, 90 = a cada 3 meses', minimum: 1, maximum: 365, type: 'integer' })
  @IsInt() @Min(1) @Max(365)
  intervaloDias: number;

  @ApiProperty({ example: 'Fonte fictícia: tabela de exemplo', minLength: 5, maxLength: 200 })
  @IsString() @MinLength(5) @MaxLength(200)
  fonte: string;
}
