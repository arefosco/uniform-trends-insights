import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const region = searchParams.get('region');
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const applicability = searchParams.get('applicability');
    const sector = searchParams.get('sector');

    const where: Record<string, unknown> = {};
    if (region && region !== 'all') {
      const regionRecord = await prisma.region.findFirst({ where: { code: region } });
      if (regionRecord) where.regionId = regionRecord.id;
    }
    if (category && category !== 'all') {
      const categoryRecord = await prisma.silhouetteCategory.findFirst({ where: { name: category } });
      if (categoryRecord) where.categoryId = categoryRecord.id;
    }
    if (type && type !== 'all') where.type = type;
    if (applicability && applicability !== 'all') where.applicability = applicability;
    if (sector && sector !== 'all') where.sectors = { has: sector };

    const silhouettes = await prisma.silhouetteTrend.findMany({
      where,
      include: {
        category: true,
        region: true,
        dataPoints: {
          orderBy: { date: 'asc' },
          take: 12
        }
      },
      orderBy: { growthRate: 'desc' }
    });

    const categories = await prisma.silhouetteCategory.findMany();

    const types = ['camisa', 'calça', 'blazer', 'vestido', 'jaqueta'];
    const applicabilities = [
      { value: 'direct', label: 'Diretamente Aplicável' },
      { value: 'adaptation', label: 'Com Adaptação' },
      { value: 'not_applicable', label: 'Não Aplicável' }
    ];
    const sectors = ['saude', 'hospitalidade', 'corporativo', 'industrial', 'educacao'];

    return NextResponse.json({
      silhouettes: silhouettes.map(s => ({
        id: s.id,
        name: s.name,
        type: s.type,
        growthRate: s.growthRate,
        magnitude: s.magnitude,
        phase: s.phase,
        category: s.category.name,
        region: s.region.name,
        regionCode: s.region.code,
        applicability: s.applicability,
        sectors: s.sectors,
        collarType: s.collarType,
        sleeveLength: s.sleeveLength,
        pocketStyle: s.pocketStyle,
        description: s.description,
        historicalData: s.dataPoints.map(dp => ({
          date: dp.date.toISOString().split('T')[0],
          value: dp.value
        }))
      })),
      categories: categories.map(c => c.name),
      types,
      applicabilities,
      sectors
    });
  } catch (error) {
    console.error('Error fetching silhouettes:', error);
    return NextResponse.json({ error: 'Failed to fetch silhouettes' }, { status: 500 });
  }
}
