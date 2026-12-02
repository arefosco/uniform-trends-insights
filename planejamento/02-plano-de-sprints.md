# Planejamento Incremental em Sprints - Aplicativo de Insights de Mercado

**Data:** 22 de Janeiro de 2026  
**Versão:** Incremental 1.0  
**Estratégia:** Desenvolvimento iterativo sem autenticação (uso interno alta gestão)

---

## 📋 Visão Geral da Estratégia

### Princípios do Planejamento

1. **Sem Autenticação**: App será usado apenas pela alta gestão internamente, sem necessidade de login/permissões
2. **Entregas Incrementais**: Cada fase representa uma conversa/implementação separada no DeepAgent
3. **Viabilidade Técnica**: Cada sprint limitado a ~5000 linhas de código
4. **Valor Progressivo**: Cada fase entrega funcionalidade utilizável imediatamente
5. **Dependências Claras**: Cada fase constrói sobre a anterior

### Stack Tecnológico Simplificado

**Frontend:**
- Next.js 14+ com App Router
- TypeScript
- Shadcn/ui + Tailwind CSS
- Recharts + D3.js para visualizações
- React Query para estado

**Backend:**
- FastAPI (Python)
- PostgreSQL para dados
- Redis para cache
- Celery para jobs assíncronos

**Infraestrutura:**
- Deploy: Vercel (Frontend) + Railway/Render (Backend)
- CI/CD: GitHub Actions
- Monitoring: Sentry

---

## 🎯 FASE 1: MVP - FUNDAÇÃO E DASHBOARDS CORE

**Objetivo:** Criar aplicação funcional com dashboards básicos para explorar tendências de cores e tecidos  
**Duração Estimada:** 4-6 semanas  
**Complexidade Total:** Alta  
**Valor Entregue:** Visualização de tendências em tempo real com dados da API Heuritech

---

### 🔷 SPRINT 1.1: Infraestrutura Base + Integração API

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~2500

#### Objetivos Claros
- Configurar projeto Next.js + FastAPI
- Conectar com API Heuritech
- Criar schema básico do banco de dados
- Implementar sistema de cache Redis

#### Funcionalidades a Implementar

**Backend (FastAPI):**
- [ ] Serviço de integração com Heuritech (`HeuritechService`)
  - Autenticação via Bearer Token
  - Métodos wrapper para endpoints principais
  - Retry logic com backoff exponencial
  - Tratamento de erros (401, 429, 500, timeout)
- [ ] Schema PostgreSQL para tabelas:
  - `attributes` (id, type, name, metadata)
  - `trend_data` (id, attribute_id, date, value, geography, segment)
  - `trend_metrics` (id, attribute_id, growth_rate, magnitude, phase)
- [ ] Migrations com Alembic
- [ ] Cache Redis para respostas da API
- [ ] Endpoints REST básicos:
  - `GET /api/attributes` (lista atributos)
  - `GET /api/trends/{attribute_id}` (dados de tendência)

**Frontend (Next.js):**
- [ ] Configuração inicial do projeto
- [ ] Design system básico com Shadcn/ui
  - Paleta de cores
  - Tipografia (Inter ou similar)
  - Componentes base: Button, Card, Select
- [ ] Layout principal com sidebar de navegação
- [ ] Header com seletor de geografia e período temporal

**Infraestrutura:**
- [ ] Variáveis de ambiente (.env)
- [ ] Docker compose para desenvolvimento local
- [ ] Script de setup inicial

#### Entregáveis Concretos
- ✅ Repositório configurado com estrutura de pastas
- ✅ API Heuritech conectada e testada (endpoint de teste)
- ✅ Banco de dados criado com schema inicial
- ✅ Aplicação rodando localmente (frontend + backend)
- ✅ README com instruções de setup

#### Estimativa de Complexidade
**Alta** - Envolve setup de múltiplos serviços e integração externa

#### Dependências
- Acesso à API Heuritech (API Key)
- PostgreSQL instalado/disponível
- Redis instalado/disponível

#### Riscos e Mitigações
- **Risco:** API Heuritech indisponível ou limites de rate
  - **Mitigação:** Implementar retry logic robusta e cache agressivo
- **Risco:** Complexidade de configuração inicial
  - **Mitigação:** Docker compose para simplificar setup

---

### 🔷 SPRINT 1.2: Carga de Dados + Dashboard Principal

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3000

#### Objetivos Claros
- Carregar dados históricos da API Heuritech (24 meses de cores e tecidos)
- Criar dashboard principal com visualizações básicas
- Implementar filtros laterais funcionais

#### Funcionalidades a Implementar

**Backend:**
- [ ] Script de carga inicial de dados
  - Buscar atributos de cores (principais 50 cores)
  - Buscar atributos de tecidos (principais 30 tecidos)
  - Buscar dados históricos de 24 meses
  - Validação e inserção no banco
  - Log de progresso
- [ ] Endpoint `GET /api/dashboard/summary`
  - Top 5 tendências em ascensão
  - Top 5 tendências em declínio
  - Métricas agregadas
- [ ] Endpoint `GET /api/trends/timeline`
  - Dados para gráfico de linha temporal
  - Filtros: geografia, período, categoria

**Frontend:**
- [ ] Dashboard principal (`/dashboard`)
  - Card de resumo executivo
    - Top 5 tendências em ascensão
    - Top 5 tendências em declínio
    - Score de oportunidade agregado
  - Gráfico de linha temporal interativo (Recharts)
    - Eixo X: tempo (últimos 12 meses)
    - Eixo Y: índice de popularidade
    - Múltiplas séries (até 5 atributos selecionados)
    - Tooltip detalhado ao hover
    - Legenda interativa
  - Painel de filtros laterais (colapsável)
    - Filtro por categoria (cores/tecidos)
    - Filtro por geografia (dropdown)
    - Filtro por segmento (Edgy/Trendy/Mainstream)
    - Botões "Aplicar" e "Limpar"
- [ ] Componentes reutilizáveis:
  - `TrendCard` (card de tendência)
  - `FilterPanel` (painel de filtros)
  - `TimelineChart` (gráfico de linha)

#### Entregáveis Concretos
- ✅ Banco de dados populado com dados reais (cores e tecidos, 24 meses)
- ✅ Dashboard principal funcional e interativo
- ✅ Filtros aplicando-se corretamente aos dados
- ✅ Visualizações responsivas (desktop e tablet)

#### Estimativa de Complexidade
**Alta** - Carga de dados pode ser demorada + gráficos interativos complexos

#### Dependências
- Sprint 1.1 concluída (infraestrutura funcionando)
- API Heuritech com acesso a dados históricos

#### Riscos e Mitigações
- **Risco:** Carga de dados muito lenta (milhares de registros)
  - **Mitigação:** Executar como job assíncrono, batch inserts otimizados
- **Risco:** Performance de gráficos com muitos dados
  - **Mitigação:** Agregar dados no backend, limitar pontos no gráfico

---

### 🔷 SPRINT 1.3: Dashboard de Cores

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2000

#### Objetivos Claros
- Criar dashboard dedicado a análise de cores
- Visualização de paletas, ciclo de vida e comparações

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `GET /api/colors/top`
  - Top 20 cores principais
  - Metadata: nome, código hex, fase, taxa de crescimento
- [ ] Endpoint `GET /api/colors/{color_id}/lifecycle`
  - Dados de ciclo de vida da cor
  - Fase atual (Edgy/Trendy/Mainstream)
  - Previsão de pico
- [ ] Endpoint `GET /api/colors/combinations`
  - Sugestões de paletas harmoniosas
  - Baseado em cores que crescem juntas

