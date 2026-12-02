import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const regions = [
  { name: 'Europa', code: 'EU' },
  { name: 'América do Norte', code: 'NA' },
  { name: 'América do Sul', code: 'SA' },
  { name: 'Asia', code: 'AS' },
  { name: 'Global', code: 'GL' },
];

const colorCategories = [
  { name: 'Quentes' },
  { name: 'Frias' },
  { name: 'Neutras' },
  { name: 'Vibrantes' },
];

const fabricCategories = [
  { name: 'Naturais' },
  { name: 'Sintéticos' },
  { name: 'Sustentáveis' },
  { name: 'Inovadores' },
];

const silhouetteCategories = [
  { name: 'Fitted' },
  { name: 'Relaxed' },
  { name: 'Structured' },
  { name: 'Oversized' },
];

const silhouettesData = [
  { name: 'Slim Fit Clássico', type: 'camisa', category: 'Fitted', segment: 'corporate', applicability: 'direct', sectors: ['corporativo', 'hospitalidade'], collarType: 'Colarinho Italiano', sleeveLength: 'Longa', pocketStyle: 'Sem Bolso', description: 'Corte ajustado tradicional para ambientes corporativos' },
  { name: 'Regular Comfort', type: 'camisa', category: 'Relaxed', segment: 'healthcare', applicability: 'direct', sectors: ['saude', 'educacao'], collarType: 'Gola Polo', sleeveLength: 'Curta', pocketStyle: 'Bolso Frontal', description: 'Modelagem confortável para longas jornadas' },
  { name: 'Wide Leg Moderno', type: 'calça', category: 'Relaxed', segment: 'hospitality', applicability: 'adaptation', sectors: ['hospitalidade', 'corporativo'], collarType: null, sleeveLength: null, pocketStyle: 'Bolsos Laterais', description: 'Calça de pernas largas com visual contemporâneo' },
  { name: 'Straight Cut Profissional', type: 'calça', category: 'Structured', segment: 'corporate', applicability: 'direct', sectors: ['corporativo', 'industrial'], collarType: null, sleeveLength: null, pocketStyle: 'Bolsos Embutidos', description: 'Corte reto clássico para uniforme profissional' },
  { name: 'Blazer Estruturado', type: 'blazer', category: 'Structured', segment: 'corporate', applicability: 'direct', sectors: ['corporativo', 'hospitalidade'], collarType: 'Lapela Chanfrada', sleeveLength: 'Longa', pocketStyle: 'Bolsos Frontais', description: 'Blazer formal com ombros estruturados' },
  { name: 'Blazer Descontraído', type: 'blazer', category: 'Relaxed', segment: 'hospitality', applicability: 'direct', sectors: ['hospitalidade', 'corporativo'], collarType: 'Lapela Entalhada', sleeveLength: 'Longa', pocketStyle: 'Bolso Patch', description: 'Blazer com caimento natural e confortável' },
  { name: 'Vestido Linha A', type: 'vestido', category: 'Fitted', segment: 'corporate', applicability: 'direct', sectors: ['corporativo', 'hospitalidade'], collarType: 'Gola Redonda', sleeveLength: 'Curta', pocketStyle: 'Bolsos Laterais', description: 'Vestido clássico com saia evasê' },
  { name: 'Vestido Reto', type: 'vestido', category: 'Structured', segment: 'healthcare', applicability: 'direct', sectors: ['saude', 'corporativo'], collarType: 'Gola V', sleeveLength: 'Curta', pocketStyle: 'Sem Bolso', description: 'Vestido com corte reto e elegante' },
  { name: 'Jaqueta Utilitária', type: 'jaqueta', category: 'Oversized', segment: 'industrial', applicability: 'direct', sectors: ['industrial', 'saude'], collarType: 'Gola Alta', sleeveLength: 'Longa', pocketStyle: 'Múltiplos Bolsos', description: 'Jaqueta funcional com múltiplos bolsos' },
  { name: 'Bomber Corporativo', type: 'jaqueta', category: 'Relaxed', segment: 'corporate', applicability: 'adaptation', sectors: ['corporativo', 'educacao'], collarType: 'Gola Canelada', sleeveLength: 'Longa', pocketStyle: 'Bolsos Zip', description: 'Jaqueta bomber adaptada para uso profissional' },
  { name: 'Camisa Oversized', type: 'camisa', category: 'Oversized', segment: 'hospitality', applicability: 'adaptation', sectors: ['hospitalidade'], collarType: 'Colarinho Aberto', sleeveLength: 'Longa', pocketStyle: 'Bolso Frontal Grande', description: 'Camisa ampla com visual moderno' },
  { name: 'Calça Cargo Funcional', type: 'calça', category: 'Relaxed', segment: 'industrial', applicability: 'direct', sectors: ['industrial', 'saude'], collarType: null, sleeveLength: null, pocketStyle: 'Bolsos Cargo', description: 'Calça utilitária com bolsos funcionais' },
  { name: 'Scrub V-Neck', type: 'camisa', category: 'Relaxed', segment: 'healthcare', applicability: 'direct', sectors: ['saude'], collarType: 'Gola V', sleeveLength: 'Curta', pocketStyle: 'Bolsos Frontais', description: 'Top de scrub clássico para área da saúde' },
  { name: 'Chef Coat Contemporâneo', type: 'jaqueta', category: 'Fitted', segment: 'hospitality', applicability: 'direct', sectors: ['hospitalidade'], collarType: 'Gola Mandarin', sleeveLength: 'Longa', pocketStyle: 'Bolso Termômetro', description: 'Dólmã de chef com design moderno' },
  { name: 'Colete Estruturado', type: 'blazer', category: 'Structured', segment: 'hospitality', applicability: 'direct', sectors: ['hospitalidade', 'corporativo'], collarType: 'Gola V', sleeveLength: 'Sem Manga', pocketStyle: 'Bolsos Frontais', description: 'Colete formal para atendimento' },
];

