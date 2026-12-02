import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

interface TrendBase {
  id: string;
  name: string;
  growthRate: number;
  phase: string;
  segment: string;
  region: { name: string; code: string };
  category: { name: string };
}

interface ColorTrendWithRelations extends TrendBase {
  hexCode: string;
  rgbCode: string;
}

interface FabricTrendWithRelations extends TrendBase {
  sustainability?: number;
}

interface SilhouetteTrendWithRelations extends TrendBase {
  type: string;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || getCurrentPeriod();

    // Get all trends data
    const [colors, fabrics, silhouettes] = await Promise.all([
      prisma.colorTrend.findMany({
        include: { region: true, category: true, dataPoints: { orderBy: { date: 'desc' }, take: 2 } },
      }),
      prisma.fabricTrend.findMany({
        include: { region: true, category: true, dataPoints: { orderBy: { date: 'desc' }, take: 2 } },
      }),
      prisma.silhouetteTrend.findMany({
        include: { region: true, category: true, dataPoints: { orderBy: { date: 'desc' }, take: 2 } },
      }),
    ]);

    // Calculate statistics
    const allTrends = [
      ...colors.map((c: ColorTrendWithRelations) => ({ ...c, type: 'color' as const })),
      ...fabrics.map((f: FabricTrendWithRelations) => ({ ...f, type: 'fabric' as const })),
      ...silhouettes.map((s: SilhouetteTrendWithRelations) => ({ ...s, type: 'silhouette' as const })),
    ];

    const totalTrends = allTrends.length;
    const risingTrends = allTrends.filter((t) => t.phase === 'Emerging' || t.phase === 'Rising').length;
    const decliningTrends = allTrends.filter((t) => t.phase === 'Declining').length;
    const stableTrends = allTrends.filter((t) => t.phase === 'Stable' || t.phase === 'Peak').length;
    const avgGrowth = allTrends.reduce((sum, t) => sum + t.growthRate, 0) / totalTrends || 0;

    // Top performers by type
    const sortedColors = [...colors].sort((a, b) => b.growthRate - a.growthRate);
    const sortedFabrics = [...fabrics].sort((a, b) => b.growthRate - a.growthRate);
    const sortedSilhouettes = [...silhouettes].sort((a, b) => b.growthRate - a.growthRate);
    
    const topColor = sortedColors[0];
    const topFabric = sortedFabrics[0];
    const topSilhouette = sortedSilhouettes[0];

    // Regional analysis
    const regionStats = await getRegionalStats(colors, fabrics, silhouettes);

    // Segment analysis
    const segmentStats = getSegmentStats(allTrends);

    // Phase distribution
    const phaseDistribution = {
      Emerging: allTrends.filter((t) => t.phase === 'Emerging').length,
      Rising: allTrends.filter((t) => t.phase === 'Rising').length,
      Peak: allTrends.filter((t) => t.phase === 'Peak').length,
      Stable: allTrends.filter((t) => t.phase === 'Stable').length,
      Declining: allTrends.filter((t) => t.phase === 'Declining').length,
    };

    // Generate narrative
    const narrative = generateNarrative({
      totalTrends,
      risingTrends,
      decliningTrends,
      avgGrowth,
      topColor,
      topFabric,
      topSilhouette,
    });

    // Generate strategic recommendations
    const recommendations = generateStrategicRecommendations({
      colors,
      fabrics,
      silhouettes,
      regionStats,
      segmentStats,
    });

    // Recent activity
    const recentAlerts = await prisma.alertTrigger.findMany({
      take: 5,
      orderBy: { triggeredAt: 'desc' },
      include: { alert: true },
    });

    const recentReports = await prisma.report.findMany({
      take: 5,
      where: { status: 'completed' },
      orderBy: { createdAt: 'desc' },
    });

    // Historical comparison (mock data - would use real historical data)
    const historicalComparison = {
      currentPeriod: period,
      previousPeriod: getPreviousPeriod(period),
      trendChange: ((risingTrends / totalTrends) * 100).toFixed(1),
      growthChange: (avgGrowth - (avgGrowth * 0.9)).toFixed(1), // Simulated
    };