**Frontend:**
- [ ] Dashboard de cores (`/dashboard/colors`)
  - **Paleta de cores em destaque**
    - Grid visual das 20 cores principais
    - Swatches clicáveis (cor real renderizada)
    - Nome da cor e código hex
    - Indicador de fase (badge colorido)
    - Taxa de crescimento (porcentagem)
  - **Análise de ciclo de vida**
    - Gráfico visual mostrando fase do ciclo
    - Posicionamento das cores no ciclo
    - Duração estimada da tendência
  - **Combinações de cores**
    - Paletas de 3-5 cores
    - Visualização lado a lado
    - Botão para "Favoritar paleta"
  - **Comparação temporal**
    - Seletor de cor específica
    - Gráfico de linha temporal (até 24 meses)
    - Comparação com outras cores (até 3)

#### Entregáveis Concretos
- ✅ Dashboard de cores completo e visualmente atraente
- ✅ Usuário pode explorar cores em tendência
- ✅ Sugestões de paletas harmoniosas funcionando
- ✅ Comparação temporal de cores funcional

#### Estimativa de Complexidade
**Média** - Componentes visuais + lógica de combinações de cores

#### Dependências
- Sprint 1.2 concluída (dados de cores carregados)

#### Riscos e Mitigações
- **Risco:** Algoritmo de sugestão de paletas muito simples
  - **Mitigação:** Começar com lógica básica (cores que crescem juntas), pode ser refinado depois

---

### 🔷 SPRINT 1.4: Dashboard de Tecidos

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~1800

#### Objetivos Claros
- Criar dashboard de análise de materiais e tecidos
- Foco em sustentabilidade e propriedades técnicas

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `GET /api/fabrics/ranking`
  - Lista ordenada por crescimento previsto
  - Categorização: naturais, sintéticos, sustentáveis, técnicos
  - Tags de propriedades (respirável, stretch, impermeável)
- [ ] Endpoint `GET /api/fabrics/sustainability`
  - Materiais eco-friendly em destaque
  - Ranking de crescimento
  - Análise por geografia

**Frontend:**
- [ ] Dashboard de tecidos (`/dashboard/fabrics`)
  - **Ranking de materiais**
    - Lista ordenada por taxa de crescimento
    - Cards com nome, categoria, propriedades
    - Filtro por categoria (naturais/sintéticos/etc)
  - **Painel de sustentabilidade**
    - Seção dedicada a materiais eco-friendly
    - Destaque: algodão orgânico, poliéster reciclado, Tencel
    - Análise de adoção por geografia
    - Gráfico de previsão de mainstream
  - **Tabela comparativa**
    - Comparação lado a lado de materiais
    - Colunas: nome, crescimento, propriedades, sustentabilidade

#### Entregáveis Concretos
- ✅ Dashboard de tecidos completo
- ✅ Seção de sustentabilidade funcional
- ✅ Usuário pode identificar materiais em alta
- ✅ Filtros e comparações funcionando

#### Estimativa de Complexidade
**Média** - Similar ao dashboard de cores, mas com foco diferente

#### Dependências
- Sprint 1.2 concluída (dados de tecidos carregados)

#### Riscos e Mitigações
- **Risco:** Falta de dados de propriedades de tecidos na API Heuritech
  - **Mitigação:** Criar base de dados interna de propriedades (manual inicialmente)

---

### ✅ Revisão da FASE 1 (MVP)

**Total de Sprints:** 4  
**Duração Total:** 4-6 semanas  
**Linhas de Código Estimadas:** ~9300

**Funcionalidades Entregues:**
- ✅ Aplicação web funcional e rodando
- ✅ Integração completa com API Heuritech
- ✅ Dados históricos carregados (cores e tecidos, 24 meses)
- ✅ Dashboard principal com resumo executivo e gráfico temporal
- ✅ Dashboard de cores com paletas, ciclo de vida e comparações
- ✅ Dashboard de tecidos com ranking e análise de sustentabilidade
- ✅ Sistema de filtros funcionais (geografia, período, categoria)

**Valor para Usuários:**
Equipe pode explorar tendências de cores e tecidos com dados reais, visualizar ciclo de vida, identificar oportunidades de sustentabilidade e comparar atributos ao longo do tempo.

**Próximos Passos:**
FASE 2 - Adicionar mais dashboards (silhuetas, mapa geográfico) e sistema de favoritos/listas.

---

## 🎯 FASE 2: EXPANSÃO DE ANÁLISES

**Objetivo:** Adicionar dashboards de silhuetas, visualização geográfica, favoritos e análise comparativa  
**Duração Estimada:** 4-5 semanas  
**Complexidade Total:** Alta  
**Valor Entregue:** Análise multidimensional completa com ferramentas de comparação e organização

---

### 🔷 SPRINT 2.1: Mapa Geográfico Interativo

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3500

#### Objetivos Claros
- Implementar mapa de calor geográfico
- Visualizar tendências por região
- Comparação lado a lado de geografias

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `GET /api/geography/heatmap`
  - Dados agregados por geografia
  - Intensidade de popularidade por atributo
  - Suporte a filtro de atributo específico
- [ ] Endpoint `GET /api/geography/compare`
  - Comparação de duas geografias
  - Diferenças principais em atributos

**Frontend:**
- [ ] Mapa geográfico (`/dashboard/geography`)
  - **Mapa de calor interativo** (Leaflet ou Mapbox)
    - Intensidade de cor = popularidade de atributo
    - Tooltip com detalhes ao hover
    - Zoom e pan
  - **Seletor de atributo**
    - Dropdown para escolher cor/tecido/silhueta
    - Atualização do mapa em tempo real
  - **Comparação lado a lado**
    - Seleção de duas geografias
    - Visualização comparativa
    - Lista de principais diferenças
- [ ] Componente `GeographicHeatmap`
- [ ] Componente `GeographyComparator`

#### Entregáveis Concretos
- ✅ Mapa interativo funcional
- ✅ Usuário pode visualizar popularidade por região
- ✅ Comparação de duas geografias funcionando
- ✅ Seletor de atributo atualiza mapa dinamicamente

#### Estimativa de Complexidade
**Alta** - Integração de mapas interativos é complexa

#### Dependências
- Fase 1 concluída (dados de tendências disponíveis)

#### Riscos e Mitigações
- **Risco:** Performance de renderização de mapas
  - **Mitigação:** Usar bibliotecas otimizadas (Leaflet), limitar zoom levels
- **Risco:** Dados geográficos insuficientes na API
  - **Mitigação:** Agregar por regiões maiores se necessário

---

### 🔷 SPRINT 2.2: Dashboard de Silhuetas

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2200

#### Objetivos Claros
- Criar dashboard de análise de silhuetas e estilos
- Foco em aplicação para uniformes profissionais

#### Funcionalidades a Implementar

**Backend:**
- [ ] Carregar dados de silhuetas da API Heuritech
  - Wide-leg, skinny, oversized, fitted
  - Tipos de gola, comprimento de manga, bolsos
- [ ] Endpoint `GET /api/silhouettes/gallery`
  - Galeria de silhuetas em tendência
  - Filtro por tipo de peça (camisa, calça, blazer)
- [ ] Endpoint `GET /api/silhouettes/details`
  - Tendências em elementos específicos
  - Tipos de gola, manga, fechamentos