const colorsData = [
  { name: 'Azul Marinho', hexCode: '#1E3A5F', rgbCode: 'rgb(30, 58, 95)', category: 'Frias', segment: 'corporate' },
  { name: 'Cinza Grafite', hexCode: '#4A4A4A', rgbCode: 'rgb(74, 74, 74)', category: 'Neutras', segment: 'corporate' },
  { name: 'Verde Oliva', hexCode: '#6B8E23', rgbCode: 'rgb(107, 142, 35)', category: 'Neutras', segment: 'industrial' },
  { name: 'Branco Off-White', hexCode: '#FAF9F6', rgbCode: 'rgb(250, 249, 246)', category: 'Neutras', segment: 'healthcare' },
  { name: 'Terracota', hexCode: '#E2725B', rgbCode: 'rgb(226, 114, 91)', category: 'Quentes', segment: 'hospitality' },
  { name: 'Azul Celeste', hexCode: '#87CEEB', rgbCode: 'rgb(135, 206, 235)', category: 'Frias', segment: 'healthcare' },
  { name: 'Verde Seco', hexCode: '#8FBC8F', rgbCode: 'rgb(143, 188, 143)', category: 'Frias', segment: 'healthcare' },
  { name: 'Bordô', hexCode: '#800020', rgbCode: 'rgb(128, 0, 32)', category: 'Quentes', segment: 'hospitality' },
  { name: 'Bege Areia', hexCode: '#C2B280', rgbCode: 'rgb(194, 178, 128)', category: 'Neutras', segment: 'hospitality' },
  { name: 'Azul Petróleo', hexCode: '#006D6F', rgbCode: 'rgb(0, 109, 111)', category: 'Frias', segment: 'corporate' },
  { name: 'Coral', hexCode: '#FF7F50', rgbCode: 'rgb(255, 127, 80)', category: 'Vibrantes', segment: 'hospitality' },
  { name: 'Lavanda', hexCode: '#E6E6FA', rgbCode: 'rgb(230, 230, 250)', category: 'Frias', segment: 'healthcare' },
  { name: 'Mostarda', hexCode: '#FFDB58', rgbCode: 'rgb(255, 219, 88)', category: 'Quentes', segment: 'hospitality' },
  { name: 'Preto Carvão', hexCode: '#36454F', rgbCode: 'rgb(54, 69, 79)', category: 'Neutras', segment: 'corporate' },
  { name: 'Verde Floresta', hexCode: '#228B22', rgbCode: 'rgb(34, 139, 34)', category: 'Frias', segment: 'industrial' },
  { name: 'Rosa Blush', hexCode: '#DE5D83', rgbCode: 'rgb(222, 93, 131)', category: 'Vibrantes', segment: 'healthcare' },
  { name: 'Caramelo', hexCode: '#FFD59A', rgbCode: 'rgb(255, 213, 154)', category: 'Quentes', segment: 'hospitality' },
  { name: 'Azul Royal', hexCode: '#4169E1', rgbCode: 'rgb(65, 105, 225)', category: 'Vibrantes', segment: 'corporate' },
  { name: 'Cinza Prata', hexCode: '#C0C0C0', rgbCode: 'rgb(192, 192, 192)', category: 'Neutras', segment: 'corporate' },
  { name: 'Verde Menta', hexCode: '#98FF98', rgbCode: 'rgb(152, 255, 152)', category: 'Vibrantes', segment: 'healthcare' },
];

