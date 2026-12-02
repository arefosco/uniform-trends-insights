export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request?.url ?? '');
    const type = searchParams?.get?.('type') ?? 'colors';
    const regionCode = searchParams?.get?.('region') ?? 'all';
    const segment = searchParams?.get?.('segment') ?? 'all';

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (regionCode !== 'all') {
      const region = await prisma.region.findFirst({ where: { code: regionCode } });
      if (region) where.regionId = region.id;
    }
    if (segment !== 'all') {
      where.segment = segment;
    }

    let csvContent = '';
    let filename = '';

    if (type === 'colors') {
      const colors = await prisma.colorTrend.findMany({
        where,
        include: { category: true, region: true },
        orderBy: { growthRate: 'desc' },
      });

      csvContent = 'Nome,Código Hex,RGB,Crescimento %,Magnitude,Fase,Categoria,Região,Segmento\n';
      for (const color of colors ?? []) {
        csvContent += `"${color?.name ?? ''}","${color?.hexCode ?? ''}","${color?.rgbCode ?? ''}",${color?.growthRate ?? 0},${color?.magnitude ?? 0},"${color?.phase ?? ''}","${color?.category?.name ?? ''}","${color?.region?.name ?? ''}","${color?.segment ?? ''}"\n`;
      }
      filename = 'tendencias_cores.csv';
    } else {
      const fabrics = await prisma.fabricTrend.findMany({
        where,
        include: { category: true, region: true },
        orderBy: { growthRate: 'desc' },
      });

      csvContent = 'Nome,Crescimento %,Magnitude,Fase,Categoria,Região,Segmento,Sustentabilidade,Durabilidade,Conforto,Inovação\n';
      for (const fabric of fabrics ?? []) {
        csvContent += `"${fabric?.name ?? ''}",${fabric?.growthRate ?? 0},${fabric?.magnitude ?? 0},"${fabric?.phase ?? ''}","${fabric?.category?.name ?? ''}","${fabric?.region?.name ?? ''}","${fabric?.segment ?? ''}",${fabric?.sustainability ?? 0},${fabric?.durability ?? 0},${fabric?.comfort ?? 0},${fabric?.innovation ?? 0}\n`;
      }
      filename = 'tendencias_tecidos.csv';
    }

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Export API Error:', error);
    return NextResponse.json(
      { error: 'Erro ao exportar dados' },
      { status: 500 }
    );
  }
}