**Frontend:**
- [ ] Dashboard de silhuetas (`/dashboard/silhouettes`)
  - **Galeria visual de silhuetas**
    - Grid de cards com imagens (placeholders ou da API)
    - Categorias: wide-leg, skinny, oversized, fitted
    - Filtro por tipo de peça
    - Taxa de crescimento por silhueta
  - **Detalhes de design**
    - Análise de tipos de gola (polo, redonda, v-neck)
    - Comprimento de manga
    - Posição e estilo de bolsos
    - Tipos de fechamento
  - **Aplicação em uniformes**
    - Filtro de adequação (Diretamente Aplicável / Com Adaptação / Não Aplicável)
    - Tags por setor (saúde, hospitalidade, corporativo)
    - Sugestões de adaptação para contexto profissional

#### Entregáveis Concretos
- ✅ Dashboard de silhuetas completo
- ✅ Galeria visual funcional
- ✅ Análise de elementos de design implementada
- ✅ Filtro de adequação profissional funcionando

#### Estimativa de Complexidade
**Média** - Similar a dashboards anteriores, com foco em UI visual

#### Dependências
- Fase 1 concluída
- Dados de silhuetas disponíveis na API Heuritech

#### Riscos e Mitigações
- **Risco:** API Heuritech pode não ter imagens de silhuetas
  - **Mitigação:** Usar placeholders ou criar biblioteca de imagens interna

---

### 🔷 SPRINT 2.3: Favoritos e Listas

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2000

#### Objetivos Claros
- Implementar sistema de favoritos
- Criar funcionalidade de listas temáticas
- Permitir organização de atributos por projeto

#### Funcionalidades a Implementar

**Backend:**
- [ ] Schema de banco:
  - `favorites` (id, attribute_id, created_at)
  - `lists` (id, name, description, created_at)
  - `list_items` (id, list_id, attribute_id)
- [ ] Endpoints:
  - `POST /api/favorites/{attribute_id}` (favoritar)
  - `DELETE /api/favorites/{attribute_id}` (desfavoritar)
  - `GET /api/favorites` (listar favoritos)
  - `POST /api/lists` (criar lista)
  - `GET /api/lists` (listar todas as listas)
  - `POST /api/lists/{list_id}/items` (adicionar item)
  - `DELETE /api/lists/{list_id}/items/{item_id}` (remover item)

**Frontend:**
- [ ] Botão de favoritar em cada atributo (ícone de estrela)
- [ ] Página `/favorites`
  - Listagem de todos os favoritos
  - Grid de cards
  - Filtro por categoria
- [ ] Página `/lists`
  - Listagem de listas criadas
  - Botão "Criar Nova Lista"
- [ ] Modal de criação de lista
  - Nome e descrição
  - Seleção de atributos
- [ ] Página `/lists/{list_id}`
  - Detalhes da lista
  - Atributos incluídos
  - Botão para adicionar/remover atributos
  - Visualização de métricas agregadas da lista

#### Entregáveis Concretos
- ✅ Sistema de favoritos funcional
- ✅ Usuário pode criar listas temáticas
- ✅ Organização de atributos por projeto
- ✅ Páginas de favoritos e listas implementadas

#### Estimativa de Complexidade
**Média** - CRUD básico + UI de organização

#### Dependências
- Fase 1 concluída (atributos disponíveis para favoritar)

#### Riscos e Mitigações
- **Risco:** Sem autenticação, favoritos/listas são globais
  - **Mitigação:** Aceitável para uso interno da alta gestão (todos veem as mesmas listas)

---

### 🔷 SPRINT 2.4: Análise Comparativa

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2500

#### Objetivos Claros
- Implementar comparador side-by-side de atributos
- Criar matriz de decisão (quadrante mágico)
- Funcionalidade de exportação de comparações

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `POST /api/compare`
  - Input: lista de 2-4 atributos
  - Output: dados comparativos (métricas, timeline)
- [ ] Endpoint `GET /api/matrix`
  - Gerar dados para matriz de decisão
  - Quadrantes: magnitude vs taxa de crescimento
- [ ] Endpoint `POST /api/compare/export`
  - Gerar PDF/PNG/Excel da comparação

**Frontend:**
- [ ] Página `/compare`
  - **Interface de seleção**
    - Search + select de atributos
    - Máximo 4 atributos
  - **Comparação visual**
    - Gráficos de linha sobrepostos
    - Tabela comparativa de métricas
      - Taxa de crescimento
      - Magnitude atual
      - Fase do ciclo
      - Geografia de maior adoção
  - **Recomendação automática**
    - "Investir em X", "Monitorar Y"
- [ ] Página `/matrix`
  - **Quadrante mágico**
    - Eixo X: Magnitude (nicho → massa)
    - Eixo Y: Taxa de crescimento
    - Quadrantes: "Investir Agora", "Monitorar", "Evitar", "Manter"
    - Posicionamento de atributos no gráfico
    - Clique em ponto abre detalhes
- [ ] Botão "Exportar" com opções:
  - PDF (comparação completa)
  - PNG (gráfico)
  - Excel (dados tabulares)

#### Entregáveis Concretos
- ✅ Comparador side-by-side funcional
- ✅ Matriz de decisão visual e interativa
- ✅ Exportação em múltiplos formatos
- ✅ Recomendações automáticas baseadas em dados

#### Estimativa de Complexidade
**Alta** - Múltiplas visualizações complexas + exportação

#### Dependências
- Fase 1 concluída (dados de tendências disponíveis)

#### Riscos e Mitigações
- **Risco:** Geração de PDFs complexa
  - **Mitigação:** Usar bibliotecas robustas (WeasyPrint, jsPDF)
- **Risco:** Lógica de recomendações muito simplista
  - **Mitigação:** Começar com regras básicas, pode ser refinado com ML depois

---

### ✅ Revisão da FASE 2 (Expansão de Análises)

**Total de Sprints:** 4  
**Duração Total:** 4-5 semanas  
**Linhas de Código Estimadas:** ~10200

**Funcionalidades Entregues:**
- ✅ Mapa geográfico interativo com comparação de regiões
- ✅ Dashboard de silhuetas com análise de elementos de design
- ✅ Sistema de favoritos e listas temáticas
- ✅ Análise comparativa avançada (side-by-side + matriz de decisão)
- ✅ Exportação de comparações em múltiplos formatos
- ✅ Filtro de adequação profissional para uniformes

**Valor para Usuários:**
Equipe pode agora comparar atributos diretamente, visualizar tendências por região, organizar insights em listas por projeto, e exportar análises para apresentações. Filtros específicos para uniformes facilitam adaptação de tendências ao contexto profissional.

**Próximos Passos:**
FASE 3 - Adicionar inteligência e automação (alertas, previsões, sincronização automática).

---

## 🎯 FASE 3: INTELIGÊNCIA E AUTOMAÇÃO

**Objetivo:** Implementar sistema de alertas, previsões de demanda, sincronização automática e tradução de tendências  
**Duração Estimada:** 5-6 semanas  
**Complexidade Total:** Muito Alta  
**Valor Entregue:** Sistema inteligente que notifica proativamente, prevê demanda e oferece recomendações acionáveis

---

### 🔷 SPRINT 3.1: Sincronização Automática de Dados

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2500

#### Objetivos Claros
- Implementar job semanal de sincronização com API Heuritech
- Atualização incremental de dados
- Sistema de notificações para erros

#### Funcionalidades a Implementar

**Backend:**
- [ ] Job agendado (Celery + Cron)
  - Executar toda semana (domingo, 2AM)
  - Buscar apenas dados novos (incremental)
  - Upsert no banco de dados
  - Recalcular métricas agregadas
- [ ] Script de sincronização
  - Última data de sincronização armazenada
  - Buscar dados desde última sincronização
  - Validação de integridade
  - Log de progresso detalhado
- [ ] Sistema de notificação de erros
  - Email para admin se falha
  - Dashboard de status de sincronização
