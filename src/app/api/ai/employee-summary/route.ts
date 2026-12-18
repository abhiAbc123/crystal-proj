import { NextRequest, NextResponse } from "next/server";
import {
  AiNotConfiguredError,
  ClientAiOverride,
  generateStructuredJson,
} from "@/lib/ai";
import { buildFallbackEmployeeGrowth } from "@/lib/ai-fallback";
import { getEmployeeById } from "@/lib/employees";
import { getSupabaseServerClient } from "@/lib/supabase";
import { PerformanceReview } from "@/lib/types";

interface AiEmployeeGrowthPayload {
  overallTrajectory: string;
  strengths: string[];
  focusAreas: string[];
  thirtyDayGoal: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Supabase must be configured to summarize your review history.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      employeeId?: string;
      aiOverride?: ClientAiOverride;
    };
    const employeeId = body.employeeId?.trim();
    if (!employeeId) {
      return NextResponse.json(
        { error: "employeeId is required." },
        { status: 400 }
      );
    }

    const employee = getEmployeeById(employeeId);
    const { data, error } = await supabase
      .from("performance_reviews")
      .select("*")
      .eq("employee_id", employeeId)
      .order("review_month", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const reviews = (data ?? []) as PerformanceReview[];
    if (reviews.length === 0) {
      return NextResponse.json(
        {
          error:
            "You do not have any saved monthly reviews yet. Ask your manager to submit a check-in first.",
        },
        { status: 400 }
      );
    }

    const historyText = reviews
      .map(
        (r) =>
          `- ${r.review_month}: Overall ${r.score}/5 (Output Quality: ${r.output_quality}/5, Attendance: ${r.attendance}/5, Teamwork: ${r.teamwork}/5)\n  Manager Comment: "${r.comment}"`
      )
      .join("\n");

    const systemInstruction = `You are a supportive career-growth coach for employees at Crystal Group (a Cold Chain Solution Company).
Synthesize the employee's actual monthly review history into clear, encouraging, practical takeaways without fabricating anything outside the provided reviews.
Return valid JSON matching this exact schema:
{
  "overallTrajectory": "string (2 sentences summarizing how scores and feedback evolved over the recorded months)",
  "strengths": ["string (2-3 concrete strengths backed by the reviews)"],
  "focusAreas": ["string (1-2 specific areas to sharpen based on scores or comments)"],
  "thirtyDayGoal": "string (1 specific, actionable goal for the next 30 days)"
}`;

    const userPrompt = `Employee: ${employee?.name ?? employeeId} (${
      employee?.roleTitle ?? "Team Member"
    }, ${employee?.department ?? "Operations"})

Monthly Review Timeline:
${historyText}`;

    try {
      const result = await generateStructuredJson<AiEmployeeGrowthPayload>({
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
          buildFallbackEmployeeGrowth({
            employeeName: employee?.name ?? employeeId,
            reviews,
          })
        );
      }
      throw aiErr;
    }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to generate personal growth takeaways.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
