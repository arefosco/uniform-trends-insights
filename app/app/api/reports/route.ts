import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const reports = await prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const stats = {
      total: await prisma.report.count(),
      completed: await prisma.report.count({ where: { status: 'completed' } }),
      processing: await prisma.report.count({ where: { status: 'processing' } }),
      pending: await prisma.report.count({ where: { status: 'pending' } }),
    };

    return NextResponse.json({ reports, stats });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json({ error: 'Erro ao buscar relatórios' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      type,
      period,
      sections = [],
      attributes = ['color', 'fabric', 'silhouette'],
      regions = [],
      segments = [],
      notes,
    } = body;

    if (!name || !type || !period) {
      return NextResponse.json(
        { error: 'Nome, tipo e período são obrigatórios' },
        { status: 400 }
      );
    }

    // Create report with pending status
    const report = await prisma.report.create({
      data: {
        name,
        type,
        period,
        sections,
        attributes,
        regions,
        segments,
        notes,
        status: 'processing',
        configJson: { name, type, period, sections, attributes, regions, segments, notes },
      },
    });

    // Simulate async processing - in production this would be a background job
    // For now, we generate the report immediately
    setTimeout(async () => {
      try {
        // Generate report data
        const reportData = await generateReportData(report.id, {
          type,
          period,
          sections,
          attributes,
          regions,
          segments,
        });

        // Update report status
        await prisma.report.update({
          where: { id: report.id },
          data: {
            status: 'completed',
            completedAt: new Date(),
            configJson: { ...(report.configJson as Prisma.JsonObject), data: reportData } as Prisma.InputJsonValue,
          },
        });

        // Create notification
        await prisma.notification.create({
          data: {
            type: 'system',
            title: 'Relatório Pronto',
            message: `O relatório "${name}" foi gerado com sucesso.`,
            linkTo: `/reports`,
          },
        });

        // Create audit log
        await prisma.auditLog.create({
          data: {
            action: 'generate_report',
            entity: 'report',
            entityId: report.id,
            details: { name, type, period },
          },
        });
      } catch (err) {
        console.error('Error generating report:', err);
        await prisma.report.update({
          where: { id: report.id },
          data: {
            status: 'error',
            errorMsg: 'Erro ao gerar relatório',
          },
        });
      }
    }, 2000); // Simulate 2 second processing time

    return NextResponse.json({ report, message: 'Relatório em processamento' });
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json({ error: 'Erro ao criar relatório' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
    }

    await prisma.report.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: 'delete',
        entity: 'report',
        entityId: id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting report:', error);
    return NextResponse.json({ error: 'Erro ao excluir relatório' }, { status: 500 });
  }
}