- [ ] Endpoint `GET /api/sync/status`
  - Última sincronização bem-sucedida
  - Próxima sincronização agendada
  - Status atual

**Infraestrutura:**
- [ ] Configuração de Celery worker
- [ ] Celery beat para agendamento
- [ ] Redis como message broker
- [ ] SMTP para envio de emails

**Frontend:**
- [ ] Dashboard de sincronização (`/admin/sync`)
  - Status da última sincronização
  - Histórico de sincronizações
  - Botão para forçar sincronização manual
  - Log de erros

#### Entregáveis Concretos
- ✅ Job semanal funcionando automaticamente
- ✅ Dados atualizados sem intervenção manual
- ✅ Sistema de notificação de erros operacional
- ✅ Dashboard de monitoramento de sincronização

#### Estimativa de Complexidade
**Alta** - Jobs assíncronos + agendamento + monitoramento

#### Dependências
- Fase 1 concluída (integração com API e banco de dados)
- Celery e Redis configurados

#### Riscos e Mitigações
- **Risco:** Falha de sincronização passa despercebida
  - **Mitigação:** Sistema de notificação + dashboard de status
- **Risco:** Sincronização muito lenta
  - **Mitigação:** Buscar apenas dados incrementais, batch processing

---

### 🔷 SPRINT 3.2: Sistema de Alertas - Parte 1

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2800

#### Objetivos Claros
- Criar interface de criação de alertas customizados
- Gerenciamento de alertas (editar, pausar, deletar)
- Job de verificação de condições

#### Funcionalidades a Implementar

**Backend:**
- [ ] Schema de banco:
  - `alerts` (id, name, attribute_id, condition_type, threshold, geography, segment, active, created_at)
  - `alert_triggers` (id, alert_id, triggered_at, value)
- [ ] Endpoints:
  - `POST /api/alerts` (criar alerta)
  - `GET /api/alerts` (listar alertas)
  - `PUT /api/alerts/{alert_id}` (editar)
  - `DELETE /api/alerts/{alert_id}` (deletar)
  - `PATCH /api/alerts/{alert_id}/toggle` (pausar/ativar)
- [ ] Job de verificação de alertas (Celery)
  - Executar diariamente
  - Verificar cada alerta ativo
  - Comparar com dados atuais
  - Criar registro de disparo se condição atendida

**Frontend:**
- [ ] Página `/alerts`
  - **Lista de alertas**
    - Cards com nome, condição, status
    - Botão para pausar/ativar
    - Botão para editar
    - Botão para deletar
    - Histórico de disparos
  - **Botão "Criar Novo Alerta"**
- [ ] Modal/Página de criação de alerta
  - Seleção de atributo (search + select)
  - Tipo de condição:
    - "Excede threshold" (ex: crescimento > 5%)
    - "Cai abaixo" (ex: popularidade < 2%)
    - "Transição de fase" (ex: muda de Trendy para Mainstream)
  - Input de threshold
  - Seleção de geografia (opcional)
  - Seleção de segmento (opcional)
  - Nome do alerta
  - Preview do alerta antes de salvar

#### Entregáveis Concretos
- ✅ Interface de criação de alertas funcional
- ✅ Listagem e gerenciamento de alertas
- ✅ Job de verificação rodando diariamente
- ✅ Histórico de disparos visível

#### Estimativa de Complexidade
**Alta** - Lógica de condições + jobs assíncronos

#### Dependências
- Sprint 3.1 concluída (jobs assíncronos configurados)

#### Riscos e Mitigações
- **Risco:** Lógica de verificação de condições complexa
  - **Mitigação:** Começar com condições simples (threshold numéricos), expandir depois
- **Risco:** Muitos alertas, job pode demorar
  - **Mitigação:** Otimizar queries, processar em lote

---

### 🔷 SPRINT 3.3: Sistema de Alertas - Parte 2 (Notificações)

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2200

#### Objetivos Claros
- Implementar notificações in-app
- Implementar notificações por email
- Preferências de notificação

#### Funcionalidades a Implementar

**Backend:**
- [ ] Schema de banco:
  - `notifications` (id, type, title, message, read, created_at)
- [ ] Endpoints:
  - `GET /api/notifications` (listar notificações)
  - `PATCH /api/notifications/{id}/read` (marcar como lida)
  - `DELETE /api/notifications/{id}` (deletar)
- [ ] Serviço de envio de email
  - Template HTML para alertas
  - Resumo do alerta disparado
  - Link para dashboard relevante
- [ ] Job de verificação de alertas (expandir da Sprint 3.2)
  - Ao disparar alerta: criar notificação + enviar email

**Frontend:**
- [ ] Ícone de notificações no header
  - Badge com número de não lidas
  - Dropdown com lista de notificações
  - Marcar como lida ao clicar
  - Link direto para detalhes da tendência
- [ ] Página `/notifications`
  - Lista completa de notificações
  - Filtro por lida/não lida
  - Ações em lote (marcar todas como lidas, deletar)
- [ ] Página `/settings`
  - Preferências de notificação
    - Receber emails (on/off)
    - Horário preferido para emails
  - Configurações de geografia/período padrão

#### Entregáveis Concretos
- ✅ Notificações in-app funcionais
- ✅ Badge e dropdown no header
- ✅ Emails enviados automaticamente ao disparar alertas
- ✅ Preferências de notificação salvando corretamente

#### Estimativa de Complexidade
**Alta** - Múltiplos canais de notificação + templates de email

#### Dependências
- Sprint 3.2 concluída (alertas criados e verificados)

#### Riscos e Mitigações
- **Risco:** Emails caindo em spam
  - **Mitigação:** Usar serviço de email profissional (SendGrid, AWS SES), configurar SPF/DKIM
- **Risco:** Flood de notificações se muitos alertas dispararem
  - **Mitigação:** Agrupar notificações, limitar frequência

---

### 🔷 SPRINT 3.4: Tradução de Tendências para Uniformes

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3000

#### Objetivos Claros
- Criar dashboard de "Tradução de Tendências"
- Biblioteca de casos de uso
- Tags por setor e adequação profissional

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `GET /api/translations`
  - Tendências gerais → aplicação em uniformes
  - Ex: "Oversized" → "Blazers com corte relaxado"
  - Classificação de adequação (Direta / Adaptação / Não Aplicável)
- [ ] Endpoint `GET /api/cases`
  - Casos de sucesso de aplicação de tendências
  - Filtro por setor (saúde, hospitalidade, corporativo)
- [ ] Base de dados interna:
  - `translations` (trend_id, professional_application, adaptation_notes, sector)
  - `case_studies` (title, context, insight_used, result, sector, images)

**Frontend:**
- [ ] Dashboard de tradução (`/insights/translations`)
  - **Sugestões de aplicação**
    - Lista de tendências com sugestões de adaptação
    - Ex: "Color Blocking → Detalhes em cores vibrantes em uniformes corporativos"
    - Badge de adequação profissional
    - Notas de adaptação
  - **Filtro por setor**
    - Saúde (higiene, funcionalidade)
    - Hospitalidade (elegância, conforto)
    - Corporativo (sobriedade, modernidade)
    - Varejo (acessibilidade, praticidade)
    - Industrial (segurança, durabilidade)
  - **Moodboard visual**
    - Exemplos de uniformes incorporando tendências
    - Galeria de imagens
- [ ] Biblioteca de casos (`/insights/cases`)
  - Cards de casos de sucesso
  - Cada caso:
    - Contexto (empresa/setor)
    - Insight usado (ex: "adoção de cores neutras em alta")
    - Resultado (ex: "aumento de satisfação de funcionários")
    - Imagens de antes/depois
  - Busca e filtro por setor

