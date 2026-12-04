# Uniform Insights: tendências de moda para decisões de produto em uniformes

🇧🇷 Português · [🇺🇸 English](README.en.md)

![Dashboard Executivo](docs/img/dashboard-executivo.png)

> Projeto completo, **da especificação ao deploy**, planejado em **5 fases e 21 sprints** e executado de forma incremental com um agente de IA de desenvolvimento. Este repositório mostra o produto e também **como ele foi planejado e executado**.
> Todos os dados exibidos são **fictícios** (gerados por script). A marca original foi anonimizada.

**Demo ao vivo:** [uniforminsights.abacusai.app](https://uniforminsights.abacusai.app)

## Problema de negócio

Uma fabricante de uniformes profissionais precisava modernizar coleções sem aumentar o risco de estoque. As decisões de cor, tecido e modelagem eram tomadas por intuição. O objetivo do produto é transformar dados de tendências de moda (fonte prevista: API Heuritech) em **decisões acionáveis** para designers, produto e diretoria: o que está em alta, onde, em qual fase do ciclo, e como traduzir isso para uniformes.

## Como o projeto foi conduzido

```
Especificação ─► Backlog ─► Plano de sprints ─► Execução sprint a sprint ─► Revisão de fase ─► Deploy
 (PRD, 22/01)   (20 módulos)  (5 fases, 21 sprints)   (agente de IA)            (checklists)
```

| Etapa | Artefato | O que mostra |
|---|---|---|
| 1. Especificação | [`planejamento/00-especificacao-produto.md`](planejamento/00-especificacao-produto.md) | Objetivo, usuários-alvo, casos de uso ("como designer, quero..."), requisitos |
| 2. Backlog | [`planejamento/01-backlog.md`](planejamento/01-backlog.md) | 20 módulos funcionais e não funcionais (autenticação, dados, dashboards, alertas, relatórios, testes...) |
| 3. Plano de sprints | [`planejamento/02-plano-de-sprints.md`](planejamento/02-plano-de-sprints.md) | 5 fases e 21 sprints com escopo, critérios de aceite, revisão por fase e estimativa (20 a 26 semanas, em três cenários) |
| 4. Execução | [`execucao/CHANGELOG.md`](execucao/CHANGELOG.md) | O que foi entregue em cada fase |
| 5. Entrega | [`execucao/GUIA_USUARIO.md`](execucao/GUIA_USUARIO.md) | Guia do usuário final |

### Planejado × executado

| Fase | Sprints planejados | Estimativa | Entregue (CHANGELOG) | Status |
|---|---|---|---|---|
| **1. MVP** | 1.1 Infraestrutura + API · 1.2 Carga de dados + Dashboard · 1.3 Cores · 1.4 Tecidos | 4 a 6 semanas | Dashboard com KPIs, 100 tendências de cores, 75 de tecidos, filtros por região, período e segmento, PostgreSQL + Prisma, 12 meses de histórico | ✅ |
| **2. Expansão** | 2.1 Mapa geográfico · 2.2 Silhuetas · 2.3 Favoritos e listas · 2.4 Comparativa | 4 a 5 semanas | Análise por região, 75 silhuetas, favoritos, listas, comparação de 2 a 4 itens, matriz de decisão, exportação CSV | ✅ |
| **3. Inteligência** | 3.1 Sincronização · 3.2 e 3.3 Alertas e notificações · 3.4 Tradução para uniformes · 3.5 Previsão de demanda | 5 a 6 semanas | Sincronização (simulada), alertas configuráveis, central de notificações, tradução de tendências por setor, casos de sucesso por setor | ⚠️ Previsão de demanda não entregue |
| **4. Avançado** | 4.1 e 4.2 Relatórios · 4.3 Dashboard executivo · 4.4 Colaboração · 4.5 Backup e otimização | 5 a 6 semanas | Dashboard executivo com resumo em texto, relatórios, comentários com respostas, log de auditoria | ⚠️ Backup não registrado |
| **5. Deploy** | 5.1 Testes automatizados · 5.2 Documentação · 5.3 Deploy | 2 a 3 semanas | Build de produção validado (29 rotas), TypeScript sem erros, guia do usuário, deploy | ⚠️ Sem suíte de testes automatizados no código |

**Leitura do plano × execução:**
- **Prazo:** a estimativa era de 20 a 26 semanas para um time tradicional. Executando cada sprint como uma sessão com um agente de IA (DeepAgent), as 5 fases foram concluídas e publicadas em **22/01/2026**, data registrada no CHANGELOG.
- **Escopo:** 18 de 21 sprints foram entregues (cerca de 86%). Os cortes (previsão de demanda, backup e testes automatizados) estão explícitos na tabela.
- **Arquitetura:** o plano previa Next.js + FastAPI + Redis. A execução simplificou para **Next.js full-stack com rotas de API e Prisma**, removendo uma camada e o cache.

## O produto

![Tendências de Cores](docs/img/tendencias-cores.png)

- **14 áreas:** dashboard principal, dashboard executivo, cores, tecidos, silhuetas, análise geográfica, tradução para uniformes, comparação, relatórios, alertas, notificações, favoritos, listas e sincronização.
- **Modelo de dados:** 26 tabelas Prisma (tendências, pontos de dados mensais, regiões, alertas, relatórios, comentários, auditoria...).
- **Dados:** 250 tendências fictícias (100 cores, 75 tecidos, 75 silhuetas) × 5 regiões × 12 meses, gerados por [`app/scripts/seed.ts`](app/scripts/seed.ts).

## Stack

Next.js 14 · React 18 · TypeScript · Prisma · PostgreSQL · Tailwind CSS · shadcn/ui (Radix) · Recharts · Google Analytics 4

## Como rodar

> Os passos abaixo vêm do código e do `package.json`. **Nesta revisão do portfólio eles não foram executados** (é preciso um PostgreSQL).

```bash
cd app
cp .env.example .env          # preencha DATABASE_URL (PostgreSQL)
yarn install
yarn prisma db push           # cria as tabelas
yarn tsx scripts/seed.ts      # popula com dados fictícios
yarn dev                      # http://localhost:3000
```

## Limitações

- **A integração com a Heuritech é simulada:** `app/api/sync/route.ts` aplica variações aleatórias aos dados em vez de chamar a API real.
- Alguns gráficos aparecem vazios com os dados de exemplo (por exemplo, "Distribuição por Fase" e "Evolução de Tendências" para certos filtros).
- Não há testes automatizados nem a previsão de demanda que o plano previa.
- `app/app/layout.tsx` carrega um script da plataforma onde o app foi gerado (`apps.abacus.ai`); fora dela, ele pode ser removido.

## Próximos passos

- Conectar a API real e substituir a sincronização simulada.
- Implementar a Sprint 3.5 (previsão de demanda) e a Sprint 5.1 (testes automatizados).
- Corrigir os gráficos vazios e adicionar um conjunto de dados de exemplo mais completo.

## Licença

[MIT](LICENSE)
