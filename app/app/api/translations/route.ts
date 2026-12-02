import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sector = searchParams.get('sector');
    const adequacy = searchParams.get('adequacy');
    const itemType = searchParams.get('itemType');

    // Get translations with filters
    const where: Record<string, unknown> = {};
    if (sector) where.sectors = { has: sector };
    if (adequacy) where.adequacy = adequacy;
    if (itemType) where.itemType = itemType;

    const translations = await prisma.translation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Enrich with item data
    const enrichedTranslations = await Promise.all(
      translations.map(async (t) => {
        let item = null;
        if (t.itemType === 'color') {
          item = await prisma.colorTrend.findUnique({
            where: { id: t.itemId },
            include: { region: true },
          });
        } else if (t.itemType === 'fabric') {
          item = await prisma.fabricTrend.findUnique({
            where: { id: t.itemId },
            include: { region: true },
          });
        } else if (t.itemType === 'silhouette') {
          item = await prisma.silhouetteTrend.findUnique({
            where: { id: t.itemId },
            include: { region: true },
          });
        }
        return { ...t, item };
      })
    );

    // Get case studies
    const caseStudies = await prisma.caseStudy.findMany({
      where: sector ? { sector } : {},
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    // Get sectors count
    const sectors = [
      { id: 'saude', name: 'Saúde', count: 0 },
      { id: 'hospitalidade', name: 'Hospitalidade', count: 0 },
      { id: 'corporativo', name: 'Corporativo', count: 0 },
      { id: 'varejo', name: 'Varejo', count: 0 },
      { id: 'industrial', name: 'Industrial', count: 0 },
      { id: 'educacao', name: 'Educação', count: 0 },
    ];

    for (const s of sectors) {
      s.count = await prisma.translation.count({
        where: { sectors: { has: s.id } },
      });
    }

    return NextResponse.json({
      translations: enrichedTranslations,
      caseStudies,
      sectors,
    });
  } catch (error) {
    console.error('Error fetching translations:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar traduções' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      itemType,
      itemId,
      professionalApplication,
      adaptationNotes,
      adequacy,
      sectors,
    } = body;

    if (!itemType || !itemId || !professionalApplication || !adequacy) {
      return NextResponse.json(
        { error: 'Campos obrigatórios faltando' },
        { status: 400 }
      );
    }

    const translation = await prisma.translation.upsert({
      where: { itemType_itemId: { itemType, itemId } },
      update: {
        professionalApplication,
        adaptationNotes,
        adequacy,
        sectors: sectors || [],
      },
      create: {
        itemType,
        itemId,
        professionalApplication,
        adaptationNotes,
        adequacy,
        sectors: sectors || [],
      },
    });

    return NextResponse.json(translation, { status: 201 });
  } catch (error) {
    console.error('Error creating translation:', error);
    return NextResponse.json(
      { error: 'Erro ao criar tradução' },
      { status: 500 }
    );
  }
}