#### Entregáveis Concretos
- ✅ Dashboard de tradução de tendências funcional
- ✅ Biblioteca de casos de uso com filtros
- ✅ Usuário pode ver aplicação prática de tendências em uniformes
- ✅ Filtro por setor funcionando em todos os dashboards relevantes

#### Estimativa de Complexidade
**Alta** - Requer conteúdo customizado + UI complexa

#### Dependências
- Fase 2 concluída (dashboards de silhuetas e filtros)

#### Riscos e Mitigações
- **Risco:** Conteúdo de tradução/casos inexistente inicialmente
  - **Mitigação:** Criar conteúdo inicial manual (5-10 exemplos), pode ser expandido depois
- **Risco:** Difícil automatizar tradução de tendências
  - **Mitigação:** Começar manual, explorar LLMs para automatização futura

---

### 🔷 SPRINT 3.5: Previsões de Demanda (Básico)

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3500

#### Objetivos Claros
- Implementar algoritmo básico de previsão de demanda
- Interface para visualizar previsões
- Análise de cenários (conservador, moderado, agressivo)

#### Funcionalidades a Implementar

**Backend:**
- [ ] Algoritmo de previsão (simplificado)
  - Input: dados de tendência (taxa de crescimento, magnitude, fase)
  - Output: previsão de aumento/diminuição de demanda
  - Fórmula: demand_change = growth_rate * magnitude * phase_multiplier
  - Três cenários com diferentes multiplicadores
- [ ] Endpoint `POST /api/forecast`
  - Input: atributo, período de previsão
  - Output: previsão quantitativa + cenários
- [ ] Endpoint `GET /api/forecast/recommendations`
  - Recomendações de mix de produtos
  - % da coleção em cada cor/tecido/estilo

**Frontend:**
- [ ] Página `/insights/forecast`
  - **Input de previsão**
    - Seleção de atributos
    - Período de previsão (próximos 6/12 meses)
    - Opcional: dados internos de vendas
  - **Resultados de previsão**
    - Gráfico de linha com previsão
    - Área sombreada para intervalo de confiança
    - Texto: "Esperamos aumento de X% na demanda por [atributo] na estação SS/FW"
  - **Análise de cenários**
    - Três cards: Conservador, Moderado, Agressivo
    - Para cada: previsão, risco, recomendação
  - **Planejamento de coleção**
    - Gráfico de pizza com mix recomendado
    - Ex: "30% cores neutras, 20% cores vibrantes, 50% cores pastel"
    - Identificação de gaps: "Não temos produtos cobrindo tendência X"

#### Entregáveis Concretos
- ✅ Ferramenta de previsão de demanda funcional
- ✅ Análise de cenários implementada
- ✅ Recomendações de mix de produtos
- ✅ Visualizações de previsão com gráficos

#### Estimativa de Complexidade
**Muito Alta** - Algoritmos complexos + múltiplas visualizações

#### Dependências
- Fase 1 e 2 concluídas (dados completos de tendências)

#### Riscos e Mitigações
- **Risco:** Algoritmo de previsão muito simplista
  - **Mitigação:** Começar com fórmulas básicas, pode ser refinado com ML/AI depois
- **Risco:** Sem dados internos de vendas, previsão é genérica
  - **Mitigação:** Oferecer opção de upload de dados internos (futuro)

---

### ✅ Revisão da FASE 3 (Inteligência e Automação)

**Total de Sprints:** 5  
**Duração Total:** 5-6 semanas  
**Linhas de Código Estimadas:** ~14000

**Funcionalidades Entregues:**
- ✅ Sincronização automática semanal de dados
- ✅ Sistema completo de alertas customizados
- ✅ Notificações in-app e por email
- ✅ Dashboard de monitoramento de sincronização
- ✅ Tradução de tendências para uniformes profissionais
- ✅ Biblioteca de casos de uso
- ✅ Previsões de demanda com análise de cenários
- ✅ Recomendações de mix de produtos

**Valor para Usuários:**
Sistema agora funciona de forma autônoma, notificando proativamente sobre mudanças importantes. Equipe recebe recomendações acionáveis de como aplicar tendências em uniformes e pode prever demanda para planejamento de coleções. Decisões são baseadas em inteligência, não apenas dados brutos.

**Próximos Passos:**
FASE 4 - Adicionar funcionalidades avançadas (relatórios, dashboard executivo, colaboração, otimizações).

---

## 🎯 FASE 4: FUNCIONALIDADES AVANÇADAS

**Objetivo:** Relatórios customizados, dashboard executivo, colaboração, backup/auditoria e otimizações finais  
**Duração Estimada:** 5-6 semanas  
**Complexidade Total:** Muito Alta  
**Valor Entregue:** Sistema completo enterprise-ready com relatórios profissionais, visão executiva e funcionalidades avançadas

---

### 🔷 SPRINT 4.1: Geração de Relatórios - Parte 1

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~4000

#### Objetivos Claros
- Criar interface de configuração de relatórios
- Implementar processamento assíncrono
- Templates básicos de relatórios

#### Funcionalidades a Implementar

**Backend:**
- [ ] Schema de banco:
  - `reports` (id, type, config_json, status, file_path, created_at)
- [ ] Endpoints:
  - `POST /api/reports` (criar relatório)
  - `GET /api/reports` (listar relatórios)
  - `GET /api/reports/{id}/download` (baixar)
- [ ] Job assíncrono de geração (Celery)
  - Worker processa relatório em background
  - Consolida dados do banco
  - Gera PDF/Excel
  - Atualiza status: "Em processamento" → "Completo"
  - Notifica quando pronto
- [ ] Templates de relatórios:
  - **Mensal**: resumo de tendências do mês
  - **Trimestral**: análise de 3 meses
  - **Análise de Coleção**: foco em atributos específicos
  - **Executivo**: KPIs + recomendações

**Frontend:**
- [ ] Página `/reports`
  - **Botão "Gerar Novo Relatório"**
  - **Listagem de relatórios**
    - Cards com tipo, data, status
    - Badge de status (processando/completo/erro)
    - Botão de download
    - Preview (thumbnail/primeira página)
- [ ] Modal/Página de configuração
  - Tipo de relatório (dropdown)
  - Período (date range picker)
  - Atributos a incluir (multi-select)
  - Seções customizadas (checkboxes):
    - Resumo executivo
    - Gráficos de tendência
    - Tabelas comparativas
    - Recomendações
  - Campo para notas customizadas
  - Botão "Gerar Relatório"

#### Entregáveis Concretos
- ✅ Interface de configuração de relatórios
- ✅ Relatórios processados em background
- ✅ Usuário notificado quando relatório pronto
- ✅ Download de relatórios funcionando

#### Estimativa de Complexidade
**Muito Alta** - Jobs complexos + geração de arquivos

#### Dependências
- Fase 3 concluída (dados e alertas funcionando)
- Celery configurado (Sprint 3.1)

#### Riscos e Mitigações
- **Risco:** Geração de PDF complexa e propensa a erros
  - **Mitigação:** Usar bibliotecas robustas (WeasyPrint), testes extensivos
- **Risco:** Relatórios grandes demoram muito
  - **Mitigação:** Processamento assíncrono + indicador de progresso

---

### 🔷 SPRINT 4.2: Geração de Relatórios - Parte 2 (Templates)

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~3000

#### Objetivos Claros
- Criar templates profissionais de PDF e Excel
- Branding corporativo
- Histórico de relatórios com retenção

#### Funcionalidades a Implementar

