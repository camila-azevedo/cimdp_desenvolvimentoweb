import { validarUrlsBancoTeste } from '../../test/preparar-banco';

describe('validarUrlsBancoTeste', () => {
  const urlApp = 'postgresql://app:placeholder@localhost:5432/cimdp_test';
  const urlMigrations = 'postgresql://owner:placeholder@localhost:5432/cimdp_test';

  it('aceita as duas roles apontando ao mesmo database cimdp_test', () => {
    expect(validarUrlsBancoTeste(urlApp, urlMigrations)).toBe(urlMigrations);
  });

  it('rejeita cimdp_test em query quando o nome real do banco é diferente', () => {
    expect(() =>
      validarUrlsBancoTeste(
        urlApp,
        'postgresql://owner:placeholder@localhost:5432/cimdp?application_name=cimdp_test',
      ),
    ).toThrow('só podem usar o banco cimdp_test');
  });

  it('rejeita DATABASE_URL de aplicação que aponta para outro banco', () => {
    expect(() =>
      validarUrlsBancoTeste('postgresql://app:placeholder@localhost:5432/production', urlMigrations),
    ).toThrow('só podem usar o banco cimdp_test');
  });

  it('rejeita endpoints diferentes entre aplicação e migrations', () => {
    expect(() =>
      validarUrlsBancoTeste(urlApp, 'postgresql://owner:placeholder@db.example:5432/cimdp_test'),
    ).toThrow('mesmo host e porta');
  });

  it('rejeita URL ausente ou malformada antes de conectar', () => {
    expect(() => validarUrlsBancoTeste(undefined, urlMigrations)).toThrow('DATABASE_URL não está configurada');
    expect(() => validarUrlsBancoTeste(urlApp, 'not-a-postgresql-url')).toThrow('URL PostgreSQL válida');
  });
});