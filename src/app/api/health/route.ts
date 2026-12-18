import { connection, NextResponse } from "next/server";
import { getAiConfigStatus } from "@/lib/ai";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  await connection();
  const supabaseConfigured = isSupabaseConfigured();
  const ai = getAiConfigStatus();

  let dbConnected = false;
  let dbError: string | null = null;
  let reviewCount = 0;

  if (supabaseConfigured) {
    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { count, error } = await supabase
        .from("performance_reviews")
        .select("id", { count: "exact", head: true });

      if (error) {
        dbError = error.message;
      } else {
        dbConnected = true;
        reviewCount = count ?? 0;
      }
    }
  }

  return NextResponse.json({
    supabaseConfigured,
    dbConnected,
    dbError,
    reviewCount,
    aiConfigured: ai.configured,
    aiProvider: ai.provider,
    aiModel: ai.model,
  });
}
