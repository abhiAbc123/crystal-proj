import { NextRequest, NextResponse } from "next/server";
import { getEmployeeById } from "@/lib/employees";
import { getSupabaseServerClient } from "@/lib/supabase";

function isValidScore(val: unknown): val is number {
  return typeof val === "number" && Number.isInteger(val) && val >= 1 && val <= 5;
}

export async function GET(request: NextRequest) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get("employeeId");
  const month = searchParams.get("month");

  let query = supabase
    .from("performance_reviews")
    .select("*")
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (employeeId) {
    query = query.eq("employee_id", employeeId);
  }
  if (month) {
    query = query.eq("review_month", month);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reviews: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      employee_id?: string;
      review_month?: string;
      output_quality?: number;
      attendance?: number;
      teamwork?: number;
      comment?: string;
      reviewer_name?: string;
    };

    const employeeId = body.employee_id?.trim();
    const reviewMonth = body.review_month?.trim();
    const comment = body.comment?.trim();
    const reviewerName = body.reviewer_name?.trim() || "Arjun Mehta";

    if (!employeeId) {
      return NextResponse.json(
        { error: "employee_id is required." },
        { status: 400 }
      );
    }

    const employee = getEmployeeById(employeeId);
    if (!employee) {
      return NextResponse.json(
        { error: `Unknown employee_id: ${employeeId}` },
        { status: 400 }
      );
    }

    if (!reviewMonth || !/^\d{4}-\d{2}$/.test(reviewMonth)) {
      return NextResponse.json(
        { error: "review_month must be in YYYY-MM format." },
        { status: 400 }
      );
    }

    if (
      !isValidScore(body.output_quality) ||
      !isValidScore(body.attendance) ||
      !isValidScore(body.teamwork)
    ) {
      return NextResponse.json(
        {
          error:
            "output_quality, attendance, and teamwork must be integers between 1 and 5.",
        },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3) {
      return NextResponse.json(
        { error: "Please provide a written comment (at least 3 characters)." },
        { status: 400 }
      );
    }

    const payload = {
      employee_id: employee.id,
      employee_name: employee.name,
      department: employee.department,
      review_month: reviewMonth,
      output_quality: body.output_quality,
      attendance: body.attendance,
      teamwork: body.teamwork,
      comment,
      reviewer_name: reviewerName,
    };

    const { data, error } = await supabase
      .from("performance_reviews")
      .upsert(payload, { onConflict: "employee_id,review_month" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ review: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save review.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
