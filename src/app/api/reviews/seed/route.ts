import { NextResponse } from "next/server";
import { buildSeedReviews } from "@/lib/seed-data";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function POST() {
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

  const seedRows = buildSeedReviews();

  const { data, error } = await supabase
    .from("performance_reviews")
    .upsert(seedRows, {
      onConflict: "employee_id,review_month",
      ignoreDuplicates: true,
    })
    .select("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    seededCount: data?.length ?? 0,
    totalPrepared: seedRows.length,
    message: "Seeded Crystal Group 20-employee review history to Supabase.",
  });
}
