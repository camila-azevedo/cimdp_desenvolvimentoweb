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
  @IsString({ message: 'Informe seu nome' })
  @MinLength(2, { message: 'O nome precisa ter pelo menos 2 letras' })
  @MaxLength(80, { message: 'O nome pode ter no máximo 80 caracteres' })
  nome: string;

  @ApiProperty({ description: 'WhatsApp com DDD em formato nacional ou E.164, normalizado para 55 + número', pattern: '^55[0-9]{10,11}$' })
  @Transform(({ value }) => normalizarWhatsapp(value))
  @Matches(/^55\d{10,11}$/, { message: 'Informe um WhatsApp com DDD, por exemplo (61) 99999-8888' })
  whatsapp: string;

  /** LGPD: o cliente precisa marcar que aceita receber a mensagem */
  @ApiProperty({ example: true })
  @IsBoolean({ message: 'É preciso aceitar receber o lembrete no WhatsApp' })
  @Equals(true, { message: 'É preciso aceitar receber o lembrete no WhatsApp' })
  consentimento: boolean;
}

export class CalcularDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('all', { message: 'Escolha um produto válido' })
  produtoId: string;

  @ApiProperty({ example: 1, minimum: 1, type: 'integer' }) @Type(() => Number)
  @IsInt({ message: 'Escolha para quem é o produto' }) @IsPositive({ message: 'Escolha para quem é o produto' })
  especieId: number;

  @ApiProperty({ example: 12.5, description: 'Peso de cada animal (kg) ou área da horta (m²); positivo, até 5.000 e com no máximo 2 casas decimais', minimum: 0, exclusiveMinimum: true, maximum: 5000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Informe o peso ou a área com no máximo 2 casas decimais' })
  @IsPositive({ message: 'O peso ou a área precisa ser maior que zero' })
  @Max(5000, { message: 'O peso ou a área pode ser no máximo 5000' })
  medida: number;

  @ApiProperty({ example: 1, description: 'Quantos animais (ou canteiros) com essa mesma medida', minimum: 1, maximum: 1000, type: 'integer' })
  @Type(() => Number)
  @IsInt({ message: 'A quantidade precisa ser um número inteiro' })
  @Min(1, { message: 'A quantidade mínima é 1' }) @Max(1000, { message: 'A quantidade máxima é 1000' })
  quantidade: number;

  @ApiPropertyOptional({ description: 'Código do QR Code lido, se o acesso veio de um QR', pattern: '^[A-Za-z0-9_-]{4,16}$' })
  @IsOptional() @Matches(/^[A-Za-z0-9_-]{4,16}$/, { message: 'QR Code inválido' })
  qrcode?: string;

  @ApiPropertyOptional({ type: PedidoLembreteDto })
  @IsOptional() @ValidateNested() @Type(() => PedidoLembreteDto)
  lembrete?: PedidoLembreteDto;
}
