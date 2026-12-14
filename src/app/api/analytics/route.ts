import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { calculateScopeCreepSavings } from "@/lib/roi-calculator";
import { BriefAnalysisResult } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, title, project_type, analysis_json, readiness_score, status, share_token, approved_by, updated_at
       FROM briefs WHERE user_id = ?`
    )
    .all(user.id) as Array<{
    id: string;
    title: string;
    project_type: string;
    analysis_json: string | null;
    readiness_score: number;
    status: string;
    share_token: string | null;
    approved_by: string | null;
    updated_at: string;
  }>;

  const totalBriefs = rows.length;
  const avgReadiness =
    totalBriefs > 0
      ? Math.round(
          rows.reduce((sum, r) => sum + r.readiness_score, 0) / totalBriefs
        )
      : 0;

  const statusCounts = {
    draft: rows.filter((r) => r.status === "draft").length,
    review: rows.filter((r) => r.status === "review").length,
    ready: rows.filter((r) => r.status === "ready").length,
    archived: rows.filter((r) => r.status === "archived").length,
  };

  const sharedCount = rows.filter((r) => Boolean(r.share_token)).length;
  const approvedCount = rows.filter((r) => Boolean(r.approved_by)).length;

  const typeMap = new Map<string, number>();
  const missingMap = new Map<string, number>();
  const vagueMap = new Map<string, number>();
  let totalHoursProtected = 0;
  let totalDollarsProtected = 0;

  for (const r of rows) {
    typeMap.set(r.project_type, (typeMap.get(r.project_type) ?? 0) + 1);
    if (!r.analysis_json) continue;
    try {
      const parsed = JSON.parse(r.analysis_json) as BriefAnalysisResult;
      const savings = calculateScopeCreepSavings(parsed);
      totalHoursProtected += savings.hoursSaved;
      totalDollarsProtected += savings.dollarsSaved;
      for (const m of parsed.missing ?? []) {
        missingMap.set(m.title, (missingMap.get(m.title) ?? 0) + 1);
      }
      for (const v of parsed.vagueTerms ?? []) {
        const term = v.term.toLowerCase();
        vagueMap.set(term, (vagueMap.get(term) ?? 0) + 1);
      }
    } catch {
      // ignore malformed JSON
    }
  }

  const byProjectType = Array.from(typeMap.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const topMissingDecisions = Array.from(missingMap.entries())
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topVagueTerms = Array.from(vagueMap.entries())
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return NextResponse.json({
    totalBriefs,
    avgReadiness,
    sharedCount,
    approvedCount,
    totalHoursProtected,
    totalDollarsProtected,
    statusCounts,
    byProjectType,
    topMissingDecisions,
    topVagueTerms,
  });
}
