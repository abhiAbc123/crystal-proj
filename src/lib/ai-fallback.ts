import { EMPLOYEES } from "./employees";
import {
  EmployeeGrowthResult,
  PerformanceReview,
  RefinedCommentResult,
  TeamInsightsResult,
} from "./types";

function formatAvg(values: number[]): number {
  if (values.length === 0) return 0;
  return Number(
    (values.reduce((acc, v) => acc + v, 0) / values.length).toFixed(2)
  );
}

function lowestDimension(q: number, a: number, t: number): {
  label: string;
  score: number;
  action: string;
} {
  const dims = [
    {
      label: "Attendance",
      score: a,
      action:
        "Review shift start consistency, handover timing, and early blockers affecting punctuality.",
    },
    {
      label: "Output Quality",
      score: q,
      action:
        "Walk through recent task checklists and accuracy targets together in a 1:1.",
    },
    {
      label: "Teamwork",
      score: t,
      action:
        "Align on shift handoff communication and cross-team coordination expectations.",
    },
  ];
  dims.sort((x, y) => x.score - y.score);
  return dims[0];
}

/**
 * Deterministic fallback for Team Insights when no external LLM key is configured on the host.
 */
export function buildFallbackTeamInsights(params: {
  targetMonth: string;
  reviews: PerformanceReview[];
}): TeamInsightsResult & { isFallback: true } {
  const { targetMonth, reviews } = params;

  const byEmployee = new Map<string, PerformanceReview[]>();
  for (const r of reviews) {
    const list = byEmployee.get(r.employee_id) ?? [];
    list.push(r);
    byEmployee.set(r.employee_id, list);
  }

  const summaries = EMPLOYEES.map((emp) => {
    const sorted = [...(byEmployee.get(emp.id) ?? [])].sort((a, b) =>
      a.review_month.localeCompare(b.review_month)
    );
    const latest = sorted[sorted.length - 1];
    const previous = sorted.length > 1 ? sorted[sorted.length - 2] : undefined;
    const first = sorted[0];
    const avgScore = formatAvg(sorted.map((r) => Number(r.score)));
    const deltaRecent =
      latest && previous ? Number((latest.score - previous.score).toFixed(2)) : 0;
    const deltaSpan =
      latest && first ? Number((latest.score - first.score).toFixed(2)) : 0;
    const riskWeight = latest
      ? Math.max(0, 4.2 - Number(latest.score)) * 2 +
        Math.max(0, -deltaRecent) * 2.5 +
        Math.max(0, -deltaSpan) * 1.5 +
        (latest.attendance <= 3 ? 1.2 : 0)
      : 0;

    return {
      emp,
      sorted,
      latest,
      first,
      avgScore,
      deltaRecent,
      deltaSpan,
      riskWeight,
    };
  }).filter((item) => item.sorted.length > 0 && item.latest);

  const attentionNeeded = [...summaries]
    .filter((s) => (s.latest && s.latest.score < 3.8) || s.deltaSpan < -0.5)
    .sort((a, b) => b.riskWeight - a.riskWeight)
    .slice(0, 3)
    .map((s) => {
      const latest = s.latest!;
      const first = s.first!;
      const weak = lowestDimension(
        latest.output_quality,
        latest.attendance,
        latest.teamwork
      );
      const trajectory =
        s.sorted.length > 1 && first.review_month !== latest.review_month
          ? `Moved from ${Number(first.score).toFixed(2)} (${first.review_month}) to ${Number(latest.score).toFixed(2)} (${latest.review_month})`
          : `Scored ${Number(latest.score).toFixed(2)} in ${latest.review_month}`;
      return {
        employeeName: s.emp.name,
        reason: `${trajectory} (Q:${latest.output_quality}, A:${latest.attendance}, T:${latest.teamwork}). ${latest.comment.slice(0, 120)}`,
        suggestedAction: `${weak.label} (${weak.score}/5) needs focus: ${weak.action}`,
      };
    });

  const topPerformers = [...summaries]
    .sort((a, b) => {
      const scoreDiff =
        Number(b.latest!.score) - Number(a.latest!.score);
      if (Math.abs(scoreDiff) > 0.01) return scoreDiff;
      return b.avgScore - a.avgScore;
    })
    .slice(0, 3)
    .map((s) => {
      const latest = s.latest!;
      return {
        employeeName: s.emp.name,
        highlight: `Scored ${Number(latest.score).toFixed(2)}/5 in ${latest.review_month} (${s.avgScore.toFixed(2)}/5 avg across ${s.sorted.length} check-ins): "${latest.comment.slice(0, 130)}"`,
      };
    });

  const overallAvg = formatAvg(reviews.map((r) => Number(r.score)));
  const avgQ = formatAvg(reviews.map((r) => r.output_quality));
  const avgA = formatAvg(reviews.map((r) => r.attendance));
  const avgT = formatAvg(reviews.map((r) => r.teamwork));
  const lowestTeamDim = lowestDimension(avgQ, avgA, avgT);

  const cycleCount = reviews.filter((r) => r.review_month === targetMonth).length;

  return {
    executiveSummary: `Analyzed ${reviews.length} persisted check-ins across ${summaries.length} employees (${cycleCount} logged for ${targetMonth}). Team-wide average is ${overallAvg.toFixed(2)}/5 (Quality ${avgQ.toFixed(2)}, Attendance ${avgA.toFixed(2)}, Teamwork ${avgT.toFixed(2)}), with ${attentionNeeded.length} team member${attentionNeeded.length === 1 ? "" : "s"} flagged for multi-month dips or lower dimension ratings.`,
    attentionNeeded,
    topPerformers,
    teamFocusTheme: `${lowestTeamDim.label} Consistency (team avg ${lowestTeamDim.score.toFixed(2)}/5)`,
    provider: "Crystal Analytics Engine (Built-in Fallback)",
    model: "deterministic-trend-analyzer",
    isFallback: true,
  };
}

