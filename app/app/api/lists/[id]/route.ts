import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const list = await prisma.list.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!list) {
      return NextResponse.json({ error: 'List not found' }, { status: 404 });
    }

    const enrichedItems = await Promise.all(
      list.items.map(async (item) => {
        let details = null;
        if (item.itemType === 'color') {
          details = await prisma.colorTrend.findUnique({
            where: { id: item.itemId },
            include: { category: true, region: true }
          });
        } else if (item.itemType === 'fabric') {
          details = await prisma.fabricTrend.findUnique({
            where: { id: item.itemId },
            include: { category: true, region: true }
          });
        } else if (item.itemType === 'silhouette') {
          details = await prisma.silhouetteTrend.findUnique({
            where: { id: item.itemId },
            include: { category: true, region: true }
          });
        }
        return { ...item, details };
      })
    );

    return NextResponse.json({ list: { ...list, items: enrichedItems } });
  } catch (error) {
    console.error('Error fetching list:', error);
    return NextResponse.json({ error: 'Failed to fetch list' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.list.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting list:', error);
    return NextResponse.json({ error: 'Failed to delete list' }, { status: 500 });
  }
}
