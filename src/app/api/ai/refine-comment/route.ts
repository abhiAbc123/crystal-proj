import { NextRequest, NextResponse } from "next/server";
import {
  AiNotConfiguredError,
  ClientAiOverride,
  generateStructuredJson,
} from "@/lib/ai";
import { buildFallbackRefinedComment } from "@/lib/ai-fallback";
import { getSupabaseServerClient } from "@/lib/supabase";
import { PerformanceReview } from "@/lib/types";

interface AiRefinePayload {
  refinedComment: string;
  alignmentCheck: {
    status: "aligned" | "mismatch_warning";
    note: string;
  };
  coachingTip: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      employeeId?: string;
      employeeName?: string;
      roleTitle?: string;
      department?: string;
      reviewMonth?: string;
      outputQuality?: number;
      attendance?: number;
      teamwork?: number;
      draftComment?: string;
      aiOverride?: ClientAiOverride;
    };

    const {
      employeeId,
      employeeName,
      roleTitle,
      department,
      reviewMonth,
      outputQuality,
      attendance,
      teamwork,
      draftComment,
    } = body;

    if (!employeeName || !draftComment?.trim()) {
      return NextResponse.json(
        {
          error:
            "Enter rough notes or a draft comment first so AI can refine it.",
        },
        { status: 400 }
      );
    }

    let recentHistoryText = "No prior months recorded yet.";
    const supabase = getSupabaseServerClient();
    if (supabase && employeeId) {
      const { data } = await supabase
        .from("performance_reviews")
        .select(
          "review_month, output_quality, attendance, teamwork, score, comment"
        )
        .eq("employee_id", employeeId)
        .neq("review_month", reviewMonth ?? "")
        .order("review_month", { ascending: false })
        .limit(3);

      const history = (data ?? []) as Array<
        Pick<
          PerformanceReview,
          | "review_month"
          | "output_quality"
          | "attendance"
          | "teamwork"
          | "score"
          | "comment"
        >
      >;

      if (history.length > 0) {
        recentHistoryText = history
          .map(
            (h) =>
              `- ${h.review_month}: Overall ${h.score}/5 (Output ${h.output_quality}, Attendance ${h.attendance}, Teamwork ${h.teamwork}) — "${h.comment}"`
          )
          .join("\n");
      }
    }

    const avg = (
      ((outputQuality ?? 3) + (attendance ?? 3) + (teamwork ?? 3)) /
      3
    ).toFixed(2);

    const systemInstruction = `You are a thoughtful performance-coaching assistant for Crystal Group (a Cold Chain Solution Company).
Help managers write clear, fair, actionable monthly check-in comments without inventing facts, metrics, or events that the manager did not mention.
Always return valid JSON with this exact schema:
{
  "refinedComment": "string (2-4 crisp sentences using Situation-Behavior-Impact framing and a constructive next step; stay strictly grounded in the manager's draft notes and provided scores)",
  "alignmentCheck": {
    "status": "aligned" | "mismatch_warning",
    "note": "string (1 concise sentence: confirm if the scores and tone match, OR warn if a low score <=2 or high score >=4 contradicts the written draft)"
  },
  "coachingTip": "string (1 specific, practical question or topic the manager can raise in the 1:1 check-in based on the scores and history)"
}`;

    const userPrompt = `Employee: ${employeeName} (${roleTitle ?? "Team Member"}, ${
      department ?? "Operations"
    })
Review Month: ${reviewMonth ?? "Current"}
Ratings (1-5):
- Output Quality: ${outputQuality}/5
- Attendance: ${attendance}/5
- Teamwork: ${teamwork}/5
- Overall Average: ${avg}/5

Manager's Rough Draft / Notes:
"${draftComment.trim()}"

Recent Monthly History:
${recentHistoryText}`;

    try {
      const result = await generateStructuredJson<AiRefinePayload>({
        systemInstruction,
        userPrompt,
        temperature: 0.25,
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
          buildFallbackRefinedComment({
            employeeName,
            outputQuality: outputQuality ?? 3,
            attendance: attendance ?? 3,
            teamwork: teamwork ?? 3,
            draftComment,
          })
        );
      }
      throw aiErr;
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI comment refinement failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
