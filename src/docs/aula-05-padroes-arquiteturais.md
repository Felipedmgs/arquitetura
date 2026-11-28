# Arquitetura de Software — Módulos 5.5 e 5.6

> Material de revisão: Adapter, Repository, refatoração e resiliência em sistemas distribuídos.

## 1. Arquivos e responsabilidades

| Arquivo | Responsabilidade | Camada | Tipo |
|---|---|---|---|
| `Order.ts` | Representar o pedido, validar itens, calcular total e proteger regras de negócio | Domain | Entidade |
| `DomainError.ts` | Representar violações de regras de domínio | Domain | Erro de domínio |
| `CreateOrderUseCase.ts` | Coordenar a criação, validação de estoque e persistência do pedido | Application | Use Case |
| `OrderRepository.ts` | Definir o contrato de armazenamento e consulta de pedidos | Application (porta de saída) | Interface |
| `StockGateway.ts` | Definir o contrato de acesso ao estoque | Application (porta de saída) | Interface |
| `InMemoryOrderRepository.ts` | Armazenar e consultar pedidos em memória | Infrastructure | Repository concreto |
| `InMemoryStockGateway.ts` | Simular acesso ao estoque em memória | Infrastructure | Gateway concreto |
| `PostgresStockGateway.ts` | Acessar dados de estoque no PostgreSQL | Infrastructure | Gateway concreto |
| `NinetyNineOrderAdapter.ts` | Converter dados e status internos para o formato da 99Food | Infrastructure (adaptador de saída) | Adapter |
| `OrderController.ts` | Receber requisições HTTP, chamar o Use Case e devolver respostas | Interfaces (adaptador de entrada) | Controller |
| `app.ts` | Configurar a aplicação HTTP | Entrada/composição | Configuração |
| `main.ts` | Inicializar a aplicação e, quando aplicável, conectar dependências | Entrada/composição | Bootstrap |
| `index.ts` (exercícios) | Executar exemplos manuais | Fora das camadas de produção | Script |
| `InMemoryOrderRepository.test.ts` | Verificar armazenamento, recuperação e ausência de pedidos | Fora das camadas de produção | Teste automatizado |

A classificação é conceitual: os arquivos de exercício estão em `src/exercises/solid/`, mas representam componentes das camadas acima. O contrato de Repository também pode ser colocado no Domain em outras convenções arquiteturais. Não confundir uma interface TypeScript com a camada Interfaces da Clean Architecture.

### Componentes discutidos, ainda não confirmados como implementados

| Arquivo | Responsabilidade | Camada |
|---|---|---|
| `PostgresOrderRepository.ts` | Persistir pedidos no PostgreSQL | Infrastructure |
| `OracleOrderRepository.ts` | Persistir pedidos no Oracle | Infrastructure |
| `NotificationGateway.ts` | Definir contrato de envio de notificações | Application |
| `EmailService.ts` | Implementar envio de e-mail | Infrastructure |
| `UpdateOrderUseCase.ts` | Coordenar atualização do pedido | Application |
| `NotificationWorker.ts` | Consumir mensagens e coordenar envio de notificações | Adaptador de entrada / Infrastructure |

## 2. Clean Architecture e SOLID

- **Domain:** regras de negócio independentes de banco, HTTP e fornecedores.
- **Application:** coordenação dos casos de uso e contratos necessários.
- **Infrastructure:** detalhes técnicos, bancos, filas e integrações externas.
- **Interfaces:** entrada HTTP e tradução entre transporte e aplicação.
- **Composition Root:** instancia e conecta implementações concretas.

A direção das dependências de código aponta para as regras internas. O Use Case depende de uma interface; a implementação concreta também depende dessa interface. A interface não executa nem chama a implementação.

```mermaid
flowchart TD
    C[OrderController] --> U[CreateOrderUseCase]
    U --> D[Order - Domain]
    U --> R[OrderRepository - contrato]
    M[InMemoryOrderRepository] -->|implementa| R
    P[PostgresOrderRepository] -->|implementa| R
```

| Princípio | Aplicação na aula |
|---|---|
| SRP | Separar persistência das regras de criação do pedido |
| OCP | Adicionar outro Repository sem modificar o Use Case, mantendo o contrato |
| LSP | Implementações devem preservar o comportamento prometido pelo contrato |
| ISP | Contratos pequenos e adequados às necessidades dos consumidores |
| DIP | Use Case depende da abstração, não do banco concreto |

