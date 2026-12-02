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
    const characteristic = searchParams?.get?.('characteristic') ?? 'all';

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
      const category = await prisma.fabricCategory.findFirst({ where: { name: categoryFilter } });
      if (category) where.categoryId = category.id;
    }
    if (characteristic !== 'all') {
      where[characteristic] = { gte: 7 };
    }

    // Get all fabrics with filters
    const fabrics = await prisma.fabricTrend.findMany({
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

    // Get categories for filters and pie chart
    const categories = await prisma.fabricCategory.findMany();

    // Build category distribution
    const categoryDistribution = await Promise.all(
      (categories ?? [])?.map?.(async (cat) => {
        const count = await prisma.fabricTrend.count({
          where: { categoryId: cat?.id },
        });
        return {
          name: cat?.name ?? '',
          value: count,
        };
      })
    );

    // Build timeline data for top fabrics
    const topFabrics = fabrics?.slice?.(0, 5) ?? [];
    const timelineMap = new Map<string, Record<string, number>>();

    for (const fabric of topFabrics) {
      for (const point of fabric?.dataPoints ?? []) {
        const dateKey = new Date(point?.date ?? '').toLocaleDateString('pt-BR', { month: 'short' });
        if (!timelineMap?.has?.(dateKey)) {
          timelineMap.set(dateKey, {});
        }
        const entry = timelineMap?.get?.(dateKey) ?? {};
        entry[fabric?.name ?? ''] = point?.value ?? 0;
        timelineMap.set(dateKey, entry);
      }
    }

    const timeline = Array.from(timelineMap?.entries?.() ?? [])?.map?.(([date, values]) => ({
      date,
      ...values,
    }));

    // Get sustainable fabrics
    const sustainableFabrics = fabrics?.filter?.((f) => (f?.sustainability ?? 0) >= 7) ?? [];

    // Get innovative fabrics
    const innovativeFabrics = fabrics?.filter?.((f) => (f?.innovation ?? 0) >= 7) ?? [];

    return NextResponse.json({
      fabrics: fabrics ?? [],
      categories: categories ?? [],
      categoryDistribution: categoryDistribution ?? [],
      timeline: timeline ?? [],
      sustainableFabrics: sustainableFabrics ?? [],
      innovativeFabrics: innovativeFabrics ?? [],
    });
  } catch (error) {
    console.error('Fabrics API Error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar dados de tecidos' },
      { status: 500 }
    );
  }
}