**Backend:**
- [ ] Template PDF (WeasyPrint ou similar)
  - Header com logo
  - Sumário executivo
  - Seções:
    - Principais tendências em ascensão
    - Tendências em declínio
    - Recomendações acionáveis
    - Gráficos de linha temporal
    - Tabelas comparativas
  - Footer com data e página
  - Cores corporativas
- [ ] Template Excel (openpyxl)
  - Abas:
    - Resumo
    - Dados brutos
    - Gráficos
    - Recomendações
  - Formatação profissional
  - Fórmulas para cálculos dinâmicos
- [ ] Sistema de retenção
  - Armazenar relatórios por 1 ano
  - Job de limpeza mensal (deletar antigos)

**Frontend:**
- [ ] Preview de relatório (modal)
  - Primeira página/resumo
  - Scroll de páginas
- [ ] Histórico com metadata
  - Data de geração
  - Usuário que solicitou (se houver multi-user no futuro)
  - Tamanho do arquivo
  - Número de páginas

#### Entregáveis Concretos
- ✅ Templates profissionais de PDF e Excel
- ✅ Branding corporativo aplicado
- ✅ Preview de relatórios funcional
- ✅ Sistema de retenção e limpeza implementado

#### Estimativa de Complexidade
**Alta** - Design de templates + múltiplos formatos

#### Dependências
- Sprint 4.1 concluída (geração de relatórios funcionando)

#### Riscos e Mitigações
- **Risco:** Templates ficarem quebrados com dados inesperados
  - **Mitigação:** Validação rigorosa de dados, fallbacks para valores ausentes

---

### 🔷 SPRINT 4.3: Dashboard Executivo

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3500

#### Objetivos Claros
- Criar dashboard focado em KPIs estratégicos
- Resumo narrativo automático
- Recomendações acionáveis priorizadas

#### Funcionalidades a Implementar

**Backend:**
- [ ] Endpoint `GET /api/executive/kpis`
  - KPIs calculados:
    - % de alinhamento da coleção atual com tendências
    - Risco de estoque (atributos em declínio)
    - Índice de inovação (atributos Edgy adotados)
  - Comparação com período anterior
- [ ] Endpoint `GET /api/executive/narrative`
  - Texto gerado automaticamente com insights principais
  - Ex: "Esta semana, tecidos sustentáveis cresceram 8%. Cores neutras atingiram mainstream na Europa."
  - Pode usar templates ou LLM no futuro
- [ ] Endpoint `GET /api/executive/actions`
  - 5-10 recomendações priorizadas
  - Ex: "Investir em cor X (crescimento 15%)", "Descontinuar tecido Y (declínio 10%)"
  - Algoritmo de priorização baseado em impacto x esforço

**Frontend:**
- [ ] Dashboard executivo (`/executive`)
  - **KPIs principais** (cards grandes)
    - Alinhamento de coleção (gauge chart)
    - Risco de estoque (semáforo vermelho/amarelo/verde)
    - Índice de inovação (número + sparkline)
    - Comparação com período anterior (% mudança)
  - **Resumo narrativo**
    - Texto gerado automaticamente
    - Atualizado após cada sincronização
    - Destaques em negrito
  - **Recomendações acionáveis**
    - Lista numerada e priorizada
    - Cada item: ação + justificativa + impacto esperado
    - Botão "Ver Detalhes" (link para atributo)
  - **Gráfico de radar**
    - Visualização multidimensional
    - Eixos: cores, tecidos, silhuetas, sustentabilidade, inovação
    - Comparação: situação atual vs ideal

#### Entregáveis Concretos
- ✅ Dashboard executivo visual e informativo
- ✅ KPIs calculados e exibidos
- ✅ Resumo narrativo automático
- ✅ Lista de ações prioritárias funcionando

#### Estimativa de Complexidade
**Muito Alta** - Algoritmos de KPIs + geração de texto + visualizações complexas

#### Dependências
- Fase 3 concluída (previsões e inteligência disponíveis)

#### Riscos e Mitigações
- **Risco:** Algoritmos de KPIs muito simplistas
  - **Mitigação:** Começar com cálculos básicos, refinar com feedback dos usuários
- **Risco:** Geração de narrativa genérica/pouco útil
  - **Mitigação:** Templates bem desenhados, considerar LLM para melhorar (GPT-4)

---

### 🔷 SPRINT 4.4: Colaboração e Comentários

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~2200

#### Objetivos Claros
- Sistema de comentários em tendências
- Logs de auditoria (acesso e mudanças)

#### Funcionalidades a Implementar

**Backend:**
- [ ] Schema de banco:
  - `comments` (id, attribute_id, text, created_at)
  - `audit_logs` (id, action, resource_type, resource_id, timestamp)
- [ ] Endpoints:
  - `POST /api/comments` (criar comentário)
  - `GET /api/comments/{attribute_id}` (listar comentários de atributo)
  - `DELETE /api/comments/{id}` (deletar comentário)
  - `GET /api/audit` (logs de auditoria - admin)
- [ ] Logging automático:
  - Acesso a páginas
  - Criação/edição/deleção de alertas/listas/relatórios
  - Mudanças de configuração

**Frontend:**
- [ ] Seção de comentários em página de detalhes de atributo
  - Campo de texto para novo comentário
  - Lista de comentários com timestamp
  - Botão deletar (se autor)
- [ ] Dashboard de auditoria (`/admin/audit`)
  - Listagem de logs
  - Filtro por tipo de ação, data
  - Busca por recurso

#### Entregáveis Concretos
- ✅ Sistema de comentários funcional
- ✅ Equipe pode documentar insights em atributos
- ✅ Logs de auditoria registrando ações
- ✅ Dashboard de auditoria para monitoramento

#### Estimativa de Complexidade
**Média** - CRUD básico + logging

#### Dependências
- Nenhuma específica (pode ser feito em paralelo)

#### Riscos e Mitigações
- **Risco:** Logs de auditoria crescem muito
  - **Mitigação:** Retenção de 6 meses, job de limpeza

---

### 🔷 SPRINT 4.5: Backup, Otimização e Polimento Final

**Duração:** 1-2 semanas  
**Linhas de Código Estimadas:** ~3000

#### Objetivos Claros
- Implementar backup automático
- Otimizar performance (queries, lazy loading)
- Responsividade e acessibilidade
- Temas (light/dark mode)

#### Funcionalidades a Implementar

**Backend:**
- [ ] Backup automático diário
  - Dump do PostgreSQL
  - Upload para S3/Cloud Storage
  - Retenção: 30 dias (diário) + 12 meses (mensal)
  - Testes de restore periódicos (manual inicialmente)
- [ ] Otimização de queries
  - Análise de queries lentas (pg_stat_statements)
  - Criar índices apropriados
  - Eager loading onde necessário
  - Paginação cursor-based
- [ ] Compressão e CDN
  - Gzip compression
  - CDN para assets estáticos

**Frontend:**
- [ ] Responsividade completa
  - Desktop: sidebar + grid 3-4 colunas
  - Tablet: sidebar colapsável, grid 2 colunas
  - Mobile: bottom bar/hamburger, coluna única
  - Testes em múltiplos dispositivos
- [ ] Acessibilidade (WCAG 2.1 AA)
  - Contraste mínimo 4.5:1
  - Navegação por teclado completa
  - Screen reader support (aria-labels)
  - Modo de alto contraste
- [ ] Temas
  - Toggle light/dark mode (header)
  - Persistir preferência (localStorage)
  - Transição suave
- [ ] Lazy loading
  - Code splitting por rota
  - Lazy load de gráficos pesados
  - Skeleton loading states

**Infraestrutura:**
- [ ] Monitoramento
  - Sentry para error tracking
  - Logging estruturado (Winston)
  - Dashboard de health da API Heuritech
  - Google Analytics (eventos de uso)