const fabricsData = [
  { name: 'Algodão Orgânico', category: 'Sustentáveis', segment: 'corporate', sustainability: 9, durability: 7, comfort: 9, innovation: 6, description: 'Algodão cultivado sem pesticidas' },
  { name: 'Poliéster Reciclado', category: 'Sustentáveis', segment: 'industrial', sustainability: 8, durability: 9, comfort: 6, innovation: 8, description: 'Feito de garrafas PET recicladas' },
  { name: 'Linho Premium', category: 'Naturais', segment: 'hospitality', sustainability: 8, durability: 7, comfort: 8, innovation: 4, description: 'Fibra natural respirável' },
  { name: 'Tecno-Stretch', category: 'Inovadores', segment: 'corporate', sustainability: 5, durability: 9, comfort: 8, innovation: 9, description: 'Elasticidade 4-way com recuperação' },
  { name: 'Microfibra Antibacteriana', category: 'Inovadores', segment: 'healthcare', sustainability: 6, durability: 8, comfort: 7, innovation: 9, description: 'Tratamento antimicrobiano integrado' },
  { name: 'Bambu', category: 'Sustentáveis', segment: 'hospitality', sustainability: 9, durability: 6, comfort: 9, innovation: 7, description: 'Fibra de bambu sustentável' },
  { name: 'Tencel', category: 'Sustentáveis', segment: 'corporate', sustainability: 9, durability: 7, comfort: 9, innovation: 7, description: 'Lyocell de celulose renovável' },
  { name: 'Nylon Ripstop', category: 'Sintéticos', segment: 'industrial', sustainability: 4, durability: 10, comfort: 5, innovation: 6, description: 'Ultra resistente a rasgos' },
  { name: 'Algodão Egípcio', category: 'Naturais', segment: 'hospitality', sustainability: 7, durability: 8, comfort: 10, innovation: 3, description: 'Fibra longa premium' },
  { name: 'Coolmax', category: 'Inovadores', segment: 'healthcare', sustainability: 5, durability: 8, comfort: 9, innovation: 8, description: 'Tecnologia de gerenciamento de umidade' },
  { name: 'Wool Blend', category: 'Naturais', segment: 'corporate', sustainability: 7, durability: 8, comfort: 7, innovation: 5, description: 'Mistura de lã com fibras naturais' },
  { name: 'Cordura', category: 'Sintéticos', segment: 'industrial', sustainability: 4, durability: 10, comfort: 5, innovation: 7, description: 'Extrema resistência à abrasão' },
  { name: 'Modal', category: 'Sustentáveis', segment: 'healthcare', sustainability: 8, durability: 7, comfort: 9, innovation: 6, description: 'Derivado de celulose de faia' },
  { name: 'Graphene-Infused', category: 'Inovadores', segment: 'industrial', sustainability: 6, durability: 9, comfort: 7, innovation: 10, description: 'Condutividade térmica com grafeno' },
  { name: 'Hemp Blend', category: 'Sustentáveis', segment: 'hospitality', sustainability: 10, durability: 8, comfort: 7, innovation: 6, description: 'Cânhamo misturado com algodão' },
];

