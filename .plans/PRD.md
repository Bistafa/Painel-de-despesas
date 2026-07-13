# PRD — Painel de Despesas

## 1. Visão Geral

O **Painel de Despesas** é uma aplicação web para registro e visualização de gastos pessoais. O usuário cadastra despesas (título, valor e categoria) e acompanha, em tempo real, o total gasto e a distribuição por categoria. Não há persistência: os dados existem apenas durante a sessão (em memória), sendo perdidos ao recarregar a página.

**Stack:** Vite + TypeScript (vanilla) + HTML + CSS. Sem frameworks (React, Vue, etc.) e sem bibliotecas de state management.

---

## 2. Requisitos Funcionais

### RF01 — Adicionar despesa
- O usuário preenche um formulário com **título**, **valor** e **categoria**.
- Ao submeter, uma nova despesa é criada e adicionada à lista.
- Um `id` único é gerado automaticamente (não é informado pelo usuário).
- Após adicionar, o formulário deve ser limpo para uma nova entrada.

### RF02 — Listar despesas
- Todas as despesas cadastradas são exibidas em uma lista, abaixo do card de adição.
- Cada item da lista exibe: título, valor formatado (moeda) e categoria.
- A lista deve refletir o estado atual em tempo real (toda vez que uma despesa é adicionada/removida).

### RF03 — Remover despesa *(implícito, recomendado)*
- Cada item da lista deve ter uma ação de remoção, já que não há persistência e o usuário pode querer corrigir entradas erradas.
- *(Confirmar com stakeholder se está de fato no escopo do MVP — não foi mencionado explicitamente no brain dump, mas é esperado em um CRUD mínimo de despesas.)*

### RF04 — Resumo lateral (sidebar)
- Exibir a **soma total** de todas as despesas cadastradas.
- Exibir o **total por categoria**, para as 5 categorias fixas, mesmo que o total seja zero (categoria sem despesas ainda aparece com valor 0).
- Os valores da sidebar devem ser recalculados automaticamente a cada alteração na lista de despesas.

### RF05 — Validação de formulário
- Título: obrigatório, não pode ser vazio/whitespace.
- Valor: obrigatório, deve ser numérico e maior que zero.
- Categoria: obrigatória, deve ser uma das 5 categorias fixas (selecionada via campo de seleção, não texto livre).

---

## 3. Requisitos Técnicos

### RT01 — Stack e setup
- Projeto criado com `npm create vite@latest` usando o template `vanilla-ts`.
- Sem frameworks de UI, sem bibliotecas de state management, sem dependências além do necessário para build (Vite + TypeScript).

### RT02 — Tipagem centralizada
- Todos os tipos e interfaces do domínio devem estar em `src/types.ts`. Nenhum outro arquivo deve declarar `interface`/`type` de domínio.

```ts
// src/types.ts
export type Categoria = "alimento" | "transporte" | "lazer" | "saúde" | "outros";

export interface Despesa {
  id: string;
  titulo: string;
  valor: number;
  categoria: Categoria;
}
```

### RT03 — Sem persistência
- Nenhum uso de `localStorage`, `sessionStorage`, IndexedDB, backend ou APIs externas para salvar dados.
- O estado das despesas vive inteiramente em memória (ex: um array mantido em um módulo de estado), sendo reiniciado a cada reload da página.

### RT04 — Separação de responsabilidades: HTML estrutural x TypeScript de dados
- **Toda a estrutura HTML é escrita diretamente no `index.html`** (form de adicionar despesa, container da lista de despesas, elementos da sidebar). Nada de gerar a estrutura da página via `innerHTML`/`createElement` no TypeScript.
- Os elementos que já existem no HTML recebem `id`/`class` fixos, para que o TypeScript os localize via `document.getElementById` / `querySelector`.
- **O TypeScript é responsável apenas pela manipulação dos dados**: estado das despesas (adicionar, remover, calcular totais) e pela leitura/escrita dos valores nesses elementos já existentes (ex: atualizar `textContent` do total, ler valores do formulário, popular os itens da lista dentro do container que já existe no HTML).
- Exceção inevitável: os **itens individuais da lista de despesas** são dinâmicos (a quantidade varia), então o TS precisa criar esses elementos de item em tempo de execução — mas o container/wrapper da lista (`<ul id="expense-list">`, por exemplo) já existe no HTML.
- Proibido uso de atributos inline no HTML (`onclick`, `onsubmit`, etc.). Todo binding de eventos é feito via `addEventListener` no TypeScript, sobre elementos que já existem no HTML.

