# Uniform Insights

**Plataforma de Inteligência de Mercado para Uniformes Profissionais**

Aplicação web para análise de tendências de moda (cores, tecidos, silhuetas) aplicadas ao mercado de uniformes profissionais, integrando dados da API Heuritech.

## 🚀 Funcionalidades

### Dashboard Principal
- Visão geral de KPIs de tendências
- Gráficos de evolução temporal
- Filtros por região, período e segmento

### Análise de Cores
- Catálogo de 100+ tendências de cores
- Distribuição por categoria (Neutros, Terra, Pastéis, Vibrantes, Clássicos)
- Análise de crescimento e fase do ciclo

### Análise de Tecidos
- 75+ tendências de tecidos monitoradas
- Categorias: Naturais, Sintéticos, Mistos, Técnicos
- Propriedades técnicas detalhadas

### Análise de Silhuetas
- 75+ silhuetas catalogadas
- Categorias: Superior, Inferior, Vestido, Acessório
- Aplicabilidade por setor

### Análise Geográfica
- Dados por 5 regiões brasileiras
- Comparativo regional de tendências
- Identificação de variações locais

### Comparação de Tendências
- Comparação lado-a-lado de 2-4 itens
- Matriz de decisão (quadrante mágico)
- Exportação para CSV

### Favoritos e Listas
- Sistema de favoritos pessoais
- Criação de listas customizadas
- Organização por projeto/coleção

### Sistema de Alertas
- Alertas configuráveis por condição
- Monitoramento de crescimento/declínio
- Notificações de mudança de fase

### Tradução para Uniformes
- Adaptação de tendências de moda para uniformes
- Casos de sucesso por setor
- Análise de adequação

### Sincronização
- Integração com API Heuritech
- Sincronização manual e automática
- Histórico de atualizações

### Dashboard Executivo
- KPIs estratégicos
- Recomendações por prioridade
- Narrativa executiva gerada
- Análise por segmento e região

### Sistema de Relatórios
- Relatórios personalizados
- Tipos: Mensal, Trimestral, Coleção, Executivo, Custom
- Download em CSV
- Preview de relatórios

## 🛠️ Stack Tecnológico

- **Frontend:** Next.js 14, React 18, TypeScript
- **Estilização:** Tailwind CSS, Shadcn/ui
- **Gráficos:** Recharts
- **Banco de Dados:** PostgreSQL (Prisma ORM)
- **Analytics:** Google Analytics 4

## 📁 Estrutura do Projeto

```
nextjs_space/
├── app/                    # App Router (Next.js 14)
│   ├── page.tsx           # Dashboard principal
│   ├── colors/            # Análise de cores
│   ├── fabrics/           # Análise de tecidos
│   ├── silhouettes/       # Análise de silhuetas
│   ├── geography/         # Análise geográfica
│   ├── compare/           # Comparação de tendências
│   ├── favorites/         # Itens favoritos
│   ├── lists/             # Listas customizadas
│   ├── alerts/            # Sistema de alertas
│   ├── notifications/     # Central de notificações
│   ├── translations/      # Tradução para uniformes
│   ├── sync/              # Sincronização de dados
│   ├── executive/         # Dashboard executivo
│   ├── reports/           # Sistema de relatórios
│   └── api/               # API Routes
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Componentes base (Shadcn)
│   ├── layout/           # Header, Sidebar
│   ├── charts/           # Wrapper Recharts
│   └── dashboard/        # Componentes de dashboard
├── lib/                   # Utilitários
│   ├── db.ts             # Cliente Prisma
│   ├── types.ts          # Tipos TypeScript
│   └── utils.ts          # Funções auxiliares
├── prisma/
│   └── schema.prisma     # Schema do banco de dados
└── scripts/
    └── seed.ts           # Script de população
```

## 📊 Modelo de Dados

### Entidades Principais
- **ColorTrend:** Tendências de cores com dados históricos
- **FabricTrend:** Tendências de tecidos com propriedades técnicas
- **SilhouetteTrend:** Tendências de silhuetas com setores
- **Region:** Regiões geográficas
- **Category:** Categorias de classificação

### Entidades de Funcionalidades
- **Favorite:** Itens favoritos do usuário
- **List/ListItem:** Listas customizadas
- **Alert/AlertTrigger:** Sistema de alertas
- **Notification:** Central de notificações
- **Translation/CaseStudy:** Traduções e casos de sucesso
- **SyncLog:** Histórico de sincronizações
- **Report:** Relatórios gerados
- **Comment/CommentReply:** Sistema de comentários
- **AuditLog:** Log de auditoria
- **ExecutiveMetric:** Métricas executivas

## 🔧 Configuração

### Variáveis de Ambiente

```env
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_GA_MEASUREMENT_ID="G-XXXXXXXXXX"
```

### Comandos

```bash
# Instalar dependências
yarn install

# Gerar cliente Prisma
yarn prisma generate

# Aplicar migrações
yarn prisma db push

# Popular banco de dados
yarn prisma db seed

# Desenvolvimento
yarn dev

# Build de produção
yarn build
```

## 📈 API Endpoints

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/dashboard` | GET | Dados do dashboard principal |
| `/api/colors` | GET | Lista de tendências de cores |
| `/api/fabrics` | GET | Lista de tendências de tecidos |
| `/api/silhouettes` | GET | Lista de tendências de silhuetas |
| `/api/geography` | GET | Dados geográficos |
| `/api/compare` | GET | Dados para comparação |
| `/api/favorites` | GET/POST/DELETE | Gerenciar favoritos |
| `/api/lists` | GET/POST/DELETE | Gerenciar listas |
| `/api/alerts` | GET/POST/PATCH/DELETE | Gerenciar alertas |
| `/api/notifications` | GET/PATCH/DELETE | Gerenciar notificações |
| `/api/translations` | GET/POST | Traduções e casos de sucesso |
| `/api/sync` | GET/POST | Status e execução de sync |
| `/api/executive` | GET | Dados do dashboard executivo |
| `/api/reports` | GET/POST/DELETE | Gerenciar relatórios |
| `/api/comments` | GET/POST/PATCH/DELETE | Gerenciar comentários |

## 🎨 Design System

- **Cores principais:** Indigo (#6366F1), White, Gray scale
- **Tipografia:** Inter (system font)
- **Componentes:** Shadcn/ui (Radix primitives)
- **Ícones:** Lucide React

## 📱 Navegação

1. Dashboard Principal
2. Cores
3. Tecidos
4. Silhuetas
5. Análise Geográfica
6. Comparar
7. Favoritos
8. Minhas Listas
9. Tradução para Uniformes
10. Alertas
11. Sincronização
12. Dashboard Executivo
13. Relatórios

## 🔐 Acesso

A aplicação foi desenvolvida para uso interno (alta gestão), sem autenticação externa. O acesso é controlado pela URL de deploy.

**URL de Produção:** https://uniforminsights.abacusai.app

## 📝 Licença

Licença MIT (ver LICENSE na raiz)