const insightsData = [
  { title: 'Azul Marinho Lidera Corporativo', description: 'O azul marinho continua dominando o segmento corporativo com crescimento de 15% no último trimestre. Recomenda-se manter estoque elevado.', type: 'opportunity', priority: 9 },
  { title: 'Tecidos Sustentáveis em Alta', description: 'Demanda por tecidos sustentáveis cresceu 32% este ano. Considere expandir linha de produtos eco-friendly.', type: 'opportunity', priority: 8 },
  { title: 'Cores Vibrantes no Healthcare', description: 'Hospitais e clínicas estão adotando cores mais vibrantes em uniformes. Rosa Blush e Verde Menta em destaque.', type: 'innovation', priority: 7 },
  { title: 'Tencel Superando Algodão', description: 'Tencel está ganhando preferência sobre algodão tradicional devido à sustentabilidade. Monitore a tendência.', type: 'alert', priority: 8 },
  { title: 'Terracota Emergente em Hotelaria', description: 'A cor terracota está emergindo como favorita em uniformes de hospitalidade, especialmente em resorts.', type: 'opportunity', priority: 6 },
];

const phases = ['emerging', 'growing', 'peak', 'stable', 'declining'];

function generateDataPoints(months: number, baseValue: number, growthRate: number) {
  const points: { date: Date; value: number }[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - i);
    date.setDate(1);

    const monthlyGrowth = growthRate / 12;
    const variation = (Math.random() - 0.5) * 10;
    const value = baseValue * (1 + (monthlyGrowth * (months - i) / 100)) + variation;

    points.push({
      date,
      value: Math.max(10, Math.round(value)),
    });
  }

  return points;
}

