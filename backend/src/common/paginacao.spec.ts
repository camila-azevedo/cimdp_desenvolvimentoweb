import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Response } from 'express';
import { PaginacaoQueryDto } from './paginacao.dto';
import { definirCabecalhoPaginacao, opcoesPaginacao } from './paginacao';

describe('PaginacaoQueryDto', () => {
  it('usa valores padrão quando a query não informa página ou limite', async () => {
    const query = plainToInstance(PaginacaoQueryDto, {});

    expect(query).toMatchObject({ page: 1, limit: 50 });
    await expect(validate(query)).resolves.toHaveLength(0);
  });

  it('transforma números de query e calcula skip/take', async () => {
    const query = plainToInstance(PaginacaoQueryDto, { page: '3', limit: '20' });

    await expect(validate(query)).resolves.toHaveLength(0);
    expect(opcoesPaginacao(query)).toEqual({ skip: 40, take: 20 });
  });

  it.each([
    [{ page: '0' }, 'page'],
    [{ page: '1.5' }, 'page'],
    [{ page: '1000001' }, 'page'],
    [{ limit: '0' }, 'limit'],
    [{ limit: '101' }, 'limit'],
    [{ limit: 'abc' }, 'limit'],
  ])('rejeita parâmetros inválidos %#', async (entrada, campo) => {
    const query = plainToInstance(PaginacaoQueryDto, entrada);
    const erros = await validate(query);

    expect(erros.map((erro) => erro.property)).toContain(campo);
  });

  it('inclui metadados de paginação sem alterar o array de resposta', () => {
    const response = { setHeader: jest.fn() } as unknown as Response;
    const query = plainToInstance(PaginacaoQueryDto, { page: '2', limit: '10' });

    definirCabecalhoPaginacao(response, query, 25);

    expect(response.setHeader).toHaveBeenCalledWith(
      'X-Pagination',
      JSON.stringify({ page: 2, limit: 10, total: 25, totalPages: 3 }),
    );
  });
});