/**
 * Deterministic fallback for Comment Refinement when no external LLM key is configured on the host.
 */
export function buildFallbackRefinedComment(params: {
  employeeName: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  draftComment: string;
}): RefinedCommentResult & { isFallback: true } {
  const { employeeName, outputQuality, attendance, teamwork, draftComment } =
    params;
  const avg = Number(
    ((outputQuality + attendance + teamwork) / 3).toFixed(2)
  );
  const cleanedDraft = draftComment.trim().replace(/\s+/g, " ");
  const positiveCue = /\b(excellent|great|outstanding|strong|zero-defect|solid|great job)\b/i.test(
    cleanedDraft
  );
  const concernCue = /\b(late|missed|delay|drop|incomplete|issue|error|slow|absent)\b/i.test(
    cleanedDraft
  );

  const mismatch =
    (avg <= 2.5 && positiveCue && !concernCue) ||
    (avg >= 4.25 && concernCue && !positiveCue);

  const weak = lowestDimension(outputQuality, attendance, teamwork);
  const firstName = employeeName.split(" ")[0] || employeeName;

  const refinedSentence = cleanedDraft.endsWith(".")
    ? cleanedDraft
    : `${cleanedDraft}.`;

  const nextStep =
    avg >= 4
      ? `Keep building on this momentum while keeping ${weak.label.toLowerCase()} consistent in next month's cycle.`
      : `In our upcoming 1:1, let's focus on strengthening ${weak.label.toLowerCase()} (${weak.score}/5) with clear weekly milestones.`;

  return {
    refinedComment: `${firstName}: ${refinedSentence} Overall rating sits at ${avg.toFixed(2)}/5 (Quality ${outputQuality}, Attendance ${attendance}, Teamwork ${teamwork}). ${nextStep}`,
    alignmentCheck: {
      status: mismatch ? "mismatch_warning" : "aligned",
      note: mismatch
        ? `Ratings (${avg.toFixed(2)}/5) diverge slightly from the wording of the draft; verify that the score and examples tell the same story.`
        : `Ratings (${avg.toFixed(2)}/5) align consistently with your written feedback.`,
    },
    coachingTip: `${weak.label} (${weak.score}/5): ${weak.action}`,
    provider: "Crystal Analytics Engine (Built-in Fallback)",
    model: "deterministic-coach-helper",
    isFallback: true,
  };
}

/**
 * Deterministic fallback for Employee Growth Takeaways when no external LLM key is configured on the host.
 */
export function buildFallbackEmployeeGrowth(params: {
  employeeName: string;
  reviews: PerformanceReview[];
}): EmployeeGrowthResult & { isFallback: true } {
  const sorted = [...params.reviews].sort((a, b) =>
    a.review_month.localeCompare(b.review_month)
  );
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];
  const avgQ = formatAvg(sorted.map((r) => r.output_quality));
  const avgA = formatAvg(sorted.map((r) => r.attendance));
  const avgT = formatAvg(sorted.map((r) => r.teamwork));
  const overallAvg = formatAvg(sorted.map((r) => Number(r.score)));

  const dims = [
    { label: "Output Quality", score: avgQ },
    { label: "Attendance", score: avgA },
    { label: "Teamwork", score: avgT },
  ].sort((a, b) => b.score - a.score);

  const strongest = dims[0];
  const weakest = dims[dims.length - 1];
  const delta = Number((Number(latest.score) - Number(first.score)).toFixed(2));
  const trendPhrase =
    sorted.length === 1
      ? `started at ${Number(latest.score).toFixed(2)}/5 in ${latest.review_month}`
      : delta > 0.15
        ? `improved by +${delta.toFixed(2)} from ${first.review_month} (${Number(first.score).toFixed(2)}) to ${latest.review_month} (${Number(latest.score).toFixed(2)})`
        : delta < -0.15
          ? `dipped by ${delta.toFixed(2)} from ${first.review_month} (${Number(first.score).toFixed(2)}) to ${latest.review_month} (${Number(latest.score).toFixed(2)})`
          : `remained steady around ${overallAvg.toFixed(2)}/5 from ${first.review_month} through ${latest.review_month}`;

  return {
    overallTrajectory: `Across ${sorted.length} monthly check-in${sorted.length === 1 ? "" : "s"}, your overall performance ${trendPhrase}. Your all-time average stands at ${overallAvg.toFixed(2)}/5.`,
    strengths: [
      `${strongest.label} leads your dimensions with an average of ${strongest.score.toFixed(2)}/5.`,
      `Latest manager highlight (${latest.review_month}): "${latest.comment.slice(0, 140)}"`,
    ],
    focusAreas: [
      weakest.score < 4.5
        ? `Lift ${weakest.label} (currently averaging ${weakest.score.toFixed(2)}/5) to match your strongest dimension.`
        : `Sustain consistency across ${weakest.label} (${weakest.score.toFixed(2)}/5) during peak dispatch cycles.`,
    ],
    thirtyDayGoal: `Aim for ${Math.min(5, Math.ceil(weakest.score + 0.5))}/5 in ${weakest.label} next month by reviewing checklist and shift handoff notes weekly.`,
    provider: "Crystal Analytics Engine (Built-in Fallback)",
    model: "deterministic-growth-summary",
    isFallback: true,
  };
}