## 3. Adapter Pattern

Traduz formatos entre sistemas. Exemplo estudado: converter `id` em `order_id`, `storeId` em `shop_id` e status internos em status externos.

| Interno | Externo (exercício 99Food) |
|---|---|
| ACCEPTED | CONFIRMED |
| CANCELLED | CANCELED |
| DELIVERED | COMPLETED |

Esse mapeamento é didático, não uma especificação oficial da API. O Adapter deve tratar status desconhecidos e não espalhar detalhes do fornecedor pelo domínio.

## 4. Repository Pattern

Contrato do exercício (`src/exercises/solid/repository/OrderRepository.ts`):

```typescript
import { Order } from "../../../domain/entities/Order";

export interface OrderRepository {
    findById(id: number): Promise<Order | null>;
    save(order: Order): Promise<void>;
}
```

Implementação em memória:

```typescript
import { Order } from "../../../domain/entities/Order";
import { OrderRepository } from "./OrderRepository";

export class InMemoryOrderRepository implements OrderRepository {
    private orders: Order[] = [];

    async findById(id: number): Promise<Order | null> {
        const order = this.orders.find(order => order.id === id);
        return order ?? null;
    }

    async save(order: Order): Promise<void> {
        this.orders.push(order);
    }
}
```

| Recurso | Significado |
|---|---|
| `private` | Restringe acesso direto à propriedade |
| `this.orders` | Array da instância atual |
| `find()` | Primeiro elemento correspondente ou `undefined` |
| `filter()` | Array com todos os elementos correspondentes |
| `some()` | Booleano indicando se existe correspondência |
| `push()` | Adiciona elemento ao array |
| `?? null` | Converte ausência de resultado em `null` |
| `async` / `await` | Trabalha com Promises; não torna o array assíncrono |

`id` identifica o pedido; `customerId` identifica o cliente. O ID opcional adicionado ao construtor é uma solução didática para preservar compatibilidade. Em produção, definir geração e unicidade do identificador. O `save()` atual apenas adiciona elementos, não implementa atualização nem prevenção de duplicidade. Dados em memória são perdidos ao encerrar o processo.

## 5. Testes automatizados

```typescript
it("should save and find an order by id", async () => {
    const repository = new InMemoryOrderRepository();
    const order = new Order(500, [
        { productId: 10, quantity: 2, unitPrice: 15 }
    ], 102);
    await repository.save(order);
    expect(await repository.findById(102)).toBe(order);
});

it("should return null when order does not exist", async () => {
    const repository = new InMemoryOrderRepository();
    expect(await repository.findById(999)).toBe(null);
});
```

- `toBe()` compara valores primitivos ou identidade de objetos.
- `toEqual()` compara estruturalmente o conteúdo.
- Cada nova instância do Repository possui seu próprio array, permitindo isolamento dos testes.

```bash
npx tsx src/exercises/solid/repository/index.ts
npx jest src/exercises/solid/repository/InMemoryOrderRepository.test.ts --runInBand
```

Resultado confirmado na aula: **2 testes aprovados, 1 suíte aprovada**.

## 6. Refatoração e injeção de dependência

Evitar SQL direto no Use Case. Em vez disso, solicitar a persistência:

```typescript
await this.orderRepository.save(order);
```

A configuração da aplicação escolhe a implementação. A troca de banco não exige mudança na regra de negócio se o contrato e sua semântica forem preservados.

O mesmo raciocínio vale para notificações: o Use Case pode depender de `NotificationGateway`, sem conhecer o fornecedor de e-mail ou SMS.

## 7. Resiliência em sistemas distribuídos

| Padrão | Responsabilidade | Exemplo no OMS |
|---|---|---|
| Retry | Repetir operações após falhas transitórias | Reenviar uma notificação |
| Exponential Backoff | Aumentar progressivamente o intervalo entre tentativas | Esperar 30s, 60s, 120s, 240s |
| Circuit Breaker | Suspender chamadas quando há falhas recorrentes | Proteger integração indisponível |
| Fault Isolation | Limitar a propagação de falhas | Isolar um seller com problema |
| DLQ | Reter mensagens que esgotaram tentativas para investigação | Reprocessamento controlado |
| Idempotência | Evitar efeitos duplicados em reenvios | Não faturar duas vezes |
| State Management | Registrar progresso e estado | Retomar envio ao Zanthus |
| State Machine | Controlar transições permitidas | Impedir DELIVERED → ACCEPTED |
| Transactional Outbox | Registrar evento e alteração de negócio na mesma transação | Evitar perda de evento após salvar pedido |