### RT05 — Organização de código (sugestão de estrutura)
Para manter o código simples e de fácil manutenção, sugere-se separar por responsabilidade:

```
src/
├── main.ts        # ponto de entrada: seleciona elementos do HTML e registra os listeners
├── types.ts        # todos os types/interfaces
├── state.ts        # array de despesas em memória + funções (add, remove, list, totals) — lógica pura de dados, sem tocar no DOM
├── dom.ts          # funções que recebem dados e atualizam os elementos já existentes no HTML (ex: renderExpenseList, updateSidebarTotals)
├── utils/
│   └── format.ts   # formatação de moeda, geração de id
└── style.css
index.html            # estrutura completa: form, container da lista, sidebar
```

- **`state.ts`** não sabe nada de DOM — só manipula o array de despesas e calcula totais.
- **`dom.ts`** não sabe nada de regras de negócio — só recebe dados prontos e atualiza a tela.
- **`main.ts`** é o único lugar que conecta as duas pontas: escuta eventos, chama funções de `state.ts`, e repassa o resultado para `dom.ts` re-renderizar a lista/sidebar.

### RT06 — Geração de ID
- Usar `crypto.randomUUID()` (nativo do browser) para gerar o `id` de cada despesa, evitando dependências externas.

### RT07 — Formatação de valores
- Valores monetários exibidos devem usar `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` para uma formatação consistente.

---

## 4. Requisitos Visuais / UI

### RV01 — Layout geral
Layout em duas colunas:

| Sidebar (esquerda)                          | Conteúdo principal (direita)                     |
|----------------------------------------------|---------------------------------------------------|
| Soma total de despesas                       | Card "Adicionar nova despesa" (topo)               |
| Total por categoria (5 categorias fixas)     | Lista de despesas cadastradas (abaixo do card)     |

### RV02 — Card "Adicionar despesa"
- Campo de texto: título.
- Campo numérico: valor.
- Campo select: categoria (opções fixas: alimento, transporte, lazer, saúde, outros).
- Botão de submit ("Adicionar").

### RV03 — Lista de despesas
- Cada despesa em um item/linha própria, exibindo título, valor formatado e categoria (ex: como um "chip"/badge indicando a categoria).
- Estado vazio: mensagem indicando que nenhuma despesa foi cadastrada ainda.

### RV04 — Sidebar de resumo
- Destaque visual para o total geral (maior, no topo da sidebar).
- Lista das 5 categorias fixas, cada uma com seu total correspondente, mesmo que zerado.

### RV05 — Responsividade *(não especificado no brain dump — assumir mobile-first básico ou confirmar com stakeholder)*
- Sugestão: em telas pequenas, a sidebar pode ir para o topo ou ser colapsável, mas isso não foi definido no brain dump original.

---

## 5. Modelo de Dados

```ts
type Categoria = "alimento" | "transporte" | "lazer" | "saúde" | "outros";

interface Despesa {
  id: string;
  titulo: string;
  valor: number;
  categoria: Categoria;
}
```

---

## 6. Fora de Escopo (explicitado no brain dump)

- Persistência de dados (banco de dados, localStorage, API).
- Edição de despesas já cadastradas.
- Autenticação de usuários.
- Frameworks de front-end (React, Vue, etc.).

---

## 7. Pontos em Aberto / Perguntas para o Stakeholder

1. Remover despesa faz parte do MVP ou fica para uma v2?
2. Deve haver algum filtro/ordenação na lista (por categoria, por valor, por data de adição)?
3. Há algum requisito de responsividade/mobile?
4. Deve haver alguma indicação visual (cor) por categoria na sidebar e na lista?
