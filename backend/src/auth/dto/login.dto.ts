import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'usuario@exemplo.invalid', format: 'email', maxLength: 160 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ type: 'string', format: 'password', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8, { message: 'A senha tem no mínimo 8 caracteres' })
  @MaxLength(72)
  senha: string;
}
