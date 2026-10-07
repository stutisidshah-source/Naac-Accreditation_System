import { NextResponse } from 'next/server';
import { NAAC_CRITERIA } from '@/lib/mockData';

export async function GET() {
  const totalWeightage = NAAC_CRITERIA.reduce((sum, c) => sum + c.weightage, 0);
  const totalProofs = NAAC_CRITERIA.reduce((sum, c) => sum + c.proofFiles, 0);
  
  // Weighted overall readiness score
  const weightedScoreSum = NAAC_CRITERIA.reduce((sum, c) => sum + (c.score * c.weightage), 0);
  const overallReadiness = (weightedScoreSum / totalWeightage).toFixed(1);

  return NextResponse.json({
    success: true,
    overallGrade: 'A++',
    overallReadiness: Number(overallReadiness),
    totalWeightage,
    totalProofDocuments: totalProofs,
    criteria: NAAC_CRITERIA
  });
}
