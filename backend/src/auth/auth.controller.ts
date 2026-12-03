import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiErrosSwagger } from '../common/swagger-erros';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards';
import { Logado } from './usuario-logado';
import type { UsuarioLogado } from './usuario-logado';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  // Proteção contra força bruta: no máximo 5 tentativas por minuto por IP
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Login da dona ou de funcionário', description: 'Público. Recebe e-mail e senha; retorna JWT Bearer válido por 2 horas.' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login realizado.', schema: { example: { accessToken: '<JWT emitido nesta resposta>', usuario: { id: '11111111-1111-4111-8111-111111111111', nome: 'Usuário Exemplo', perfil: 'ADMIN' } } } })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas; a resposta não informa qual campo falhou.', schema: { example: { statusCode: 401, message: 'E-mail ou senha inválidos', error: 'Unauthorized' } } })
  @ApiErrosSwagger(400, 429, 500)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.senha);
  }

  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dados do usuário autenticado', description: 'Exige Authorization: Bearer <JWT> válido. Não restringe por perfil.' })
  @ApiResponse({ status: 200, description: 'Identidade e perfil extraídos do JWT.', schema: { example: { id: '11111111-1111-4111-8111-111111111111', nome: 'Usuário Exemplo', perfil: 'FUNCIONARIO' } } })
  @ApiErrosSwagger(401, 429, 500)
  perfil(@Logado() usuario: UsuarioLogado) {
    return usuario;
  }
}
