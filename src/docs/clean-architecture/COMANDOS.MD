## Verificar erros de TypeScript

```bash
npx tsc --noEmit
```

### O que significa?

- `npx`: executa uma ferramenta disponível no projeto.
- `tsc`: compilador do TypeScript.
- `--noEmit`: verifica o código sem gerar arquivos JavaScript.

### Quando utilizar?

Após escrever ou modificar código TypeScript, para verificar possíveis erros de tipagem.

### Exemplo de erro

```typescript
const customerId: number = "123";
```

O TypeScript identifica que uma string foi atribuída a uma variável do tipo number.

### Diferença entre os comandos

| Comando | Finalidade |
|---|---|
| `npx tsc --noEmit` | Verifica erros de TypeScript |
| `npm test` | Executa os testes automatizados do Jest |

### Rotina recomendada

```bash
npx tsc --noEmit
npm test
```

**Importante:** não apresentar erros de TypeScript não significa que a lógica da aplicação está correta. Por isso também executamos os testes.