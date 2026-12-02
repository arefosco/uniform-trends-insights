export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const period = parseInt(searchParams?.get?.('period') ?? '90', 10);
    const regionCode = searchParams?.get?.('region') ?? 'all';
    const segment = searchParams?.get?.('segment') ?? 'all';

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);

    // Build where clause for colors
    const colorWhere: Record<string, unknown> = {};
    if (regionCode !== 'all') {
      const region = await prisma.region.findFirst({ where: { code: regionCode } });
      if (region) colorWhere.regionId = region.id;
    }
    if (segment !== 'all') {
      colorWhere.segment = segment;
    }

    // Get top colors
    const topColors = await prisma.colorTrend.findMany({
      where: colorWhere,
      orderBy: { growthRate: 'desc' },
      take: 5,
      include: {
        category: true,
        region: true,
      },
    });

    // Build where clause for fabrics
    const fabricWhere: Record<string, unknown> = {};
    if (regionCode !== 'all') {
      const region = await prisma.region.findFirst({ where: { code: regionCode } });
      if (region) fabricWhere.regionId = region.id;
    }
    if (segment !== 'all') {
      fabricWhere.segment = segment;
    }

    // Get top fabrics
    const topFabrics = await prisma.fabricTrend.findMany({
      where: fabricWhere,
      orderBy: { growthRate: 'desc' },
      take: 5,
      include: {
        category: true,
        region: true,
      },
    });

    // Get insights
    const insights = await prisma.insight.findMany({
      orderBy: { priority: 'desc' },
      take: 5,
    });

    // Get color trend data for chart
    const colorDataPoints = await prisma.colorDataPoint.findMany({
      where: {
        date: { gte: startDate },
        colorTrend: colorWhere.regionId ? { regionId: colorWhere.regionId as string } : undefined,
      },
      orderBy: { date: 'asc' },
    });

    // Aggregate color data by date
    const colorTrendMap = new Map<string, number>();
    for (const point of colorDataPoints ?? []) {
      const dateKey = new Date(point?.date ?? '').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
      colorTrendMap.set(dateKey, (colorTrendMap?.get?.(dateKey) ?? 0) + (point?.value ?? 0));
    }
    const colorTrends = Array.from(colorTrendMap?.entries?.() ?? [])?.map?.(([date, value]) => ({
      date,
      value: Math.round(value / 10),
    }));

    // Get fabric trend data for chart
    const fabricDataPoints = await prisma.fabricDataPoint.findMany({
      where: {
        date: { gte: startDate },
        fabricTrend: fabricWhere.regionId ? { regionId: fabricWhere.regionId as string } : undefined,
      },
      orderBy: { date: 'asc' },
    });

    // Aggregate fabric data by date
    const fabricTrendMap = new Map<string, number>();
    for (const point of fabricDataPoints ?? []) {
      const dateKey = new Date(point?.date ?? '').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
      fabricTrendMap.set(dateKey, (fabricTrendMap?.get?.(dateKey) ?? 0) + (point?.value ?? 0));
    }
    const fabricTrends = Array.from(fabricTrendMap?.entries?.() ?? [])?.map?.(([date, value]) => ({
      date,
      value: Math.round(value / 10),
    }));

    return NextResponse.json({
      topColors: topColors ?? [],
      topFabrics: topFabrics ?? [],
      insights: insights ?? [],
      colorTrends: colorTrends ?? [],
      fabricTrends: fabricTrends ?? [],
    });
  } catch (error) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar dados do dashboard' },
      { status: 500 }
    );
  }
}
