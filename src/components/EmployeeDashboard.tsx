"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  MapPin,
  MessageSquareText,
  Search,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { getEmployeeById } from "@/lib/employees";
import {
  AuthUser,
  EmployeeGrowthResult,
  PerformanceReview,
} from "@/lib/types";
import { HealthStatus, SessionAiKey, SetupBanner } from "./SetupBanner";

const MONTH_NAMES: Record<string, string> = {
  "01": "January",
  "02": "February",
  "03": "March",
  "04": "April",
  "05": "May",
  "06": "June",
  "07": "July",
  "08": "August",
  "09": "September",
  "10": "October",
  "11": "November",
  "12": "December",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split("-");
  return `${MONTH_NAMES[month] ?? month} ${year}`;
}

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function scoreColorClass(score: number): string {
  if (score >= 4.25) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (score >= 3.25) return "bg-sky-50 text-sky-700 ring-sky-200";
  if (score >= 2.5) return "bg-amber-50 text-amber-800 ring-amber-200";
  return "bg-rose-50 text-rose-700 ring-rose-200";
}

function barColorClass(score: number): string {
  if (score >= 4.25) return "bg-emerald-500";
  if (score >= 3.25) return "bg-sky-500";
  if (score >= 2.5) return "bg-amber-500";
  return "bg-rose-500";
}

function scoreRingStroke(score: number): string {
  if (score >= 4.25) return "#10b981";
  if (score >= 3.25) return "#0284c7";
  if (score >= 2.5) return "#f59e0b";
  return "#e11d48";
}

function CircularScoreRing({
  value,
  max = 5,
  size = 54,
  strokeWidth = 5,
  color = "#0284c7",
  label,
}: {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const offset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <span className="absolute text-xs font-bold text-slate-900">{label}</span>
    </div>
  );
}

