export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const period = parseInt(searchParams?.get?.('period') ?? '90', 10);
    const regionCode = searchParams?.get?.('region') ?? 'all';
    const segment = searchParams?.get?.('segment') ?? 'all';
    const categoryFilter = searchParams?.get?.('category') ?? 'all';

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (regionCode !== 'all') {
      const region = await prisma.region.findFirst({ where: { code: regionCode } });
      if (region) where.regionId = region.id;
    }
    if (segment !== 'all') {
      where.segment = segment;
    }
    if (categoryFilter !== 'all') {
      const category = await prisma.colorCategory.findFirst({ where: { name: categoryFilter } });
      if (category) where.categoryId = category.id;
    }

    // Get all colors with filters
    const colors = await prisma.colorTrend.findMany({
      where,
      orderBy: { growthRate: 'desc' },
      include: {
        category: true,
        region: true,
        dataPoints: {
          where: { date: { gte: startDate } },
          orderBy: { date: 'asc' },
        },
      },
    });

    // Get categories for filters
    const categories = await prisma.colorCategory.findMany();

    // Get regions for comparison chart
    const regions = await prisma.region.findMany();

    // Build regional comparison data
    const regionalData = await Promise.all(
      (regions ?? [])?.map?.(async (region) => {
        const regionColors = await prisma.colorTrend.findMany({
          where: { regionId: region?.id },
          orderBy: { growthRate: 'desc' },
          take: 5,
        });
        return {
          region: region?.name ?? '',
          code: region?.code ?? '',
          avgGrowth: regionColors?.length > 0
            ? regionColors?.reduce?.((sum, c) => sum + (c?.growthRate ?? 0), 0) / regionColors?.length
            : 0,
          topColor: regionColors?.[0]?.name ?? 'N/A',
        };
      })
    );

    // Build timeline data for top 10 colors
    const top10Colors = colors?.slice?.(0, 10) ?? [];
    const timelineMap = new Map<string, Record<string, number>>();

    for (const color of top10Colors) {
      for (const point of color?.dataPoints ?? []) {
        const dateKey = new Date(point?.date ?? '').toLocaleDateString('pt-BR', { month: 'short' });
        if (!timelineMap?.has?.(dateKey)) {
          timelineMap.set(dateKey, {});
        }
        const entry = timelineMap?.get?.(dateKey) ?? {};
        entry[color?.name ?? ''] = point?.value ?? 0;
        timelineMap.set(dateKey, entry);
      }
    }

    const timeline = Array.from(timelineMap?.entries?.() ?? [])?.map?.(([date, values]) => ({
      date,
      ...values,
    }));

    return NextResponse.json({
      colors: colors ?? [],
      categories: categories ?? [],
      regions: regions ?? [],
      regionalData: regionalData ?? [],
      timeline: timeline ?? [],
    });
  } catch (error) {
    console.error('Colors API Error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar dados de cores' },
      { status: 500 }
    );
  }
}
