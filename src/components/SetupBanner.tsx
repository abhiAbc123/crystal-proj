"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  KeyRound,
  Sparkles,
  X,
} from "lucide-react";

export interface HealthStatus {
  supabaseConfigured: boolean;
  dbConnected: boolean;
  dbError: string | null;
  reviewCount: number;
  aiConfigured: boolean;
  aiProvider: string | null;
  aiModel: string | null;
}

export interface SessionAiKey {
  provider: "gemini" | "groq";
  apiKey: string;
}

export function SetupBanner({
  health,
  mode = "all",
  sessionAiKey,
  onSaveSessionAiKey,
  onClearSessionAiKey,
}: {
  health: HealthStatus | null;
  mode?: "all" | "db_only" | "ai_only";
  sessionAiKey?: SessionAiKey | null;
  onSaveSessionAiKey?: (val: SessionAiKey) => void;
  onClearSessionAiKey?: () => void;
}) {
  const [provider, setProvider] = useState<"gemini" | "groq">(
    sessionAiKey?.provider ?? "gemini"
  );
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [dismissed, setDismissed] = useState(false);

  if (!health || dismissed) return null;

  const needsSupabase = !health.supabaseConfigured || !health.dbConnected;
  const effectiveAiReady = health.aiConfigured || Boolean(sessionAiKey?.apiKey);
  const needsAi = !effectiveAiReady;

  const showSupabase = mode !== "ai_only" && needsSupabase;
  const showAi = mode !== "db_only" && needsAi;

  if (!showSupabase && !showAi) {
    return null;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed || !onSaveSessionAiKey) return;
    onSaveSessionAiKey({ provider, apiKey: trimmed });
    setApiKeyInput("");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
              health.dbConnected
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {health.dbConnected
              ? `Supabase Connected (${health.reviewCount} reviews)`
              : health.supabaseConfigured
                ? "Supabase Table Missing"
                : "Supabase Not Configured"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
              effectiveAiReady
                ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {health.aiConfigured
              ? `AI Ready (${health.aiProvider} · ${health.aiModel})`
              : sessionAiKey?.apiKey
                ? `AI Ready (${
                    sessionAiKey.provider === "gemini" ? "Google Gemini" : "Groq"
                  } · session key)`
                : "Free AI Key Needed"}
          </span>

          {sessionAiKey?.apiKey && !health.aiConfigured && onClearSessionAiKey && (
            <button
              type="button"
              onClick={onClearSessionAiKey}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 hover:bg-slate-100"
            >
              <X className="h-3 w-3" />
              Clear session key
            </button>
          )}
        </div>

        {!needsSupabase && !needsAi ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            All systems operational
          </span>
        ) : (
          !needsSupabase && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss AI setup notice"
              title="Dismiss"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {(showSupabase || showAi) && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="w-full space-y-2">
              <p className="font-semibold">
                {showSupabase
                  ? "Database setup needed for live Supabase persistence"
                  : "Connect a Free AI API key to enable AI Copilot, Team Pulse, and Growth Takeaways"}
              </p>

              {showSupabase && (
                <p>
                  <strong>Supabase:</strong>{" "}
                  {health.dbError
                    ? `Database check returned "${health.dbError}". Run `
                    : "Add "}
                  {!health.supabaseConfigured && (
                    <>
                      <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                        NEXT_PUBLIC_SUPABASE_URL
                      </code>{" "}
                      and{" "}
                      <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                        NEXT_PUBLIC_SUPABASE_ANON_KEY
                      </code>{" "}
                      to{" "}
                      <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                        .env.local
                      </code>
                      , then run{" "}
                    </>
                  )}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    supabase/schema.sql
                  </code>{" "}
                  in your Supabase SQL Editor.
                </p>
              )}

              {showAi && (
                <div className="space-y-2">
                  <p>
                    Get a free key from{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold underline hover:text-amber-800"
                    >
                      Google AI Studio (Gemini)
                    </a>{" "}
                    or{" "}
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold underline hover:text-amber-800"
                    >
                      Groq Console
                    </a>
                    , then add{" "}
                    <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                      GEMINI_API_KEY
                    </code>{" "}
                    to your hosting Environment Variables (e.g. Vercel →
                    Settings → Environment Variables + Redeploy) or{" "}
                    <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                      .env.local
                    </code>
                    , or paste it here for this session:
                  </p>

                  {onSaveSessionAiKey && (
                    <form
                      onSubmit={handleSave}
                      className="flex flex-wrap items-center gap-2 pt-0.5"
                    >
                      <select
                        value={provider}
                        onChange={(e) =>
                          setProvider(e.target.value as "gemini" | "groq")
                        }
                        className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-sky-500 focus:outline-none"
                      >
                        <option value="gemini">Google Gemini (Free)</option>
                        <option value="groq">Groq (Free)</option>
                      </select>

                      <div className="relative min-w-[220px] flex-1">
                        <KeyRound className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder={
                            provider === "gemini"
                              ? "Paste AQ... or AIza... Gemini API key"
                              : "Paste gsk_... Groq API key"
                          }
                          className="w-full rounded-lg border border-amber-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!apiKeyInput.trim()}
                        className="cursor-pointer rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#173b5e] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Connect AI Key
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
