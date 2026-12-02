import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const logs = await prisma.syncLog.findMany({
      orderBy: { startedAt: 'desc' },
      take: 20,
    });

    const lastSuccess = await prisma.syncLog.findFirst({
      where: { status: 'success' },
      orderBy: { completedAt: 'desc' },
    });

    const isRunning = await prisma.syncLog.findFirst({
      where: { status: 'running' },
    });

    // Stats
    const totalColors = await prisma.colorTrend.count();
    const totalFabrics = await prisma.fabricTrend.count();
    const totalSilhouettes = await prisma.silhouetteTrend.count();

    return NextResponse.json({
      logs,
      lastSuccess,
      isRunning: !!isRunning,
      stats: {
        totalColors,
        totalFabrics,
        totalSilhouettes,
      },
    });
  } catch (error) {
    console.error('Error fetching sync status:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar status de sincronização' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check if sync is already running
    const runningSync = await prisma.syncLog.findFirst({
      where: { status: 'running' },
    });

    if (runningSync) {
      return NextResponse.json(
        { error: 'Sincronização já em andamento' },
        { status: 400 }
      );
    }

    // Create new sync log
    const syncLog = await prisma.syncLog.create({
      data: {
        status: 'running',
      },
    });

    // Simulate sync process (in production, this would call Heuritech API)
    // For demo, we'll update some random data points
    const today = new Date();
    let recordsUpdated = 0;

    // Update color data points
    const colors = await prisma.colorTrend.findMany({ take: 20 });
    for (const color of colors) {
      const variation = (Math.random() - 0.5) * 0.1;
      await prisma.colorTrend.update({
        where: { id: color.id },
        data: {
          growthRate: Math.max(-20, Math.min(30, color.growthRate + variation * 10)),
        },
      });
      recordsUpdated++;
    }

    // Update fabric data points
    const fabrics = await prisma.fabricTrend.findMany({ take: 15 });
    for (const fabric of fabrics) {
      const variation = (Math.random() - 0.5) * 0.1;
      await prisma.fabricTrend.update({
        where: { id: fabric.id },
        data: {
          growthRate: Math.max(-20, Math.min(30, fabric.growthRate + variation * 10)),
        },
      });
      recordsUpdated++;
    }

    // Complete sync
    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: 'success',
        completedAt: new Date(),
        recordsUpdated,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        type: 'sync',
        title: 'Sincronização Concluída',
        message: `${recordsUpdated} registros atualizados com sucesso.`,
        linkTo: '/sync',
      },
    });

    return NextResponse.json({
      success: true,
      recordsUpdated,
    });
  } catch (error) {
    console.error('Error running sync:', error);
    
    // Update sync log with error
    await prisma.syncLog.updateMany({
      where: { status: 'running' },
      data: {
        status: 'error',
        completedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
      },
    });

    return NextResponse.json(
      { error: 'Erro durante sincronização' },
      { status: 500 }
    );
  }
}