async function generateReportData(
  reportId: string,
  config: {
    type: string;
    period: string;
    sections: string[];
    attributes: string[];
    regions: string[];
    segments: string[];
  }
) {
  const { attributes, regions, segments } = config;

  const colorWhere: Record<string, unknown> = {};
  const fabricWhere: Record<string, unknown> = {};
  const silhouetteWhere: Record<string, unknown> = {};

  if (regions.length > 0) {
    colorWhere.region = { name: { in: regions } };
    fabricWhere.region = { name: { in: regions } };
    silhouetteWhere.region = { name: { in: regions } };
  }

  if (segments.length > 0) {
    colorWhere.segment = { in: segments };
    fabricWhere.segment = { in: segments };
    silhouetteWhere.segment = { in: segments };
  }

  const data: Record<string, unknown> = {};

  if (attributes.includes('color')) {
    const colors = await prisma.colorTrend.findMany({
      where: colorWhere,
      include: { region: true, category: true },
      orderBy: { growthRate: 'desc' },
      take: 20,
    });
    data.colors = colors;
    data.colorStats = {
      total: colors.length,
      rising: colors.filter((c: { phase: string }) => c.phase === 'Emerging' || c.phase === 'Rising').length,
      declining: colors.filter((c: { phase: string }) => c.phase === 'Declining').length,
      avgGrowth: colors.reduce((sum: number, c: { growthRate: number }) => sum + c.growthRate, 0) / colors.length || 0,
    };
  }

  if (attributes.includes('fabric')) {
    const fabrics = await prisma.fabricTrend.findMany({
      where: fabricWhere,
      include: { region: true, category: true },
      orderBy: { growthRate: 'desc' },
      take: 20,
    });
    data.fabrics = fabrics;
    data.fabricStats = {
      total: fabrics.length,
      rising: fabrics.filter((f: { phase: string }) => f.phase === 'Emerging' || f.phase === 'Rising').length,
      declining: fabrics.filter((f: { phase: string }) => f.phase === 'Declining').length,
      avgGrowth: fabrics.reduce((sum: number, f: { growthRate: number }) => sum + f.growthRate, 0) / fabrics.length || 0,
    };
  }

  if (attributes.includes('silhouette')) {
    const silhouettes = await prisma.silhouetteTrend.findMany({
      where: silhouetteWhere,
      include: { region: true, category: true },
      orderBy: { growthRate: 'desc' },
      take: 20,
    });
    data.silhouettes = silhouettes;
    data.silhouetteStats = {
      total: silhouettes.length,
      rising: silhouettes.filter((s: { phase: string }) => s.phase === 'Emerging' || s.phase === 'Rising').length,
      declining: silhouettes.filter((s: { phase: string }) => s.phase === 'Declining').length,
      avgGrowth: silhouettes.reduce((sum: number, s: { growthRate: number }) => sum + s.growthRate, 0) / silhouettes.length || 0,
    };
  }

  // Generate recommendations
  data.recommendations = generateRecommendations(data);

  return data;
}

function generateRecommendations(data: Record<string, unknown>): string[] {
  const recommendations: string[] = [];

  const colorStats = data.colorStats as { rising?: number; avgGrowth?: number } | undefined;
  const fabricStats = data.fabricStats as { rising?: number; avgGrowth?: number } | undefined;
  const silhouetteStats = data.silhouetteStats as { rising?: number; avgGrowth?: number } | undefined;
  const colors = data.colors as Array<{ name: string; phase: string; growthRate: number }> | undefined;
  const fabrics = data.fabrics as Array<{ name: string; phase: string; sustainability?: number }> | undefined;
  const silhouettes = data.silhouettes as Array<{ name: string; phase: string }> | undefined;

  if (colorStats?.rising && colorStats.rising > 5) {
    recommendations.push('O mercado de cores está em expansão - considere ampliar a paleta de uniformes.');
  }

  if (colors && colors.length > 0) {
    const topColor = colors[0];
    if (topColor.phase === 'Emerging') {
      recommendations.push(`A cor ${topColor.name} está emergindo rapidamente (+${topColor.growthRate.toFixed(1)}%) - oportunidade de pioneirismo.`);
    }
  }

  if (fabricStats?.avgGrowth && fabricStats.avgGrowth > 10) {
    recommendations.push('Tecidos inovadores estão em alta demanda - avalie novas opções de fornecedores.');
  }

  if (fabrics && fabrics.length > 0) {
    const sustainableFabrics = fabrics.filter((f) => f.sustainability && f.sustainability > 70);
    if (sustainableFabrics.length > 3) {
      recommendations.push('Tecidos sustentáveis estão em ascensão - considere priorizar materiais eco-friendly.');
    }
  }

  if (silhouetteStats?.rising && silhouetteStats.rising > 3) {
    recommendations.push('Novas silhuetas estão ganhando tração - revise modelos de uniformes.');
  }

  if (silhouettes && silhouettes.length > 0) {
    const relaxedSilhouettes = silhouettes.filter((s) => s.name.toLowerCase().includes('relaxed') || s.name.toLowerCase().includes('oversized'));
    if (relaxedSilhouettes.length > 2) {
      recommendations.push('Silhuetas mais confortáveis estão em alta - considere opções com melhor caimento.');
    }
  }

  if (recommendations.length === 0) {
    recommendations.push('Mercado estável - mantenha a estratégia atual e monitore mudanças.');
  }

  return recommendations;
}
