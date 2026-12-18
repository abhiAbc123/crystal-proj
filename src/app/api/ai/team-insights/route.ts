import { NextRequest, NextResponse } from "next/server";
import {
  AiNotConfiguredError,
  ClientAiOverride,
  generateStructuredJson,
} from "@/lib/ai";
import { buildFallbackTeamInsights } from "@/lib/ai-fallback";
import { EMPLOYEES } from "@/lib/employees";
import { getSupabaseServerClient } from "@/lib/supabase";
import { PerformanceReview } from "@/lib/types";

interface AiTeamInsightsPayload {
  executiveSummary: string;
  attentionNeeded: Array<{
    employeeName: string;
    reason: string;
    suggestedAction: string;
  }>;
  topPerformers: Array<{
    employeeName: string;
    highlight: string;
  }>;
  teamFocusTheme: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Supabase must be configured before analyzing persisted team reviews.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      targetMonth?: string;
      aiOverride?: ClientAiOverride;
    };
    const targetMonth = body.targetMonth || "2026-12";

    const { data, error } = await supabase
      .from("performance_reviews")
      .select(
        "employee_id, employee_name, department, review_month, output_quality, attendance, teamwork, score, comment"
      )
      .order("review_month", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const reviews = (data ?? []) as PerformanceReview[];
    if (reviews.length === 0) {
      return NextResponse.json(
        {
          error:
            "No reviews exist in Supabase yet. Submit reviews or click 'Seed Sample History' first.",
        },
        { status: 400 }
      );
    }

    // Aggregate per-employee trajectory so prompt stays compact and factual
    const byEmployee = new Map<string, PerformanceReview[]>();
    for (const r of reviews) {
      const list = byEmployee.get(r.employee_id) ?? [];
      list.push(r);
      byEmployee.set(r.employee_id, list);
    }

    const summaryLines = EMPLOYEES.map((emp) => {
      const empReviews = byEmployee.get(emp.id) ?? [];
      if (empReviews.length === 0) {
        return `- ${emp.name} (${emp.department}): No reviews yet`;
      }
      const timeline = empReviews
        .map(
          (r) =>
            `${r.review_month}: avg=${r.score} (Q:${r.output_quality}, A:${r.attendance}, T:${r.teamwork}) "${r.comment.slice(
              0,
              120
            )}"`
        )
        .join(" | ");
      return `- ${emp.name} (${emp.department}): ${timeline}`;
    }).join("\n");

    const systemInstruction = `You are an operations people-analytics advisor for Crystal Group (Cold Chain Solution Company).
Analyze the persisted monthly check-in data across the 20-person team and identify genuine trends—such as multi-month score drops, attendance drift, or sustained excellence.
Never invent employee names or scores not present in the input.
Return valid JSON matching this exact schema:
{
  "executiveSummary": "string (2-3 crisp sentences summarizing overall team health and score patterns)",
  "attentionNeeded": [
    {
      "employeeName": "string",
      "reason": "string (cite exact month/dimension trend from data)",
      "suggestedAction": "string (concrete 1:1 action for the manager)"
    }
  ],
  "topPerformers": [
    {
      "employeeName": "string",
      "highlight": "string (why they stand out based on persisted scores/comments)"
    }
  ],
  "teamFocusTheme": "string (1 clear operational people priority for the coming month)"
}
Limit attentionNeeded to max 3 entries and topPerformers to max 3 entries.`;

    const userPrompt = `Target Check-in Cycle: ${targetMonth}
Total Persisted Reviews in Supabase: ${reviews.length}

Per-Employee Monthly History:
${summaryLines}`;

    try {
      const result = await generateStructuredJson<AiTeamInsightsPayload>({
        systemInstruction,
        userPrompt,
        temperature: 0.2,
        override: body.aiOverride,
      });

      return NextResponse.json({
        ...result.data,
        provider: result.provider,
        model: result.model,
      });
    } catch (aiErr) {
      if (aiErr instanceof AiNotConfiguredError) {
        return NextResponse.json(
          buildFallbackTeamInsights({ targetMonth, reviews })
        );
      }
      throw aiErr;
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate team insights.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