#### Entregáveis Concretos
- ✅ Backup automático funcionando
- ✅ Queries otimizadas (<200ms)
- ✅ Aplicação totalmente responsiva
- ✅ WCAG 2.1 AA compliance
- ✅ Dark mode implementado
- ✅ Monitoring completo (Sentry, logs, analytics)

#### Estimativa de Complexidade
**Alta** - Múltiplas frentes de otimização

#### Dependências
- Todas as fases anteriores (polimento final)

#### Riscos e Mitigações
- **Risco:** Responsividade quebra componentes complexos (mapas, gráficos)
  - **Mitigação:** Testes extensivos, versões simplificadas para mobile se necessário
- **Risco:** Dark mode quebra contraste/legibilidade
  - **Mitigação:** Paleta de cores bem planejada, testes de contraste

---

### ✅ Revisão da FASE 4 (Funcionalidades Avançadas)

**Total de Sprints:** 5  
**Duração Total:** 5-6 semanas  
**Linhas de Código Estimadas:** ~15700

**Funcionalidades Entregues:**
- ✅ Sistema completo de geração de relatórios customizados (PDF e Excel)
- ✅ Templates profissionais com branding
- ✅ Dashboard executivo com KPIs, narrativa e recomendações
- ✅ Sistema de comentários e colaboração
- ✅ Logs de auditoria
- ✅ Backup automático diário
- ✅ Performance otimizada
- ✅ Responsividade completa (desktop, tablet, mobile)
- ✅ Acessibilidade (WCAG 2.1 AA)
- ✅ Dark mode
- ✅ Monitoring e analytics

**Valor para Usuários:**
Sistema agora está completo e enterprise-ready. Equipe pode gerar relatórios profissionais para apresentações, executivos têm dashboard dedicado com visão estratégica, colaboração via comentários, e sistema é robusto com backups e monitoramento. Funciona perfeitamente em qualquer dispositivo e é acessível.

**Próximos Passos:**
FASE 5 (Opcional) - Testes, documentação e deploy em produção.

---

## 🎯 FASE 5: TESTES, DOCUMENTAÇÃO E DEPLOY (OPCIONAL)

**Objetivo:** Garantir qualidade com testes, documentar sistema e fazer deploy em produção  
**Duração Estimada:** 2-3 semanas  
**Complexidade Total:** Média  
**Valor Entregue:** Sistema testado, documentado e em produção

---

### 🔷 SPRINT 5.1: Testes Automatizados

**Duração:** 1 semana  
**Linhas de Código Estimadas:** ~3000 (testes)

#### Objetivos Claros
- Implementar testes unitários (backend)
- Testes de integração (API)
- Testes frontend (componentes)
- Testes E2E (fluxos críticos)

#### Funcionalidades a Implementar

**Backend (Pytest):**
- [ ] Testes unitários
  - Services (HeuritechService, alertas, previsões)
  - Models (validações)
  - Cobertura >80%
  - Mocks de API Heuritech
- [ ] Testes de integração
  - Rotas de API (todos os endpoints principais)
  - Test database
  - Testes de jobs assíncronos (mock)

**Frontend (Jest + React Testing Library):**
- [ ] Testes de componentes principais
  - TrendCard, FilterPanel, TimelineChart
  - Modal de criação de alertas
  - Dashboard pages (smoke tests)
- [ ] Testes de hooks customizados
- [ ] Snapshot tests para UI

**E2E (Playwright):**
- [ ] Fluxos críticos:
  - Navegar dashboard principal → filtrar → favoritar
  - Criar alerta → verificar listagem
  - Gerar relatório → baixar
  - Comparar atributos → exportar

#### Entregáveis Concretos
- ✅ Suite de testes implementada
- ✅ Cobertura >80% backend
- ✅ Testes E2E dos fluxos críticos
- ✅ CI executando testes em cada commit

#### Estimativa de Complexidade
**Média** - Testes são trabalhosos mas bem-definidos

#### Dependências
- Todas as funcionalidades implementadas (Fase 1-4)

#### Riscos e Mitigações
- **Risco:** Testes E2E flaky (falham aleatoriamente)
  - **Mitigação:** Waits apropriados, retry logic, fixtures consistentes

---

### 🔷 SPRINT 5.2: Documentação Completa

**Duração:** 3-5 dias  
**Linhas de Código Estimadas:** ~500 (documentação)

#### Objetivos Claros
- README detalhado
- Documentação de API (Swagger)
- Guia de usuário
- Documentação de deploy

#### Funcionalidades a Implementar

**Documentação técnica:**
- [ ] README.md completo
  - Descrição do projeto
  - Pré-requisitos
  - Instalação passo a passo
  - Variáveis de ambiente
  - Como rodar localmente
  - Como rodar testes
  - Estrutura de pastas
- [ ] Documentação de API
  - OpenAPI/Swagger (FastAPI gera automaticamente)
  - Endpoint `/docs` acessível
  - Exemplos de request/response
- [ ] CONTRIBUTING.md
  - Guia para novos desenvolvedores
  - Padrões de código
  - Processo de PR

**Documentação de usuário:**
- [ ] Seção "Ajuda" no app
  - FAQ
  - Tutoriais passo a passo:
    - Como criar um alerta
    - Como gerar um relatório
    - Como comparar atributos
  - Tooltips contextuais em toda a UI
- [ ] Vídeo tutorial (opcional)
  - Screencast de 5-10 minutos
  - Tour pelo sistema

**Documentação de deploy:**
- [ ] DEPLOY.md
  - Setup de ambiente de produção
  - Configuração de servidores
  - Variáveis de ambiente de produção
  - Processos de backup e restore
  - Troubleshooting comum

#### Entregáveis Concretos
- ✅ README completo e atualizado
- ✅ Documentação de API acessível
- ✅ Guia de usuário no app
- ✅ Documentação de deploy pronta

#### Estimativa de Complexidade
**Baixa** - Documentação é importante mas não complexa

#### Dependências
- Sistema completo (Fase 1-4)

---

### 🔷 SPRINT 5.3: Deploy em Produção

**Duração:** 3-5 dias  
**Linhas de Código Estimadas:** ~1000 (configs de infra)

#### Objetivos Claros
- Deploy de frontend (Vercel)
- Deploy de backend (Railway/Render/AWS)
- Configuração de domínio
- Setup de CI/CD
- Go-live

#### Funcionalidades a Implementar

**Infraestrutura:**
- [ ] Deploy frontend (Vercel)
  - Conectar repositório GitHub
  - Configurar variáveis de ambiente
  - Domain customizado (opcional)
- [ ] Deploy backend (Railway/Render)
  - PostgreSQL em produção
  - Redis em produção
  - Celery workers
  - Variáveis de ambiente (API keys, secrets)
- [ ] CI/CD (GitHub Actions)
  - Pipeline: lint → test → build → deploy
  - Deploy automático em push para `main`
  - Deploy manual para `production`
- [ ] Monitoring
  - Sentry configurado em produção
  - Logs centralizados
  - Alertas de uptime (UptimeRobot)

**Validação:**
- [ ] Smoke tests em produção
  - Todos os dashboards carregam
  - API Heuritech conectada
  - Jobs assíncronos rodando
  - Emails enviando
- [ ] Testes de carga (opcional)
  - Simular múltiplos usuários
  - Verificar performance sob carga
- [ ] Rollback plan
  - Documentar processo de rollback
  - Backup pré-deploy

#### Entregáveis Concretos
- ✅ Aplicação em produção e acessível
- ✅ CI/CD funcionando
- ✅ Monitoring ativo
- ✅ Go-live bem-sucedido