Outbox foi introduzido, mas ainda não implementado. Retry deve respeitar rate limits e distinguir falhas transitórias de permanentes. Uma notificação não essencial não deve cancelar um pedido válido apenas por falha de envio.

### Circuit Breaker

| Estado | Comportamento |
|---|---|
| CLOSED | Permite chamadas normalmente |
| OPEN | Bloqueia temporariamente chamadas |
| HALF_OPEN | Permite chamadas de teste controladas |

Exemplo didático: após cinco falhas consecutivas, abrir por 60 segundos; depois testar uma chamada. Sucesso fecha o circuito; nova falha reabre e reinicia a espera.

Se apenas uma loja apresenta falhas específicas, isolar por `sellerId` evita bloquear as demais. Se a dependência inteira estiver indisponível, um circuito global também pode ser adequado. Em vez de recolocar imediatamente a mensagem no final da fila, registrar `next_retry_at` para evitar processamento repetitivo.

## 8. Idempotência e concorrência

Timeout não prova que uma operação falhou. A API externa pode ter persistido o pedido antes de perder a resposta. Reenviar sem proteção pode duplicar faturamento ou baixa de estoque.

Uma chave de idempotência estável, como `order-500-102`, deve ser reutilizada nas tentativas, desde que a API receptora suporte esse mecanismo.

A consulta antes do INSERT não é suficiente sob concorrência. Duas requisições podem consultar simultaneamente e ambas concluir que o pedido não existe. Uma restrição no banco protege a unicidade:

```sql
ALTER TABLE orders
ADD CONSTRAINT uk_external_order
UNIQUE (external_order_id, seller_id, channel);
```

Os campos devem ser obrigatórios e a combinação deve refletir a identidade real do pedido. Uma PK interna gerada automaticamente não impede sozinha duplicidade de pedidos externos.

Se o pedido idêntico já foi processado, responder sucesso conforme o contrato da API, sem repetir a operação. Se ainda estiver pendente ou falhou, informar seu estado real e recuperar o processamento com segurança. Não confundir existência com conclusão.

## 9. Gerenciamento de estado e State Machine

Exemplo de progresso técnico: `RECEIVED → VALIDATED → PERSISTED → SENDING_TO_ZANTHUS → INVOICED → COMPLETED`.

Registrar `last_successful_step`, `failed_step`, `retry_count`, `last_error` e `next_retry_at` permite investigar e retomar falhas. Em caso de resultado externo incerto, consultar ou usar idempotência antes de repetir.

O estado técnico do processamento não precisa ser o mesmo que o status de negócio do pedido.

Exemplo simplificado de ciclo de vida de negócio:

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> ACCEPTED
    ACCEPTED --> INVOICED
    INVOICED --> DELIVERED
    CREATED --> CANCELED
    ACCEPTED --> CANCELED
```

As transições reais dependem das regras de negócio. Um webhook antigo não deve fazer um pedido entregue voltar a aceito. Essa regra pertence ao Domain, na entidade `Order`, e não exclusivamente ao Controller ou Repository.

## 10. Progresso e próxima aula

- [x] 5.5 — Adapter
- [x] 5.5 — Repository e testes automatizados
- [x] 5.6 — Discussão de refatoração, SRP e DIP
- [x] 5.6 — Conceitos de Retry, Backoff, Circuit Breaker e Fault Isolation
- [x] 5.6 — Conceitos de idempotência, concorrência e gerenciamento de estado
- [ ] Implementar State Machine na entidade `Order`
- [ ] Testar transições válidas e inválidas com Jest
- [ ] Revisar refatoração e executar a suíte completa

**Ponto de retomada:** definir `OrderStatus` e decidir como encapsular o status para permitir mudanças somente por operações controladas da entidade. Ainda não implementamos essa etapa.