export function EmployeeDashboard({
  user,
  reviews,
  loadingReviews,
  health,
  sessionAiKey,
  onSaveSessionAiKey,
  onClearSessionAiKey,
}: {
  user: AuthUser;
  reviews: PerformanceReview[];
  loadingReviews: boolean;
  health: HealthStatus | null;
  sessionAiKey?: SessionAiKey | null;
  onSaveSessionAiKey?: (val: SessionAiKey) => void;
  onClearSessionAiKey?: () => void;
}) {
  const employee = getEmployeeById(user.id);
  const [chartMode, setChartMode] = useState<"overall" | "dimensions">(
    "overall"
  );
  const [selectedMonthFilter, setSelectedMonthFilter] = useState<string | null>(
    null
  );
  const [timelineSearch, setTimelineSearch] = useState("");
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [growth, setGrowth] = useState<EmployeeGrowthResult | null>(null);
  const [showGrowthKeyPrompt, setShowGrowthKeyPrompt] = useState(false);

  const myReviewsDesc = useMemo(() => {
    return reviews
      .filter((r) => r.employee_id === user.id)
      .sort((a, b) => b.review_month.localeCompare(a.review_month));
  }, [reviews, user.id]);

  const myReviewsAsc = useMemo(() => {
    return [...myReviewsDesc].sort((a, b) =>
      a.review_month.localeCompare(b.review_month)
    );
  }, [myReviewsDesc]);

  const stats = useMemo(() => {
    if (myReviewsDesc.length === 0) return null;
    const latest = myReviewsDesc[0];
    const prev = myReviewsDesc[1];
    const count = myReviewsDesc.length;
    const avgOverall =
      myReviewsDesc.reduce((sum, r) => sum + Number(r.score), 0) / count;
    const avgQuality =
      myReviewsDesc.reduce((sum, r) => sum + r.output_quality, 0) / count;
    const avgAttendance =
      myReviewsDesc.reduce((sum, r) => sum + r.attendance, 0) / count;
    const avgTeamwork =
      myReviewsDesc.reduce((sum, r) => sum + r.teamwork, 0) / count;
    const delta = prev ? Number(latest.score) - Number(prev.score) : null;

    return {
      latest,
      delta,
      avgOverall,
      avgQuality,
      avgAttendance,
      avgTeamwork,
    };
  }, [myReviewsDesc]);

  const filteredTimelineReviews = useMemo(() => {
    const q = timelineSearch.trim().toLowerCase();
    return myReviewsDesc.filter((r) => {
      if (selectedMonthFilter && r.review_month !== selectedMonthFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.comment.toLowerCase().includes(q) ||
        r.reviewer_name.toLowerCase().includes(q) ||
        formatMonthLabel(r.review_month).toLowerCase().includes(q)
      );
    });
  }, [myReviewsDesc, selectedMonthFilter, timelineSearch]);

  const handleGenerateGrowth = async (overrideKey?: SessionAiKey) => {
    setGenerating(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/employee-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: user.id,
          aiOverride: overrideKey ?? sessionAiKey ?? undefined,
        }),
      });
      const data = (await res.json()) as EmployeeGrowthResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(
          data.error || "Failed to generate growth takeaways."
        );
      }
      setGrowth(data);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Failed to generate growth takeaways."
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-6">
      <SetupBanner
        health={health}
        mode="db_only"
        sessionAiKey={sessionAiKey}
        onSaveSessionAiKey={onSaveSessionAiKey}
        onClearSessionAiKey={onClearSessionAiKey}
      />

      {/* Profile Summary + Monthly Score Trajectory Bar Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Profile + Dimension Averages Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-sky-50/40 to-white p-5 shadow-xs sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1B3B] text-base font-bold text-white shadow-sm">
                {employee?.avatarInitials ?? getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                  {user.name}
                </h2>
                <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                  {user.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-[#1D4ED8] ring-1 ring-blue-200/70">
                    {user.department}
                  </span>
                  {employee && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {employee.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dimension Breakdown Bars */}
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Dimension Averages
                </p>
                <span className="text-[11px] font-medium text-slate-400">
                  Out of 5.0
                </span>
              </div>

              {[
                {
                  label: "Output Quality",
                  val: stats?.avgQuality ?? 0,
                  icon: <Target className="h-3.5 w-3.5 text-[#0B1B3B]" />,
                  barColor: "bg-[#0B1B3B]",
                },
                {
                  label: "Attendance",
                  val: stats?.avgAttendance ?? 0,
                  icon: <Clock className="h-3.5 w-3.5 text-sky-600" />,
                  barColor: "bg-sky-500",
                },
                {
                  label: "Teamwork",
                  val: stats?.avgTeamwork ?? 0,
                  icon: <Users className="h-3.5 w-3.5 text-emerald-600" />,
                  barColor: "bg-emerald-500",
                },
              ].map((dim) => (
                <div key={dim.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      {dim.icon}
                      {dim.label}
                    </span>
                    <span className="font-bold text-slate-900">
                      {stats ? dim.val.toFixed(1) : "—"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${dim.barColor}`}
                      style={{ width: `${(dim.val / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Score KPI Tiles */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Latest Score
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {stats ? Number(stats.latest.score).toFixed(2) : "—"}
                </span>
                {stats?.delta !== null &&
                  stats?.delta !== undefined &&
                  Math.abs(stats.delta) >= 0.05 && (
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                        stats.delta > 0 ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {stats.delta > 0 ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      {stats.delta > 0 ? "+" : ""}
                      {stats.delta.toFixed(2)}
                    </span>
                  )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {stats
                  ? formatMonthLabel(stats.latest.review_month)
                  : "No reviews yet"}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  All-Time Avg
                </p>
                <p className="mt-1 text-2xl font-bold text-[#0B1B3B]">
                  {stats ? stats.avgOverall.toFixed(2) : "—"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {myReviewsDesc.length} month
                  {myReviewsDesc.length === 1 ? "" : "s"}
                </p>
              </div>
              <CircularScoreRing
                value={stats?.avgOverall ?? 0}
                size={48}
                strokeWidth={5}
                color={scoreRingStroke(stats?.avgOverall ?? 0)}
                label={stats ? stats.avgOverall.toFixed(1) : "—"}
              />
            </div>
          </div>
        </div>

        {/* Monthly Score Trajectory Bar Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Monthly Score Trajectory
              </h3>
              <p className="text-xs text-slate-500">
                Scale 0–5 across Output Quality, Attendance, and Teamwork (click
                a bar to filter timeline)
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setChartMode("overall")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  chartMode === "overall"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Overall
              </button>
              <button
                type="button"
                onClick={() => setChartMode("dimensions")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  chartMode === "dimensions"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                By Dimension
              </button>
            </div>
          </div>

          {loadingReviews ? (
            <div className="flex h-56 items-center justify-center text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading score history from Supabase...
            </div>
          ) : myReviewsAsc.length === 0 ? (
            <div className="mt-6 flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No monthly check-ins recorded yet for {user.name}. Once your
              manager submits a review, your score chart and timeline will
              appear here.
            </div>
          ) : (
            <div className="mt-7 overflow-x-auto pb-1">
              <div
                className={
                  myReviewsAsc.length > 5
                    ? "min-w-[460px]"
                    : "min-w-[300px]"
                }
              >
                {/* Bar Chart Plot Area */}
                <div className="flex gap-3">
                  {/* Y-Axis Labels */}
                  <div className="flex h-48 flex-col justify-between text-right text-[11px] font-medium text-slate-400 select-none">
                    <span>5</span>
                    <span>4</span>
                    <span>3</span>
                    <span>2</span>
                    <span>1</span>
                    <span>0</span>
                  </div>

                  {/* Grid + Bars */}
                  <div className="relative flex-1">
                    {/* Horizontal Gridlines */}
                    <div className="pointer-events-none absolute inset-0 flex h-48 flex-col justify-between">
                      {[5, 4, 3, 2, 1, 0].map((tick) => (
                        <div
                          key={tick}
                          className={`w-full border-b ${
                            tick === 0
                              ? "border-slate-300"
                              : "border-dashed border-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Bars Row */}
                    <div className="relative z-10 flex h-48 items-end justify-around gap-2 px-2">
                      {myReviewsAsc.map((r) => {
                        const numericScore = Number(r.score);
                        const overallHeightPct = Math.min(
                          100,
                          Math.max(2, (numericScore / 5) * 100)
                        );
                        const isActiveMonth =
                          selectedMonthFilter === r.review_month;

                        if (chartMode === "overall") {
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() =>
                                setSelectedMonthFilter((prev) =>
                                  prev === r.review_month
                                    ? null
                                    : r.review_month
                                )
                              }
                              className="group flex h-full flex-1 cursor-pointer items-end justify-center"
                            >
                              <div
                                title={`${r.review_month}: Overall ${numericScore.toFixed(
                                  2
                                )}/5 — click to filter timeline`}
                                className={`relative w-10 rounded-t-lg shadow-2xs transition-all group-hover:-translate-y-0.5 group-hover:opacity-95 sm:w-14 ${barColorClass(
                                  numericScore
                                )} ${
                                  isActiveMonth
                                    ? "ring-2 ring-[#0B1B3B] ring-offset-2"
                                    : ""
                                }`}
                                style={{ height: `${overallHeightPct}%` }}
                              >
                                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold text-slate-800">
                                  {numericScore.toFixed(2)}
                                </span>
                              </div>
                            </button>
                          );
                        }

                        const dims = [
                          {
                            key: "Q",
                            label: "Output Quality",
                            val: r.output_quality,
                            color: "bg-[#0B1B3B]",
                          },
                          {
                            key: "A",
                            label: "Attendance",
                            val: r.attendance,
                            color: "bg-sky-500",
                          },
                          {
                            key: "T",
                            label: "Teamwork",
                            val: r.teamwork,
                            color: "bg-emerald-500",
                          },
                        ];

                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              setSelectedMonthFilter((prev) =>
                                prev === r.review_month ? null : r.review_month
                              )
                            }
                            className={`flex h-full flex-1 cursor-pointer items-end justify-center gap-1.5 rounded-t-lg px-1 transition sm:gap-2 ${
                              isActiveMonth
                                ? "bg-sky-50/70"
                                : "hover:bg-slate-50/60"
                            }`}
                          >
                            {dims.map((d) => {
                              const hPct = Math.min(
                                100,
                                Math.max(4, (d.val / 5) * 100)
                              );
                              return (
                                <div
                                  key={d.key}
                                  title={`${r.review_month} ${d.label}: ${d.val}/5`}
                                  className={`relative w-3.5 rounded-t-md transition-all hover:opacity-85 sm:w-4.5 ${d.color}`}
                                  style={{ height: `${hPct}%` }}
                                >
                                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-slate-700">
                                    {d.val}
                                  </span>
                                </div>
                              );
                            })}
                          </button>
                        );
                      })}
                    </div>

                    {/* X-Axis Labels */}
                    <div className="mt-2 flex justify-around gap-2 px-2">
                      {myReviewsAsc.map((r) => {
                        const isActiveMonth =
                          selectedMonthFilter === r.review_month;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              setSelectedMonthFilter((prev) =>
                                prev === r.review_month ? null : r.review_month
                              )
                            }
                            className={`flex-1 cursor-pointer rounded-md py-1 text-center transition ${
                              isActiveMonth
                                ? "bg-sky-50 ring-1 ring-sky-200"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <p className="text-[11px] font-semibold text-slate-700 sm:text-xs">
                              {r.review_month}
                            </p>
                            <p className="whitespace-nowrap text-[9px] text-slate-400 sm:text-[10px]">
                              Q:{r.output_quality} · A:{r.attendance} · T:
                              {r.teamwork}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-3 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 sm:gap-4">
                  {chartMode === "overall" ? (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                        4.25–5.00 Strong
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                        3.25–4.24 Solid
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                        2.50–3.24 Watch
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                        &lt;2.50 Support Needed
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#0B1B3B]" />
                        Output Quality
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                        Attendance
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                        Teamwork
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Personal Growth Takeaways Spotlight */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="relative flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#0B1B3B] via-[#122D61] to-[#1D4ED8] p-5 text-white sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-400/20 blur-2xl" />
          <div className="relative flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sky-200 ring-1 ring-white/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                AI Personal Growth Takeaways
              </h3>
              <p className="mt-0.5 text-xs text-sky-100/85">
                Turns your monthly check-in history into clear strengths, focus
                areas, and a concrete 30-day goal.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleGenerateGrowth()}
            disabled={generating || myReviewsDesc.length === 0}
            className="relative inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1B3B] shadow-sm transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
            )}
            <span>
              {generating
                ? "Synthesizing Your Timeline..."
                : "Generate Growth Takeaways"}
            </span>
          </button>
        </div>

        {aiError && (
          <div className="m-5 space-y-3">
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aiError}</span>
            </div>
            <SetupBanner
              health={health}
              mode="ai_only"
              sessionAiKey={sessionAiKey}
              onSaveSessionAiKey={(val) => {
                onSaveSessionAiKey?.(val);
                setAiError(null);
                void handleGenerateGrowth(val);
              }}
              onClearSessionAiKey={onClearSessionAiKey}
            />
          </div>
        )}

        {growth && (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm leading-relaxed text-slate-800">
                {growth.overallTrajectory}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Powered by {growth.provider} ({growth.model})
                </span>
                {growth.isFallback && (
                  <button
                    type="button"
                    onClick={() => setShowGrowthKeyPrompt((prev) => !prev)}
                    className="cursor-pointer rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-200"
                  >
                    {showGrowthKeyPrompt
                      ? "Hide Key Setup"
                      : "Connect Gemini Key"}
                  </button>
                )}
              </div>
            </div>

            {growth.isFallback && showGrowthKeyPrompt && (
              <SetupBanner
                health={health}
                mode="ai_only"
                sessionAiKey={sessionAiKey}
                onSaveSessionAiKey={(val) => {
                  onSaveSessionAiKey?.(val);
                  setShowGrowthKeyPrompt(false);
                  setAiError(null);
                  void handleGenerateGrowth(val);
                }}
                onClearSessionAiKey={onClearSessionAiKey}
              />
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Key Strengths
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                  {growth.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Compass className="h-3.5 w-3.5 text-amber-600" />
                  Focus Areas
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                  {growth.focusAreas.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  <Target className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  Next 30-Day Goal
                </h4>
                <p className="mt-2.5 text-xs leading-relaxed font-medium text-slate-800">
                  {growth.thirtyDayGoal}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Timeline */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Performance Check-in Timeline
            </h3>
            <p className="text-xs text-slate-500">
              Click any bar above to filter by month, or search manager feedback
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {selectedMonthFilter && (
              <button
                type="button"
                onClick={() => setSelectedMonthFilter(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] ring-1 ring-blue-200 transition hover:bg-blue-100"
              >
                <span>Month: {selectedMonthFilter}</span>
                <X className="h-3 w-3" />
              </button>
            )}

            <div className="relative flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={timelineSearch}
                onChange={(e) => setTimelineSearch(e.target.value)}
                placeholder="Search feedback..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-52"
              />
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {filteredTimelineReviews.length} check-in
              {filteredTimelineReviews.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {filteredTimelineReviews.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            {myReviewsDesc.length === 0
              ? `No reviews found for ${user.name} yet.`
              : "No timeline entries match your current month or search filter."}
          </div>
        ) : (
          <div className="relative mt-6 space-y-6 before:absolute before:bottom-2 before:left-3.5 before:top-2 before:w-0.5 before:bg-slate-200 sm:before:left-4">
            {filteredTimelineReviews.map((review) => {
              const score = Number(review.score);
              return (
                <div key={review.id} className="relative pl-9 sm:pl-11">
                  <div className="absolute left-1 top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0B1B3B] shadow-xs sm:left-1.5">
                    <div
                      className={`h-2 w-2 rounded-full ${barColorClass(score)}`}
                    />
                  </div>

                  <div className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-xs sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1B3B] px-2.5 py-1 text-xs font-semibold text-white">
                          <Calendar className="h-3.5 w-3.5 text-sky-300" />
                          {formatMonthLabel(review.review_month)}
                        </span>
                        <span className="text-xs text-slate-500">
                          Reviewed by{" "}
                          <strong className="text-slate-700">
                            {review.reviewer_name}
                          </strong>
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${scoreColorClass(
                          score
                        )}`}
                      >
                        Overall {score.toFixed(2)} / 5.00
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                        Output Quality:{" "}
                        <strong className="text-slate-900">
                          {review.output_quality}/5
                        </strong>
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                        Attendance:{" "}
                        <strong className="text-slate-900">
                          {review.attendance}/5
                        </strong>
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                        Teamwork:{" "}
                        <strong className="text-slate-900">
                          {review.teamwork}/5
                        </strong>
                      </span>
                    </div>

                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <p className="text-sm leading-relaxed text-slate-700">
                        {review.comment}
                      </p>
                    </div>

                    <p className="mt-2.5 text-right text-[11px] text-slate-400">
                      Persisted timestamp: {formatTimestamp(review.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
