import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

const RESPOSTAS_ERRO = {
  400: {
    description: 'Parâmetros, query ou corpo inválidos.',
    examples: {
      validacao: { summary: 'Falha de validação de DTO', value: { statusCode: 400, message: ['Informe valores válidos.'], error: 'Bad Request' } },
      parametro: { summary: 'UUID de rota inválido', value: { statusCode: 400, message: 'Validation failed (uuid is expected)', error: 'Bad Request' } },
      regra: { summary: 'Regra de negócio inválida', value: { statusCode: 400, message: 'O fim da faixa precisa ser maior que o início', error: 'Bad Request' } },
    },
  },
  401: {
    description: 'Autenticação ausente, inválida ou credenciais de login inválidas.',
    examples: {
      bearer: { summary: 'JWT ausente ou inválido', value: { statusCode: 401, message: 'Unauthorized', error: 'Unauthorized' } },
    },
  },
  403: {
    description: 'Usuário autenticado sem o perfil exigido pela operação.',
    examples: {
      perfil: { summary: 'Perfil sem permissão', value: { statusCode: 403, message: 'Forbidden resource', error: 'Forbidden' } },
    },
  },
  404: {
    description: 'Recurso não encontrado. O corpo varia entre exceções Nest com error e erros P2025 normalizados pelo filtro Prisma.',
    examples: {
      nest: { summary: 'Recurso não localizado na regra de negócio', value: { statusCode: 404, message: 'Produto não encontrado', error: 'Not Found' } },
      prisma: { summary: 'Registro Prisma não encontrado', value: { statusCode: 404, message: 'Registro não encontrado.' } },
    },
  },
  409: {
    description: 'Conflito de unicidade ou de regra de integridade.',
    examples: {
      unique: { summary: 'Conflito de unicidade', value: { statusCode: 409, message: 'Já existe um registro com esses dados.' } },
      faixa: { summary: 'Faixa de dosagem sobreposta', value: { statusCode: 409, message: 'Já existe uma regra ativa cobrindo essa faixa de peso/área para esse produto e espécie.' } },
    },
  },
  422: {
    description: 'Dados válidos sintaticamente, mas incompatíveis com uma regra de negócio ou constraint.',
    examples: {
      nest: { summary: 'Regra de negócio não processável', value: { statusCode: 422, message: 'Não há orientação cadastrada para esse produto com essa espécie e esse peso/área.', error: 'Unprocessable Entity' } },
      banco: { summary: 'Constraint de banco não satisfeita', value: { statusCode: 422, message: 'Os dados não respeitam uma regra de negócio do sistema.' } },
    },
  },
  429: {
    description: 'Limite de requisições por IP excedido.',
    examples: {
      limite: { summary: 'Limite por IP excedido', value: { statusCode: 429, message: 'ThrottlerException: Too Many Requests' } },
    },
  },
  500: {
    description: 'Falha inesperada; detalhes internos não são retornados. A mensagem varia entre o filtro Prisma e o tratamento genérico do Nest.',
    examples: {
      prisma: { summary: 'Falha Prisma normalizada', value: { statusCode: 500, message: 'Erro interno. Tente novamente.' } },
      nest: { summary: 'Falha inesperada não mapeada', value: { statusCode: 500, message: 'Internal server error' } },
    },
  },
} as const;

export type CodigoErroSwagger = keyof typeof RESPOSTAS_ERRO;

export function ApiErrosSwagger(...codigos: CodigoErroSwagger[]) {
  return applyDecorators(
    ...codigos.map((status) =>
      ApiResponse({
        status,
        description: RESPOSTAS_ERRO[status].description,
        content: {
          'application/json': {
            schema: { type: 'object' },
            examples: RESPOSTAS_ERRO[status].examples,
          },
        },
      }),
    ),
  );
}