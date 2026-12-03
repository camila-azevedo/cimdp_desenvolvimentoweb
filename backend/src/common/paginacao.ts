import type { Response } from 'express';
import { PaginacaoQueryDto } from './paginacao.dto';

export function opcoesPaginacao(query: PaginacaoQueryDto) {
  return { skip: (query.page - 1) * query.limit, take: query.limit };
}

export function definirCabecalhoPaginacao(
  response: Response,
  query: PaginacaoQueryDto,
  total: number,
): void {
  response.setHeader(
    'X-Pagination',
    JSON.stringify({
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    }),
  );
}