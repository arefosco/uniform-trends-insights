import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'all';
    const period = searchParams.get('period') || '90';
    
    const regions = await prisma.region.findMany({
      orderBy: { name: 'asc' }
    });

    const regionData = await Promise.all(
      regions.map(async (region) => {
        const colors = await prisma.colorTrend.findMany({
          where: { regionId: region.id },
          orderBy: { growthRate: 'desc' },
          take: 5,
          include: { category: true }
        });

        const fabrics = await prisma.fabricTrend.findMany({
          where: { regionId: region.id },
          orderBy: { growthRate: 'desc' },
          take: 5,
          include: { category: true }
        });

        const silhouettes = await prisma.silhouetteTrend.findMany({
          where: { regionId: region.id },
          orderBy: { growthRate: 'desc' },
          take: 5,
          include: { category: true }
        });

        const avgColorGrowth = colors.length ? colors.reduce((acc, c) => acc + c.growthRate, 0) / colors.length : 0;
        const avgFabricGrowth = fabrics.length ? fabrics.reduce((acc, f) => acc + f.growthRate, 0) / fabrics.length : 0;
        const avgSilhouetteGrowth = silhouettes.length ? silhouettes.reduce((acc, s) => acc + s.growthRate, 0) / silhouettes.length : 0;

        return {
          ...region,
          topColors: colors.map(c => ({
            id: c.id,
            name: c.name,
            hexCode: c.hexCode,
            growthRate: c.growthRate,
            category: c.category.name
          })),
          topFabrics: fabrics.map(f => ({
            id: f.id,
            name: f.name,
            growthRate: f.growthRate,
            category: f.category.name
          })),
          topSilhouettes: silhouettes.map(s => ({
            id: s.id,
            name: s.name,
            type: s.type,
            growthRate: s.growthRate,
            category: s.category.name
          })),
          trendIndex: Math.round((avgColorGrowth + avgFabricGrowth + avgSilhouetteGrowth) / 3),
          colorCount: colors.length,
          fabricCount: fabrics.length,
          silhouetteCount: silhouettes.length
        };
      })
    );

    return NextResponse.json({ regions: regionData });
  } catch (error) {
    console.error('Error fetching geography data:', error);
    return NextResponse.json({ error: 'Failed to fetch geography data' }, { status: 500 });
  }
}
