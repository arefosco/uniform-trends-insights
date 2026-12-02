import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (active !== null) {
      where.active = active === 'true';
    }

    const alerts = await prisma.alert.findMany({
      where,
      include: {
        triggers: {
          orderBy: { triggeredAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Enrich with item names
    const enrichedAlerts = await Promise.all(
      alerts.map(async (alert) => {
        let itemName = 'Qualquer';
        if (alert.itemId) {
          if (alert.itemType === 'color') {
            const color = await prisma.colorTrend.findUnique({ where: { id: alert.itemId } });
            itemName = color?.name || 'Desconhecido';
          } else if (alert.itemType === 'fabric') {
            const fabric = await prisma.fabricTrend.findUnique({ where: { id: alert.itemId } });
            itemName = fabric?.name || 'Desconhecido';
          } else if (alert.itemType === 'silhouette') {
            const silhouette = await prisma.silhouetteTrend.findUnique({ where: { id: alert.itemId } });
            itemName = silhouette?.name || 'Desconhecido';
          }
        }
        return { ...alert, itemName };
      })
    );

    return NextResponse.json(enrichedAlerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar alertas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      itemType,
      itemId,
      conditionType,
      threshold,
      targetPhase,
      geography,
      segment,
    } = body;

    if (!name || !itemType || !conditionType) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: name, itemType, conditionType' },
        { status: 400 }
      );
    }

    const alert = await prisma.alert.create({
      data: {
        name,
        itemType,
        itemId: itemId || null,
        conditionType,
        threshold: threshold || null,
        targetPhase: targetPhase || null,
        geography: geography || null,
        segment: segment || null,
      },
    });

    return NextResponse.json(alert, { status: 201 });
  } catch (error) {
    console.error('Error creating alert:', error);
    return NextResponse.json(
      { error: 'Erro ao criar alerta' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID do alerta é obrigatório' },
        { status: 400 }
      );
    }

    await prisma.alert.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting alert:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir alerta' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, active } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID do alerta é obrigatório' },
        { status: 400 }
      );
    }

    const alert = await prisma.alert.update({
      where: { id },
      data: { active },
    });

    return NextResponse.json(alert);
  } catch (error) {
    console.error('Error updating alert:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar alerta' },
      { status: 500 }
    );
  }
}
