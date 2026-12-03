import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  Equals, IsBoolean, IsInt, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';

/** Aceita "(61) 99999-8888" ou "5561999998888" e devolve só dígitos com 55 */
export function normalizarWhatsapp(valor: unknown): unknown {
  if (typeof valor !== 'string') return valor;
  const digitos = valor.replace(/\D/g, '');
  return digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;
}

export class PedidoLembreteDto {
  @ApiProperty({ example: 'Cliente Exemplo', minLength: 2, maxLength: 80 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString() @MinLength(2) @MaxLength(80)
  nome: string;

  @ApiProperty({ description: 'WhatsApp com DDD em formato nacional ou E.164, normalizado para 55 + número', pattern: '^55[0-9]{10,11}$' })
  @Transform(({ value }) => normalizarWhatsapp(value))
  @Matches(/^55\d{10,11}$/, { message: 'Informe um WhatsApp com DDD, por exemplo (61) 99999-8888' })
  whatsapp: string;

  /** LGPD: o cliente precisa marcar que aceita receber a mensagem */
  @ApiProperty({ example: true })
  @IsBoolean()
  @Equals(true, { message: 'É preciso aceitar receber o lembrete no WhatsApp' })
  consentimento: boolean;
}

export class CalcularDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID()
  produtoId: string;

  @ApiProperty({ example: 1, minimum: 1, type: 'integer' }) @Type(() => Number) @IsInt() @IsPositive()
  especieId: number;

  @ApiProperty({ example: 12.5, description: 'Peso de cada animal (kg) ou área da horta (m²); positivo, até 5.000 e com no máximo 2 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 5000 })
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() @Max(5000)
  medida: number;

  @ApiProperty({ example: 1, description: 'Quantos animais (ou canteiros) com essa mesma medida', minimum: 1, maximum: 1000, type: 'integer' })
  @Type(() => Number) @IsInt() @Min(1) @Max(1000)
  quantidade: number;

  @ApiPropertyOptional({ description: 'Código do QR Code lido, se o acesso veio de um QR', pattern: '^[A-Za-z0-9_-]{4,16}$' })
  @IsOptional() @Matches(/^[A-Za-z0-9_-]{4,16}$/)
  qrcode?: string;

  @ApiPropertyOptional({ type: PedidoLembreteDto })
  @IsOptional() @ValidateNested() @Type(() => PedidoLembreteDto)
  lembrete?: PedidoLembreteDto;
}
