import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { items } = await request.json();
    
    const comparisonData = await Promise.all(
      items.map(async (item: { type: string; id: string }) => {
        let data = null;
        let historicalData: { date: string; value: number }[] = [];

        if (item.type === 'color') {
          const color = await prisma.colorTrend.findUnique({
            where: { id: item.id },
            include: { 
              category: true, 
              region: true,
              dataPoints: { orderBy: { date: 'asc' }, take: 12 }
            }
          });
          if (color) {
            data = {
              id: color.id,
              name: color.name,
              type: 'color',
              hexCode: color.hexCode,
              growthRate: color.growthRate,
              magnitude: color.magnitude,
              phase: color.phase,
              category: color.category.name,
              region: color.region.name
            };
            historicalData = color.dataPoints.map(dp => ({
              date: dp.date.toISOString().split('T')[0],
              value: dp.value
            }));
          }
        } else if (item.type === 'fabric') {
          const fabric = await prisma.fabricTrend.findUnique({
            where: { id: item.id },
            include: { 
              category: true, 
              region: true,
              dataPoints: { orderBy: { date: 'asc' }, take: 12 }
            }
          });
          if (fabric) {
            data = {
              id: fabric.id,
              name: fabric.name,
              type: 'fabric',
              growthRate: fabric.growthRate,
              magnitude: fabric.magnitude,
              phase: fabric.phase,
              category: fabric.category.name,
              region: fabric.region.name,
              sustainability: fabric.sustainability,
              durability: fabric.durability
            };
            historicalData = fabric.dataPoints.map(dp => ({
              date: dp.date.toISOString().split('T')[0],
              value: dp.value
            }));
          }
        } else if (item.type === 'silhouette') {
          const silhouette = await prisma.silhouetteTrend.findUnique({
            where: { id: item.id },
            include: { 
              category: true, 
              region: true,
              dataPoints: { orderBy: { date: 'asc' }, take: 12 }
            }
          });
          if (silhouette) {
            data = {
              id: silhouette.id,
              name: silhouette.name,
              type: 'silhouette',
              pieceType: silhouette.type,
              growthRate: silhouette.growthRate,
              magnitude: silhouette.magnitude,
              phase: silhouette.phase,
              category: silhouette.category.name,
              region: silhouette.region.name,
              applicability: silhouette.applicability
            };
            historicalData = silhouette.dataPoints.map(dp => ({
              date: dp.date.toISOString().split('T')[0],
              value: dp.value
            }));
          }
        }

        return { ...data, historicalData };
      })
    );

    const validData = comparisonData.filter(d => d !== null);

    const recommendations = validData.map(item => {
      if (!item) return null;
      const { name, growthRate, magnitude } = item;
      let recommendation = '';
      let quadrant = '';

      if (growthRate > 15 && magnitude > 50) {
        recommendation = 'Investir Agora';
        quadrant = 'stars';
      } else if (growthRate > 15 && magnitude <= 50) {
        recommendation = 'Monitorar de Perto';
        quadrant = 'question_marks';
      } else if (growthRate <= 15 && magnitude > 50) {
        recommendation = 'Manter Portfólio';
        quadrant = 'cash_cows';
      } else {
        recommendation = 'Avaliar Descontinuação';
        quadrant = 'dogs';
      }

      return { name, recommendation, quadrant };
    });

    return NextResponse.json({ 
      comparison: validData,
      recommendations: recommendations.filter(r => r !== null)
    });
  } catch (error) {
    console.error('Error comparing items:', error);
    return NextResponse.json({ error: 'Failed to compare items' }, { status: 500 });
  }
}