async function main() {
  console.log('🌱 Starting seed...');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  // FASE 4 models
  await prisma.commentReply.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.report.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.executiveMetric.deleteMany();
  // FASE 3 models
  await prisma.translation.deleteMany();
  await prisma.caseStudy.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.alertTrigger.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.syncLog.deleteMany();
  // FASE 2 models
  await prisma.silhouetteDataPoint.deleteMany();
  await prisma.silhouetteTrend.deleteMany();
  await prisma.silhouetteCategory.deleteMany();
  await prisma.listItem.deleteMany();
  await prisma.list.deleteMany();
  await prisma.favorite.deleteMany();
  // FASE 1 models
  await prisma.colorDataPoint.deleteMany();
  await prisma.fabricDataPoint.deleteMany();
  await prisma.colorTrend.deleteMany();
  await prisma.fabricTrend.deleteMany();
  await prisma.insight.deleteMany();
  await prisma.colorCategory.deleteMany();
  await prisma.fabricCategory.deleteMany();
  await prisma.region.deleteMany();

  // Create regions
  console.log('🌍 Creating regions...');
  const createdRegions: Record<string, string> = {};
  for (const region of regions) {
    const created = await prisma.region.create({ data: region });
    createdRegions[region.code] = created.id;
  }

  // Create color categories
  console.log('🎨 Creating color categories...');
  const createdColorCategories: Record<string, string> = {};
  for (const cat of colorCategories) {
    const created = await prisma.colorCategory.create({ data: cat });
    createdColorCategories[cat.name] = created.id;
  }

  // Create fabric categories
  console.log('🧵 Creating fabric categories...');
  const createdFabricCategories: Record<string, string> = {};
  for (const cat of fabricCategories) {
    const created = await prisma.fabricCategory.create({ data: cat });
    createdFabricCategories[cat.name] = created.id;
  }

  // Create colors with data points for each region
  console.log('🌈 Creating colors and data points...');
  const regionCodes = Object.keys(createdRegions);

  for (const color of colorsData) {
    for (const regionCode of regionCodes) {
      const growthRate = Math.random() * 30 - 5; // -5% to +25%
      const magnitude = Math.random() * 100;
      const phase = phases[Math.floor(Math.random() * phases.length)];
      const baseValue = 50 + Math.random() * 50;

      const colorTrend = await prisma.colorTrend.create({
        data: {
          name: color.name,
          hexCode: color.hexCode,
          rgbCode: color.rgbCode,
          growthRate,
          magnitude,
          phase,
          regionId: createdRegions[regionCode],
          categoryId: createdColorCategories[color.category],
          segment: color.segment,
        },
      });

      // Create 12 months of data points
      const dataPoints = generateDataPoints(12, baseValue, growthRate);
      for (const dp of dataPoints) {
        await prisma.colorDataPoint.create({
          data: {
            colorTrendId: colorTrend.id,
            date: dp.date,
            value: dp.value,
          },
        });
      }
    }
  }

  // Create fabrics with data points for each region
  console.log('🧶 Creating fabrics and data points...');
  for (const fabric of fabricsData) {
    for (const regionCode of regionCodes) {
      const growthRate = Math.random() * 35 - 5; // -5% to +30%
      const magnitude = Math.random() * 100;
      const phase = phases[Math.floor(Math.random() * phases.length)];
      const baseValue = 40 + Math.random() * 60;

      const fabricTrend = await prisma.fabricTrend.create({
        data: {
          name: fabric.name,
          growthRate,
          magnitude,
          phase,
          regionId: createdRegions[regionCode],
          categoryId: createdFabricCategories[fabric.category],
          segment: fabric.segment,
          sustainability: fabric.sustainability,
          durability: fabric.durability,
          comfort: fabric.comfort,
          innovation: fabric.innovation,
          description: fabric.description,
        },
      });

      // Create 12 months of data points
      const dataPoints = generateDataPoints(12, baseValue, growthRate);
      for (const dp of dataPoints) {
        await prisma.fabricDataPoint.create({
          data: {
            fabricTrendId: fabricTrend.id,
            date: dp.date,
            value: dp.value,
          },
        });
      }
    }
  }

  // Create silhouette categories
  console.log('👔 Creating silhouette categories...');
  const createdSilhouetteCategories: Record<string, string> = {};
  for (const cat of silhouetteCategories) {
    const created = await prisma.silhouetteCategory.create({ data: cat });
    createdSilhouetteCategories[cat.name] = created.id;
  }

  // Create silhouettes with data points for each region
  console.log('👗 Creating silhouettes and data points...');
  for (const silhouette of silhouettesData) {
    for (const regionCode of regionCodes) {
      const growthRate = Math.random() * 30 - 5; // -5% to +25%
      const magnitude = Math.random() * 100;
      const phase = phases[Math.floor(Math.random() * phases.length)];
      const baseValue = 45 + Math.random() * 55;

      const silhouetteTrend = await prisma.silhouetteTrend.create({
        data: {
          name: silhouette.name,
          type: silhouette.type,
          growthRate,
          magnitude,
          phase,
          regionId: createdRegions[regionCode],
          categoryId: createdSilhouetteCategories[silhouette.category],
          segment: silhouette.segment,
          applicability: silhouette.applicability,
          sectors: silhouette.sectors,
          collarType: silhouette.collarType,
          sleeveLength: silhouette.sleeveLength,
          pocketStyle: silhouette.pocketStyle,
          description: silhouette.description,
        },
      });

      // Create 12 months of data points
      const dataPoints = generateDataPoints(12, baseValue, growthRate);
      for (const dp of dataPoints) {
        await prisma.silhouetteDataPoint.create({
          data: {
            silhouetteTrendId: silhouetteTrend.id,
            date: dp.date,
            value: dp.value,
          },
        });
      }
    }
  }

  // Create insights
  console.log('💡 Creating insights...');
  for (const insight of insightsData) {
    await prisma.insight.create({
      data: {
        title: insight.title,
        description: insight.description,
        type: insight.type,
        priority: insight.priority,
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      },
    });
  }

  // FASE 3: Create translations and case studies
  // Create translations for some colors
  console.log('📝 Creating translations...');
  const someColors = await prisma.colorTrend.findMany({ take: 15 });
  const translationsData = [
    { professionalApplication: 'Ideal para camisas sociais e ternos corporativos', adaptationNotes: null, adequacy: 'direct', sectors: ['corporativo', 'hospitalidade'] },
    { professionalApplication: 'Excelente para uniformes de atendimento e recepção', adaptationNotes: 'Evitar tons muito claros em áreas de alta circulação', adequacy: 'direct', sectors: ['hospitalidade', 'corporativo'] },
    { professionalApplication: 'Aplicável em uniformes industriais de alta visibilidade', adaptationNotes: 'Combinar com elementos reflexivos para maior segurança', adequacy: 'adaptation', sectors: ['industrial'] },
    { professionalApplication: 'Perfeito para área da saúde, transmite higiene', adaptationNotes: null, adequacy: 'direct', sectors: ['saude'] },
    { professionalApplication: 'Ideal para uniformes de hospitalidade premium', adaptationNotes: 'Usar como cor de destaque em detalhes', adequacy: 'adaptation', sectors: ['hospitalidade'] },
    { professionalApplication: 'Transmite calma e confiança em ambientes de saúde', adaptationNotes: null, adequacy: 'direct', sectors: ['saude', 'educacao'] },
    { professionalApplication: 'Cor relaxante para uniformes de spa e wellness', adaptationNotes: 'Combinar com tons neutros para equilíbrio', adequacy: 'direct', sectors: ['hospitalidade', 'saude'] },
    { professionalApplication: 'Sofisticação para uniformes de restaurantes fine dining', adaptationNotes: 'Reservar para posições de liderança', adequacy: 'direct', sectors: ['hospitalidade'] },
    { professionalApplication: 'Versatilidade para múltiplos contextos profissionais', adaptationNotes: null, adequacy: 'direct', sectors: ['corporativo', 'hospitalidade', 'varejo'] },
    { professionalApplication: 'Elegância moderna para ambientes corporativos contemporâneos', adaptationNotes: 'Funciona bem como cor principal ou secundária', adequacy: 'direct', sectors: ['corporativo'] },
  ];

  for (let i = 0; i < Math.min(someColors.length, translationsData.length); i++) {
    await prisma.translation.create({
      data: {
        itemType: 'color',
        itemId: someColors[i].id,
        ...translationsData[i],
      },
    });
  }

  // Create translations for some fabrics
  const someFabrics = await prisma.fabricTrend.findMany({ take: 10 });
  const fabricTranslations = [
    { professionalApplication: 'Material sustentável ideal para uniformes corporativos eco-friendly', adaptationNotes: 'Requer cuidados especiais na lavagem', adequacy: 'direct', sectors: ['corporativo', 'educacao'] },
    { professionalApplication: 'Alta durabilidade para uniformes industriais', adaptationNotes: 'Considerar acabamento antimicrobiano', adequacy: 'direct', sectors: ['industrial', 'saude'] },
    { professionalApplication: 'Elegância natural para uniformes de hospitalidade', adaptationNotes: 'Pode amassar facilmente, preferir blends', adequacy: 'adaptation', sectors: ['hospitalidade'] },
    { professionalApplication: 'Conforto e mobilidade para uniformes corporativos modernos', adaptationNotes: null, adequacy: 'direct', sectors: ['corporativo'] },
    { professionalApplication: 'Essencial para uniformes da área da saúde', adaptationNotes: null, adequacy: 'direct', sectors: ['saude'] },
  ];

  for (let i = 0; i < Math.min(someFabrics.length, fabricTranslations.length); i++) {
    await prisma.translation.create({
      data: {
        itemType: 'fabric',
        itemId: someFabrics[i].id,
        ...fabricTranslations[i],
      },
    });
  }

  // Create translations for some silhouettes
  const someSilhouettes = await prisma.silhouetteTrend.findMany({ take: 10 });
  const silhouetteTranslations = [
    { professionalApplication: 'Corte clássico que transmite profissionalismo', adaptationNotes: null, adequacy: 'direct', sectors: ['corporativo', 'hospitalidade'] },
    { professionalApplication: 'Modelagem confortável para longas jornadas de trabalho', adaptationNotes: 'Ideal para profissionais de saúde', adequacy: 'direct', sectors: ['saude', 'educacao'] },
    { professionalApplication: 'Visual moderno que pode ser adaptado para contexto profissional', adaptationNotes: 'Reduzir amplitude para ambientes formais', adequacy: 'adaptation', sectors: ['hospitalidade'] },
    { professionalApplication: 'Elegância estruturada para posições de liderança', adaptationNotes: null, adequacy: 'direct', sectors: ['corporativo'] },
    { professionalApplication: 'Funcionalidade com múltiplos bolsos para operações', adaptationNotes: 'Garantir facilidade de movimento', adequacy: 'direct', sectors: ['industrial', 'saude'] },
  ];

  for (let i = 0; i < Math.min(someSilhouettes.length, silhouetteTranslations.length); i++) {
    await prisma.translation.create({
      data: {
        itemType: 'silhouette',
        itemId: someSilhouettes[i].id,
        ...silhouetteTranslations[i],
      },
    });
  }

  // Create case studies
  console.log('📚 Creating case studies...');
  const caseStudiesData = [
    { title: 'Hospital São Lucas - Nova Linha de Scrubs', context: 'Hospital de grande porte buscando modernizar uniformes da equipe médica', insightUsed: 'Tendência de cores mais vibrantes e tecidos antimicrobianos na saúde', result: 'Aumento de 25% na satisfação da equipe e redução de 15% em infecções hospitalares', sector: 'saude', featured: true },
    { title: 'Rede Hoteleira Premium - Rebranding Visual', context: 'Cadeia de hotéis 5 estrelas atualizando uniformes para novo posicionamento de marca', insightUsed: 'Adoção de tons terrosos e tecidos sustentáveis no segmento luxury', result: 'Reconhecimento em premiação de design e aumento de 20% na percepção de qualidade pelos hóspedes', sector: 'hospitalidade', featured: true },
    { title: 'Construtora ABC - EPIs Modernizados', context: 'Empresa de construção civil renovando uniformes de segurança', insightUsed: 'Tecidos técnicos com grafeno para regulação térmica e maior durabilidade', result: 'Redução de 30% em acidentes de trabalho e economia de 40% em reposição de uniformes', sector: 'industrial', featured: false },
    { title: 'Banco Nacional - Dress Code Flexível', context: 'Instituição financeira implementando política de vestimenta mais casual', insightUsed: 'Tendência de silhuetas relaxadas e tecidos stretch no corporativo', result: 'Melhoria de 35% no clima organizacional e atração de talentos jovens', sector: 'corporativo', featured: true },
    { title: 'Escola Internacional - Uniformes Sustentáveis', context: 'Instituição de ensino privada adotando uniformes eco-friendly', insightUsed: 'Crescimento de tecidos sustentáveis como algodão orgânico e poliéster reciclado', result: 'Projeto reconhecido por certificação ambiental e apoio de 92% dos pais', sector: 'educacao', featured: false },
    { title: 'Varejo Fashion - Equipe de Vendas', context: 'Loja de departamentos renovando look da equipe de atendimento', insightUsed: 'Paletas de cores neutras com toques vibrantes e silhuetas modernas', result: 'Aumento de 18% nas vendas atribuído à melhor imagem da equipe', sector: 'varejo', featured: false },
  ];

  for (const caseStudy of caseStudiesData) {
    await prisma.caseStudy.create({ data: caseStudy });
  }

  // Create initial sync log
  console.log('🔄 Creating initial sync log...');
  await prisma.syncLog.create({
    data: {
      status: 'success',
      completedAt: new Date(),
      recordsAdded: colorsData.length * regionCodes.length + fabricsData.length * regionCodes.length + silhouettesData.length * regionCodes.length,
      recordsUpdated: 0,
    },
  });

  // Create welcome notification
  await prisma.notification.create({
    data: {
      type: 'system',
      title: 'Bem-vindo ao Uniform Insights!',
      message: 'Seu sistema de análise de tendências está configurado e pronto para uso. Explore os dashboards para descobrir insights valiosos.',
      linkTo: '/',
    },
  });

  // FASE 4: Create sample comments and audit logs
  console.log('💬 Creating sample comments...');
  const sampleColorForComment = await prisma.colorTrend.findFirst();
  const sampleFabricForComment = await prisma.fabricTrend.findFirst();

  if (sampleColorForComment) {
    const comment1 = await prisma.comment.create({
      data: {
        itemType: 'color',
        itemId: sampleColorForComment.id,
        author: 'Maria Silva',
        content: 'Excelente tendência para a próxima coleção de verão. Já estamos planejando incorporar esta cor nos uniformes da área de recepção.',
        pinned: true,
      },
    });

    await prisma.commentReply.create({
      data: {
        commentId: comment1.id,
        author: 'João Santos',
        content: 'Concordo! Testamos em um piloto e os funcionários adoraram.',
      },
    });

    await prisma.comment.create({
      data: {
        itemType: 'color',
        itemId: sampleColorForComment.id,
        author: 'Ana Costa',
        content: 'Precisamos avaliar a durabilidade desta cor após lavagens industriais.',
      },
    });
  }

  if (sampleFabricForComment) {
    await prisma.comment.create({
      data: {
        itemType: 'fabric',
        itemId: sampleFabricForComment.id,
        author: 'Carlos Oliveira',
        content: 'Tecido com ótimo custo-benefício. Recomendo para uniformes de grande escala.',
        pinned: false,
      },
    });
  }

  // Create sample audit logs
  console.log('📋 Creating audit logs...');
  await prisma.auditLog.create({
    data: {
      action: 'create',
      entity: 'favorite',
      details: { itemType: 'color', action: 'adicionado aos favoritos' },
      author: 'Sistema',
    },
  });

  await prisma.auditLog.create({
    data: {
      action: 'export',
      entity: 'report',
      details: { format: 'csv', rows: 150 },
      author: 'Usuário',
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log(`   - ${regions.length} regions`);
  console.log(`   - ${colorCategories.length} color categories`);
  console.log(`   - ${fabricCategories.length} fabric categories`);
  console.log(`   - ${silhouetteCategories.length} silhouette categories`);
  console.log(`   - ${colorsData.length * regionCodes.length} color trends`);
  console.log(`   - ${fabricsData.length * regionCodes.length} fabric trends`);
  console.log(`   - ${silhouettesData.length * regionCodes.length} silhouette trends`);
  console.log(`   - ${insightsData.length} insights`);
  console.log(`   - ${translationsData.length + fabricTranslations.length + silhouetteTranslations.length} translations`);
  console.log(`   - ${caseStudiesData.length} case studies`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
