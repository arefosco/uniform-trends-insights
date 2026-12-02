import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { itemType, itemId } = await request.json();

    const existing = await prisma.listItem.findUnique({
      where: { listId_itemType_itemId: { listId: id, itemType, itemId } }
    });

    if (existing) {
      return NextResponse.json({ error: 'Item already in list' }, { status: 400 });
    }

    const item = await prisma.listItem.create({
      data: { listId: id, itemType, itemId }
    });

    await prisma.list.update({
      where: { id },
      data: { updatedAt: new Date() }
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Error adding item to list:', error);
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { itemId } = await request.json();

    await prisma.listItem.delete({
      where: { id: itemId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing item from list:', error);
    return NextResponse.json({ error: 'Failed to remove item' }, { status: 500 });
  }
}
