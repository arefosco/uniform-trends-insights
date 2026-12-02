import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const itemType = searchParams.get('itemType');
    const itemId = searchParams.get('itemId');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (itemType) where.itemType = itemType;
    if (itemId) where.itemId = itemId;

    const comments = await prisma.comment.findMany({
      where,
      include: {
        replies: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: [
        { pinned: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Erro ao buscar comentários' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemType, itemId, author, content, parentId } = body;

    if (!itemType || !itemId || !content) {
      return NextResponse.json(
        { error: 'Tipo de item, ID do item e conteúdo são obrigatórios' },
        { status: 400 }
      );
    }

    // If parentId is provided, create a reply
    if (parentId) {
      const reply = await prisma.commentReply.create({
        data: {
          commentId: parentId,
          author: author || 'Anônimo',
          content,
        },
      });

      await prisma.auditLog.create({
        data: {
          action: 'create',
          entity: 'comment_reply',
          entityId: reply.id,
          details: { itemType, itemId, parentId },
          author: author || 'Anônimo',
        },
      });

      return NextResponse.json({ reply });
    }

    // Create new comment
    const comment = await prisma.comment.create({
      data: {
        itemType,
        itemId,
        author: author || 'Anônimo',
        content,
      },
      include: {
        replies: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'create',
        entity: 'comment',
        entityId: comment.id,
        details: { itemType, itemId },
        author: author || 'Anônimo',
      },
    });

    return NextResponse.json({ comment });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Erro ao criar comentário' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, pinned, content, isReply } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
    }

    if (isReply) {
      const reply = await prisma.commentReply.update({
        where: { id },
        data: { content },
      });
      return NextResponse.json({ reply });
    }

    const updateData: Record<string, unknown> = {};
    if (typeof pinned === 'boolean') updateData.pinned = pinned;
    if (content) updateData.content = content;

    const comment = await prisma.comment.update({
      where: { id },
      data: updateData,
      include: { replies: true },
    });

    return NextResponse.json({ comment });
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json({ error: 'Erro ao atualizar comentário' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id, isReply } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
    }

    if (isReply) {
      await prisma.commentReply.delete({ where: { id } });
    } else {
      await prisma.comment.delete({ where: { id } });
    }

    await prisma.auditLog.create({
      data: {
        action: 'delete',
        entity: isReply ? 'comment_reply' : 'comment',
        entityId: id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json({ error: 'Erro ao excluir comentário' }, { status: 500 });
  }
}
