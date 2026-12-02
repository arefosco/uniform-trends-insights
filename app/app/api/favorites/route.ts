import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const favorites = await prisma.favorite.findMany({
      orderBy: { createdAt: 'desc' }
    });

    const enrichedFavorites = await Promise.all(
      favorites.map(async (fav) => {
        let item = null;
        if (fav.itemType === 'color') {
          item = await prisma.colorTrend.findUnique({
            where: { id: fav.itemId },
            include: { category: true, region: true }
          });
        } else if (fav.itemType === 'fabric') {
          item = await prisma.fabricTrend.findUnique({
            where: { id: fav.itemId },
            include: { category: true, region: true }
          });
        } else if (fav.itemType === 'silhouette') {
          item = await prisma.silhouetteTrend.findUnique({
            where: { id: fav.itemId },
            include: { category: true, region: true }
          });
        }
        return { ...fav, item };
      })
    );

    return NextResponse.json({ favorites: enrichedFavorites.filter(f => f.item) });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { itemType, itemId } = await request.json();
    
    const existing = await prisma.favorite.findUnique({
      where: { itemType_itemId: { itemType, itemId } }
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ action: 'removed', itemType, itemId });
    }

    const favorite = await prisma.favorite.create({
      data: { itemType, itemId }
    });

    return NextResponse.json({ action: 'added', favorite });
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return NextResponse.json({ error: 'Failed to toggle favorite' }, { status: 500 });
  }
}