    return NextResponse.json({
      summary: {
        period,
        totalTrends,
        risingTrends,
        decliningTrends,
        stableTrends,
        avgGrowth: parseFloat(avgGrowth.toFixed(2)),
      },
      topPerformers: {
        color: topColor ? { name: topColor.name, hexCode: topColor.hexCode, growthRate: topColor.growthRate, phase: topColor.phase } : null,
        fabric: topFabric ? { name: topFabric.name, growthRate: topFabric.growthRate, phase: topFabric.phase } : null,
        silhouette: topSilhouette ? { name: topSilhouette.name, growthRate: topSilhouette.growthRate, phase: topSilhouette.phase } : null,
      },
      phaseDistribution,
      regionStats,
      segmentStats,
      narrative,
      recommendations,
      recentActivity: {
        alerts: recentAlerts.map((a: { id: string; alert: { name: string }; message: string; triggeredAt: Date }) => ({
          id: a.id,
          alertName: a.alert.name,
          message: a.message,
          triggeredAt: a.triggeredAt,
        })),
        reports: recentReports.map((r: { id: string; name: string; type: string; createdAt: Date }) => ({
          id: r.id,
          name: r.name,
          type: r.type,
          createdAt: r.createdAt,
        })),
      },
      historicalComparison,
    });
  } catch (error) {
    console.error('Error fetching executive data:', error);
    return NextResponse.json({ error: 'Erro ao buscar dados executivos' }, { status: 500 });
  }
}

function getCurrentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getPreviousPeriod(period: string): string {
  const [year, month] = period.split('-').map(Number);
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  return `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
}

async function getRegionalStats(
  colors: Array<{ region: { name: string }; growthRate: number }>,
  fabrics: Array<{ region: { name: string }; growthRate: number }>,
  silhouettes: Array<{ region: { name: string }; growthRate: number }>
) {
  const regions = await prisma.region.findMany();
  return regions.map((region: { id: string; name: string; code: string }) => {
    const regionColors = colors.filter((c) => c.region.name === region.name);
    const regionFabrics = fabrics.filter((f) => f.region.name === region.name);
    const regionSilhouettes = silhouettes.filter((s) => s.region.name === region.name);
    const allRegionTrends = [...regionColors, ...regionFabrics, ...regionSilhouettes];

    return {
      name: region.name,
      code: region.code,
      totalTrends: allRegionTrends.length,
      avgGrowth: allRegionTrends.reduce((sum, t) => sum + t.growthRate, 0) / allRegionTrends.length || 0,
    };
  });
}

function getSegmentStats(
  trends: Array<{ segment: string; growthRate: number; phase: string }>
) {
  const segments = [...new Set(trends.map((t) => t.segment))];
  return segments.map((segment: string) => {
    const segmentTrends = trends.filter((t) => t.segment === segment);
    return {
      name: segment,
      totalTrends: segmentTrends.length,
      avgGrowth: segmentTrends.reduce((sum, t) => sum + t.growthRate, 0) / segmentTrends.length || 0,
      risingCount: segmentTrends.filter((t) => t.phase === 'Emerging' || t.phase === 'Rising').length,
    };
  });
}

interface NarrativeData {
  totalTrends: number;
  risingTrends: number;
  decliningTrends: number;
  avgGrowth: number;
  topColor: { name: string; growthRate: number } | null;
  topFabric: { name: string; growthRate: number } | null;
  topSilhouette: { name: string; growthRate: number } | null;
}

function generateNarrative(data: NarrativeData): string {
  const { totalTrends, risingTrends, decliningTrends, avgGrowth, topColor, topFabric, topSilhouette } = data;
  const risingPercent = ((risingTrends / totalTrends) * 100).toFixed(0);
  const decliningPercent = ((decliningTrends / totalTrends) * 100).toFixed(0);

  let narrative = `Atualmente monitoramos ${totalTrends} tendências ativas no mercado de uniformes profissionais. `;

  if (parseFloat(risingPercent) > 30) {
    narrative += `O mercado demonstra dinamismo positivo, com ${risingPercent}% das tendências em ascensão. `;
  } else if (parseFloat(decliningPercent) > 30) {
    narrative += `O mercado apresenta sinais de estabilização, com ${decliningPercent}% das tendências em declínio. `;
  } else {
    narrative += `O mercado encontra-se em equilíbrio com distribuição uniforme entre fases. `;
  }

  narrative += `A taxa média de crescimento é de ${avgGrowth.toFixed(1)}%. `;

  if (topColor) {
    narrative += `Em cores, destaca-se ${topColor.name} com crescimento de ${topColor.growthRate.toFixed(1)}%. `;
  }

  if (topFabric) {
    narrative += `O tecido ${topFabric.name} lidera com +${topFabric.growthRate.toFixed(1)}%. `;
  }

  if (topSilhouette) {
    narrative += `A silhueta ${topSilhouette.name} apresenta o maior crescimento (+${topSilhouette.growthRate.toFixed(1)}%).`;
  }

  return narrative;
}

interface RecommendationData {
  colors: Array<{ name: string; phase: string; growthRate: number }>;
  fabrics: Array<{ name: string; phase: string; growthRate: number; sustainability?: number }>;
  silhouettes: Array<{ name: string; phase: string; growthRate: number }>;
  regionStats: Array<{ name: string; avgGrowth: number }>;
  segmentStats: Array<{ name: string; avgGrowth: number; risingCount: number }>;
}

function generateStrategicRecommendations(data: RecommendationData): Array<{ title: string; description: string; priority: string; category: string }> {
  const recommendations: Array<{ title: string; description: string; priority: string; category: string }> = [];
  const { colors, fabrics, silhouettes, regionStats, segmentStats } = data;

  // Emerging colors opportunity
  const emergingColors = colors.filter((c) => c.phase === 'Emerging' && c.growthRate > 15);
  if (emergingColors.length > 0) {
    recommendations.push({
      title: 'Oportunidade em Cores Emergentes',
      description: `${emergingColors.length} cores emergentes com alto potencial: ${emergingColors.slice(0, 3).map((c) => c.name).join(', ')}. Considere incorporar na próxima coleção.`,
      priority: 'high',
      category: 'color',
    });
  }

  // Sustainable fabrics trend
  const sustainableFabrics = fabrics.filter((f) => f.sustainability && f.sustainability > 70 && f.growthRate > 10);
  if (sustainableFabrics.length > 2) {
    recommendations.push({
      title: 'Tendência de Sustentabilidade',
      description: `Tecidos sustentáveis estão em alta demanda. ${sustainableFabrics.map((f) => f.name).join(', ')} apresentam crescimento acima de 10%.`,
      priority: 'high',
      category: 'fabric',
    });
  }

  // Declining trends alert
  const decliningTrends = [...colors, ...fabrics, ...silhouettes].filter((t) => t.phase === 'Declining' && t.growthRate < -10);
  if (decliningTrends.length > 5) {
    recommendations.push({
      title: 'Alerta: Tendências em Declínio',
      description: `${decliningTrends.length} tendências apresentam queda superior a 10%. Revise portfólio para evitar estoque obsoleto.`,
      priority: 'medium',
      category: 'strategy',
    });
  }

  // Regional opportunity
  const sortedRegions = [...regionStats].sort((a, b) => b.avgGrowth - a.avgGrowth);
  const topRegion = sortedRegions[0];
  if (topRegion && topRegion.avgGrowth > 12) {
    recommendations.push({
      title: `Foco Regional: ${topRegion.name}`,
      description: `${topRegion.name} apresenta crescimento médio de ${topRegion.avgGrowth.toFixed(1)}% - considere priorizar este mercado.`,
      priority: 'medium',
      category: 'geography',
    });
  }

  // Segment opportunity
  const sortedSegments = [...segmentStats].sort((a, b) => b.risingCount - a.risingCount);
  const topSegment = sortedSegments[0];
  if (topSegment && topSegment.risingCount > 5) {
    recommendations.push({
      title: `Segmento em Destaque: ${topSegment.name}`,
      description: `O segmento ${topSegment.name} possui ${topSegment.risingCount} tendências em ascensão - oportunidade de expansão.`,
      priority: 'medium',
      category: 'segment',
    });
  }

  // Silhouette innovation
  const innovativeSilhouettes = silhouettes.filter((s) => s.phase === 'Emerging');
  if (innovativeSilhouettes.length > 3) {
    recommendations.push({
      title: 'Inovação em Silhuetas',
      description: `${innovativeSilhouettes.length} novas silhuetas emergindo no mercado. Avalie adaptações para uniformes corporativos.`,
      priority: 'low',
      category: 'silhouette',
    });
  }

  return recommendations;
}