#### Estimativa de Complexidade
**Alta** - Deploy sempre tem surpresas

#### Dependências
- Sprints 5.1 e 5.2 (testes passando, documentação pronta)

#### Riscos e Mitigações
- **Risco:** Erros inesperados em produção
  - **Mitigação:** Deploy em ambiente de staging primeiro, smoke tests
- **Risco:** Secrets/variáveis de ambiente erradas
  - **Mitigação:** Checklist de variáveis, validação automática

---

### ✅ Revisão da FASE 5 (Testes, Documentação e Deploy)

**Total de Sprints:** 3  
**Duração Total:** 2-3 semanas  
**Linhas de Código Estimadas:** ~4500

**Funcionalidades Entregues:**
- ✅ Suite completa de testes (unitários, integração, E2E)
- ✅ Cobertura >80%
- ✅ Documentação completa (técnica e usuário)
- ✅ Sistema em produção
- ✅ CI/CD automatizado
- ✅ Monitoring ativo

**Valor para Usuários:**
Sistema está em produção, estável, testado e documentado. Equipe pode usar com confiança, sabendo que há monitoramento e processos de rollback em caso de problemas.

---

## 📊 RESUMO GERAL DO PLANEJAMENTO

### Estatísticas do Projeto

| Fase | Sprints | Duração | Linhas de Código | Complexidade |
|------|---------|---------|------------------|--------------|
| **FASE 1: MVP** | 4 | 4-6 semanas | ~9.300 | Alta |
| **FASE 2: Expansão** | 4 | 4-5 semanas | ~10.200 | Alta |
| **FASE 3: Inteligência** | 5 | 5-6 semanas | ~14.000 | Muito Alta |
| **FASE 4: Avançado** | 5 | 5-6 semanas | ~15.700 | Muito Alta |
| **FASE 5: Deploy** | 3 | 2-3 semanas | ~4.500 | Média |
| **TOTAL** | **21** | **20-26 semanas** | **~53.700** | **- ** |

### Timeline Estimado

**Cenário Otimista:** 20 semanas (5 meses)  
**Cenário Realista:** 23 semanas (5.5 meses)  
**Cenário Conservador:** 26 semanas (6.5 meses)

### Entregas por Fase

**Após FASE 1 (MVP):** Sistema funcional com dashboards de cores e tecidos, filtros e visualizações básicas.

**Após FASE 2 (Expansão):** Mapa geográfico, silhuetas, favoritos, listas e análise comparativa completa.

**Após FASE 3 (Inteligência):** Sistema autônomo com alertas, previsões, tradução de tendências e sincronização automática.

**Após FASE 4 (Avançado):** Sistema enterprise-ready com relatórios, dashboard executivo, colaboração e otimizações.

**Após FASE 5 (Deploy):** Sistema em produção, testado, documentado e monitorado.

---

## 🔄 Estratégia de Implementação no DeepAgent

### Como Usar Este Planejamento

**Abordagem Incremental:**
1. Cada **sprint** pode ser uma conversa/implementação separada no DeepAgent
2. Ao concluir um sprint, validar funcionamento antes de avançar
3. Ajustar planejamento conforme necessário baseado em feedback

**Exemplo de Fluxo:**

**Conversa 1 (Sprint 1.1):**
```
"Vamos implementar o Sprint 1.1 do planejamento incremental: 
Infraestrutura Base + Integração API.

Objetivos:
- Configurar projeto Next.js + FastAPI
- Conectar com API Heuritech
- Criar schema básico do banco de dados
- Implementar cache Redis

Siga exatamente as funcionalidades listadas no sprint."
```

**Conversa 2 (Sprint 1.2):**
```
"Sprint 1.1 concluído com sucesso! Agora vamos para o Sprint 1.2:
Carga de Dados + Dashboard Principal.

A infraestrutura está pronta, agora vamos carregar dados e criar 
visualizações. Siga as funcionalidades listadas no sprint 1.2."
```

**E assim por diante...**

### Flexibilidade

- **Sprints podem ser combinados** se complexidade for menor que estimada
- **Sprints podem ser divididos** se complexidade for maior
- **Ordem pode ser ajustada** respeitando dependências
- **Funcionalidades podem ser removidas** se não agregar valor

### Validação entre Fases

Ao concluir cada **fase completa**, fazer:
1. Revisão de funcionalidades entregues
2. Testes manuais de todos os fluxos principais
3. Demonstração para stakeholders
4. Coleta de feedback
5. Ajuste do planejamento das próximas fases se necessário

---

## 🎯 Próximos Passos Recomendados

### 1. Preparação
- [ ] Obter acesso à API Heuritech (API Key)
- [ ] Definir stack de deployment (Vercel + Railway? AWS?)
- [ ] Configurar repositório GitHub
- [ ] Setup de ambientes (dev, staging, prod)

### 2. Kickoff
- [ ] Começar pelo **Sprint 1.1** (Infraestrutura Base)
- [ ] Criar projeto e configurar ambientes locais
- [ ] Primeira chamada bem-sucedida à API Heuritech
- [ ] Validar conectividade de todos os serviços

### 3. Iteração
- [ ] Seguir ordem dos sprints
- [ ] Validar cada entregável antes de avançar
- [ ] Manter comunicação constante com stakeholders
- [ ] Documentar decisões técnicas importantes

---

## 📝 Notas Importantes

### Decisões de Design

**Sem Autenticação:**
- Aplicação focada em uso interno pela alta gestão
- Sem login/logout, permissões, recuperação de senha
- Todos os usuários têm acesso completo
- Favoritos e listas são compartilhados (globais)
- Simplifica enormemente a implementação

**Stack Moderna:**
- Next.js 14+ com App Router (melhor performance)
- TypeScript (segurança de tipos)
- Shadcn/ui (componentes bonitos e customizáveis)
- FastAPI (Python, rápido e bem documentado)
- PostgreSQL (robusto para dados relacionais)
- Redis (cache e fila de mensagens)

**Foco em Valor:**
- Priorizar visualizações e insights sobre funcionalidades de suporte
- Dashboards primeiro, otimizações depois
- Inteligência (alertas, previsões) só após dados estarem consolidados
- Relatórios e features avançadas por último

### Riscos Principais

1. **Integração com API Heuritech**
   - Pode ter limites de rate não documentados
   - Mitigação: cache agressivo, retry logic, monitoramento

2. **Performance com Grande Volume de Dados**
   - 24 meses de dados para múltiplos atributos
   - Mitigação: índices apropriados, paginação, agregação no backend

3. **Complexidade de Visualizações**
   - Mapas, gráficos interativos podem ser desafiadores
   - Mitigação: usar bibliotecas maduras, começar simples e iterar

4. **Jobs Assíncronos**
   - Celery, sincronizações, alertas precisam funcionar 24/7
   - Mitigação: monitoring robusto, retry logic, fallbacks

### Possíveis Expansões Futuras (Pós-FASE 5)

- **Autenticação e Multi-Tenancy** (se escalar para múltiplas empresas)
- **Machine Learning Avançado** (modelos de previsão com redes neurais)
- **Integração com ERP** (importar dados de vendas automaticamente)
- **Mobile App Nativo** (iOS/Android)
- **API Pública** (permitir integrações externas)
- **Dashboard Customizável** (drag-and-drop de widgets)
- **Análise de Sentimento** (scraping de redes sociais sobre tendências)
- **Recomendações Personalizadas** (IA sugere atributos baseado em histórico)

---

**Documento criado em:** 22 de Janeiro de 2026  
**Última atualização:** 22 de Janeiro de 2026  
**Versão:** 1.0 - Planejamento Incremental
