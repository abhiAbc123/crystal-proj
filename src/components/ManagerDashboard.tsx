"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Award,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Eye,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  MoreHorizontal,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { EMPLOYEES } from "@/lib/employees";
import {
  AuthUser,
  PerformanceReview,
  RefinedCommentResult,
  TeamInsightsResult,
} from "@/lib/types";
import { CrystalLogo } from "./CrystalLogo";
import { HealthStatus, SessionAiKey, SetupBanner } from "./SetupBanner";

type SidebarNavId =
  | "dashboard"
  | "employees"
  | "reviews"
  | "reports"
  | "ai_coach"
  | "feedback_assistant";

type SortColumn =
  | "employee"
  | "department"
  | "last_review"
  | "score"
  | "trend"
  | "status";

const REVIEW_MONTHS = [
  { value: "2026-12", label: "Dec 2026", fullLabel: "December 2026" },
  { value: "2026-11", label: "Nov 2026", fullLabel: "November 2026" },
  { value: "2026-10", label: "Oct 2026", fullLabel: "October 2026" },
  { value: "2026-09", label: "Sep 2026", fullLabel: "September 2026" },
];

const SCORE_LABELS: Record<number, string> = {
  1: "Needs Urgent Support",
  2: "Below Expectations",
  3: "Meets Expectations",
  4: "Exceeds Expectations",
  5: "Exceptional",
};

const AVATAR_PALETTES = [
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
];

const DRAFT_STARTERS = [
  {
    label: "Strong SLA & handoffs",
    text: "Delivered cold-chain tasks reliably with clear shift handoff documentation and proactive SLA tracking.",
  },
  {
    label: "Attendance follow-up",
    text: "Solid technical output, though repeated late shift logins impacted morning staging—let's align on schedule support.",
  },
  {
    label: "Cross-team leadership",
    text: "Stepped up during peak dispatch surges to back up neighboring hubs and mentor newer technicians.",
  },
];

function formatMonthShort(ym: string): string {
  const found = REVIEW_MONTHS.find((m) => m.value === ym);
  return found ? found.label : ym;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function scoreBadgeClass(score: number): string {
  if (score >= 4.25) return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (score >= 3.25) return "bg-sky-50 text-sky-700 ring-sky-200";
  if (score >= 2.5) return "bg-amber-50 text-amber-800 ring-amber-200";
  return "bg-rose-50 text-rose-700 ring-rose-200";
}

function scoreRingStroke(score: number): string {
  if (score >= 4.25) return "#10b981";
  if (score >= 3.25) return "#1d4ed8";
  if (score >= 2.5) return "#f59e0b";
  return "#e11d48";
}

function activeRatingButtonClass(num: number): string {
  if (num === 5)
    return "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/20";
  if (num === 4)
    return "bg-[#1D4ED8] text-white shadow-sm ring-2 ring-[#1D4ED8]/20";
  if (num === 3)
    return "bg-sky-600 text-white shadow-sm ring-2 ring-sky-600/20";
  if (num === 2)
    return "bg-amber-500 text-white shadow-sm ring-2 ring-amber-500/20";
  return "bg-rose-600 text-white shadow-sm ring-2 ring-rose-600/20";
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

function CircularProgress({
  value,
  max,
  size = 54,
  strokeWidth = 5,
  color = "#1d4ed8",
  label,
}: {
  value: number;
  max: number;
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

function ScoreSelector({
  icon,
  label,
  description,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-slate-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F2942]">
            {icon}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{label}</p>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${scoreBadgeClass(
            value
          )}`}
        >
          {value} · {SCORE_LABELS[value]}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`cursor-pointer rounded-xl py-2 text-sm font-bold transition ${
                active
                  ? activeRatingButtonClass(num)
                  : "border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ManagerDashboard({
  user,
  reviews,
  loadingReviews,
  health,
  sessionAiKey,
  onSaveSessionAiKey,
  onClearSessionAiKey,
  onRefreshReviews,
  onBack,
  onSignOut,
}: {
  user: AuthUser;
  reviews: PerformanceReview[];
  loadingReviews: boolean;
  health: HealthStatus | null;
  sessionAiKey?: SessionAiKey | null;
  onSaveSessionAiKey?: (val: SessionAiKey) => void;
  onClearSessionAiKey?: () => void;
  onRefreshReviews: () => Promise<void>;
  onBack: () => void;
  onSignOut: () => void;
}) {
  const [activeNav, setActiveNav] = useState<SidebarNavId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>("2026-12");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    EMPLOYEES[0].id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "reviewed"
  >("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");

  // Table sort & pagination
  const [sortCol, setSortCol] = useState<SortColumn>("employee");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [pageSize, setPageSize] = useState<number>(5);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Review form state
  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>("");

  // Submission & AI state
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [refinedResult, setRefinedResult] =
    useState<RefinedCommentResult | null>(null);

  const [analyzingTeam, setAnalyzingTeam] = useState(false);
  const [teamInsightsError, setTeamInsightsError] = useState<string | null>(
    null
  );
  const [teamInsights, setTeamInsights] = useState<TeamInsightsResult | null>(
    null
  );
  const [showTeamKeyPrompt, setShowTeamKeyPrompt] = useState(false);
  const [showRefineKeyPrompt, setShowRefineKeyPrompt] = useState(false);

  // Lookup maps
  const monthReviewsByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const allReviewsByEmp = useMemo(() => {
    const map = new Map<string, PerformanceReview[]>();
    for (const r of reviews) {
      const list = map.get(r.employee_id) ?? [];
      list.push(r);
      map.set(r.employee_id, list);
    }
    for (const [k, list] of map.entries()) {
      list.sort((a, b) => b.review_month.localeCompare(a.review_month));
      map.set(k, list);
    }
    return map;
  }, [reviews]);

  const departments = useMemo(
    () => Array.from(new Set(EMPLOYEES.map((e) => e.department))),
    []
  );

  const selectedEmployee = useMemo(
    () => EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? EMPLOYEES[0],
    [selectedEmployeeId]
  );

  const existingReviewForSelection = monthReviewsByEmp.get(selectedEmployee.id);

  // Form sync
  const loadFormForEmployeeAndMonth = (empId: string, month: string) => {
    const existing = reviews.find(
      (r) => r.employee_id === empId && r.review_month === month
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment("");
    }
    setRefinedResult(null);
    setRefineError(null);
    setSubmitMessage(null);
  };

  const handleOpenReviewStudio = (
    empId: string,
    targetTab: "reviews" | "feedback_assistant" = "reviews"
  ) => {
    setSelectedEmployeeId(empId);
    loadFormForEmployeeAndMonth(empId, selectedMonth);
    setActiveNav(targetTab);
    setMobileMenuOpen(false);
  };

  const handleSelectMonth = (month: string) => {
    setSelectedMonth(month);
    setCurrentPage(1);
    loadFormForEmployeeAndMonth(selectedEmployeeId, month);
  };

  // Enriched rows for the main table
  const tableRows = useMemo(() => {
    return EMPLOYEES.map((emp, idx) => {
      const currReview = monthReviewsByEmp.get(emp.id) ?? null;
      const history = allReviewsByEmp.get(emp.id) ?? [];
      const latestAnyReview = history[0] ?? null;
      const prevReview =
        history.find((h) => h.review_month < selectedMonth) ?? null;

      const delta =
        currReview && prevReview
          ? Number(currReview.score) - Number(prevReview.score)
          : null;

      return {
        emp,
        avatarStyle: AVATAR_PALETTES[idx % AVATAR_PALETTES.length],
        currReview,
        lastReviewMonth: currReview
          ? currReview.review_month
          : latestAnyReview?.review_month ?? null,
        score: currReview ? Number(currReview.score) : null,
        delta,
        status: currReview ? ("completed" as const) : ("pending" as const),
      };
    });
  }, [monthReviewsByEmp, allReviewsByEmp, selectedMonth]);

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = tableRows.filter((row) => {
      if (
        departmentFilter !== "all" &&
        row.emp.department !== departmentFilter
      ) {
        return false;
      }
      if (statusFilter === "pending" && row.status !== "pending") return false;
      if (statusFilter === "reviewed" && row.status !== "completed") {
        return false;
      }
      if (!q) return true;
      return (
        row.emp.name.toLowerCase().includes(q) ||
        row.emp.id.toLowerCase().includes(q) ||
        row.emp.department.toLowerCase().includes(q) ||
        row.emp.location.toLowerCase().includes(q) ||
        row.emp.roleTitle.toLowerCase().includes(q)
      );
    });

    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortCol === "employee") {
        return a.emp.name.localeCompare(b.emp.name) * dir;
      }
      if (sortCol === "department") {
        return a.emp.department.localeCompare(b.emp.department) * dir;
      }
      if (sortCol === "last_review") {
        return (
          (a.lastReviewMonth ?? "").localeCompare(b.lastReviewMonth ?? "") *
          dir
        );
      }
      if (sortCol === "score") {
        const sa = a.score ?? -1;
        const sb = b.score ?? -1;
        return (sa - sb) * dir;
      }
      if (sortCol === "trend") {
        const ta = a.delta ?? -99;
        const tb = b.delta ?? -99;
        return (ta - tb) * dir;
      }
      return a.status.localeCompare(b.status) * dir;
    });
  }, [
    tableRows,
    departmentFilter,
    statusFilter,
    searchQuery,
    sortCol,
    sortDir,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedRows.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedRows.slice(start, start + pageSize);
  }, [filteredAndSortedRows, safePage, pageSize]);

  const reviewedCount = monthReviewsByEmp.size;
  const pendingCount = EMPLOYEES.length - reviewedCount;
  const completionPct = Math.round((reviewedCount / EMPLOYEES.length) * 100);

  // Department Performance metrics for selected month
  const departmentMetrics = useMemo(() => {
    return departments.map((dept) => {
      const deptEmps = EMPLOYEES.filter((e) => e.department === dept);
      const deptReviews = deptEmps
        .map((e) => monthReviewsByEmp.get(e.id))
        .filter((r): r is PerformanceReview => Boolean(r));
      const avg =
        deptReviews.length > 0
          ? deptReviews.reduce((acc, r) => acc + Number(r.score), 0) /
            deptReviews.length
          : null;
      return {
        department: dept,
        totalEmployees: deptEmps.length,
        reviewedCount: deptReviews.length,
        avgScore: avg,
      };
    });
  }, [departments, monthReviewsByEmp]);

  const cycleMetrics = useMemo(() => {
    const list = Array.from(monthReviewsByEmp.values());
    if (list.length === 0) {
      return {
        avgScore: null,
        avgQuality: 0,
        avgAttendance: 0,
        avgTeamwork: 0,
      };
    }
    const n = list.length;
    return {
      avgScore: list.reduce((acc, item) => acc + Number(item.score), 0) / n,
      avgQuality: list.reduce((acc, item) => acc + item.output_quality, 0) / n,
      avgAttendance: list.reduce((acc, item) => acc + item.attendance, 0) / n,
      avgTeamwork: list.reduce((acc, item) => acc + item.teamwork, 0) / n,
    };
  }, [monthReviewsByEmp]);

  const liveAvgNum = (outputQuality + attendance + teamwork) / 3;
  const liveAvgPreview = liveAvgNum.toFixed(2);

  const selectedHistoryAsc = useMemo(() => {
    const history = allReviewsByEmp.get(selectedEmployee.id) ?? [];
    return [...history].sort((a, b) =>
      a.review_month.localeCompare(b.review_month)
    );
  }, [allReviewsByEmp, selectedEmployee.id]);

  const toggleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: selectedEmployee.id,
          review_month: selectedMonth,
          output_quality: outputQuality,
          attendance,
          teamwork,
          comment,
          reviewer_name: user.name,
        }),
      });

      const data = (await res.json()) as {
        review?: PerformanceReview;
        error?: string;
      };

      if (!res.ok || !data.review) {
        throw new Error(data.error || "Failed to submit review.");
      }

      await onRefreshReviews();
      setSubmitMessage({
        type: "success",
        text: `Saved ${selectedEmployee.name}'s ${selectedMonth} check-in (Score ${Number(
          data.review.score
        ).toFixed(2)}/5) to Supabase at ${formatTimestamp(
          data.review.created_at
        )}.`,
      });
    } catch (err) {
      setSubmitMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save review.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefineComment = async (overrideKey?: SessionAiKey) => {
    setRefining(true);
    setRefineError(null);
    try {
      const res = await fetch("/api/ai/refine-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee.id,
          employeeName: selectedEmployee.name,
          roleTitle: selectedEmployee.roleTitle,
          department: selectedEmployee.department,
          reviewMonth: selectedMonth,
          outputQuality,
          attendance,
          teamwork,
          draftComment: comment,
          aiOverride: overrideKey ?? sessionAiKey ?? undefined,
        }),
      });

      const data = (await res.json()) as RefinedCommentResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "AI refinement failed.");
      }
      setRefinedResult(data);
    } catch (err) {
      setRefineError(
        err instanceof Error ? err.message : "AI refinement failed."
      );
    } finally {
      setRefining(false);
    }
  };

  const handleAnalyzeTeam = async (overrideKey?: SessionAiKey) => {
    setAnalyzingTeam(true);
    setTeamInsightsError(null);
    try {
      const res = await fetch("/api/ai/team-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetMonth: selectedMonth,
          aiOverride: overrideKey ?? sessionAiKey ?? undefined,
        }),
      });
      const data = (await res.json()) as TeamInsightsResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze team trends.");
      }
      setTeamInsights(data);
    } catch (err) {
      setTeamInsightsError(
        err instanceof Error ? err.message : "Failed to analyze team trends."
      );
    } finally {
      setAnalyzingTeam(false);
    }
  };

  const handleSeedHistory = async () => {
    setSeeding(true);
    setSubmitMessage(null);
    try {
      const res = await fetch("/api/reviews/seed", { method: "POST" });
      const data = (await res.json()) as {
        message?: string;
        seededCount?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Seed failed.");
      }
      await onRefreshReviews();
      setSubmitMessage({
        type: "success",
        text: `${data.message ?? "Seeded history."} (${
          data.seededCount ?? 0
        } new rows inserted into Supabase).`,
      });
    } catch (err) {
      setSubmitMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Seed failed.",
      });
    } finally {
      setSeeding(false);
    }
  };

  const renderSortIcon = (col: SortColumn) => {
    if (sortCol !== col) {
      return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-blue-600" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-600" />
    );
  };

  const mainNavItems: Array<{
    id: SidebarNavId;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "employees",
      label: "Employees",
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: <PenLine className="h-4 w-4" />,
    },
    {
      id: "reports",
      label: "Reports & Insights",
      icon: <BarChart3 className="h-4 w-4" />,
    },
  ];

  const aiNavItems: Array<{
    id: SidebarNavId;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "ai_coach",
      label: "AI Performance Coach",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: "feedback_assistant",
      label: "Feedback Assistant",
      icon: <Wand2 className="h-4 w-4" />,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B1B3B] text-white">
      <div>
        {/* Top-left Back Arrow + Brand */}
        <div className="border-b border-white/10 px-4 py-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              title="Back to Workspaces"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <CrystalLogo className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-white">
                Crystal People
              </p>
              <p className="truncate text-[11px] text-slate-400">
                Performance Management
              </p>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1 px-3 py-4">
          {mainNavItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-5">
            <p className="px-3.5 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              AI Tools
            </p>
            <div className="space-y-1">
              {aiNavItems.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Bottom Profile + Log Out */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">Manager</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Log Out"
            aria-label="Log Out"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F6FA] text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-4 z-10 rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 flex flex-col gap-2.5 border-b border-slate-200/80 bg-white/95 px-3.5 py-2.5 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:flex-initial sm:gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search employees, hub, ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <select
              aria-label="Select Review Month"
              value={selectedMonth}
              onChange={(e) => handleSelectMonth(e.target.value)}
              className="min-w-0 flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:outline-none sm:flex-initial"
            >
              {REVIEW_MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.fullLabel} ({m.value})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSeedHistory}
              disabled={seeding}
              title="Seed sample multi-month reviews to Supabase"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5 text-slate-500" />
              )}
              <span className="hidden sm:inline">
                {seeding ? "Seeding..." : "Seed Demo"}
              </span>
            </button>
          </div>
        </header>

        <main className="animate-fade-up flex-1 space-y-5 p-3.5 sm:space-y-6 sm:p-6">
          <SetupBanner
            health={health}
            mode="db_only"
            sessionAiKey={sessionAiKey}
            onSaveSessionAiKey={onSaveSessionAiKey}
            onClearSessionAiKey={onClearSessionAiKey}
          />

          {/* ==================== DASHBOARD VIEW ==================== */}
          {activeNav === "dashboard" && (
            <>
              {/* Compact Executive KPI Strip */}
              <div className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition hover:border-slate-300 sm:p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Team Size
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-[#0B1B3B]">
                      <Users className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {EMPLOYEES.length}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {departments.length} departments
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-emerald-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Completed
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <p className="text-2xl font-bold text-slate-900">
                      {reviewedCount}
                    </p>
                    <span className="text-xs font-semibold text-emerald-600">
                      {completionPct}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {formatMonthShort(selectedMonth)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-amber-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Pending
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {pendingCount}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Awaiting check-in
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Cycle Average
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                      <Award className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <p className="text-2xl font-bold text-slate-900">
                      {cycleMetrics.avgScore !== null
                        ? cycleMetrics.avgScore.toFixed(2)
                        : "—"}
                    </p>
                    <span className="text-xs font-medium text-slate-400">
                      / 5
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {loadingReviews ? "Syncing..." : `${reviews.length} total rows`}
                  </p>
                </div>
              </div>

              {/* Main Tabbed Employee Reviews Table Card */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                {/* Tabs & Toolbar */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-3.5 pt-3 sm:px-5 lg:flex-row lg:items-center">
                  <div className="flex items-center gap-4 overflow-x-auto pb-0.5 sm:gap-5">
                    {(
                      [
                        {
                          id: "all",
                          label: "All Employees",
                          count: EMPLOYEES.length,
                        },
                        {
                          id: "pending",
                          label: "Pending Reviews",
                          count: pendingCount,
                        },
                        {
                          id: "reviewed",
                          label: "Completed",
                          count: reviewedCount,
                        },
                      ] as const
                    ).map((tab) => {
                      const active = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setStatusFilter(tab.id);
                            setCurrentPage(1);
                          }}
                          className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-xs font-semibold transition sm:text-sm ${
                            active
                              ? "border-[#1D4ED8] text-[#1D4ED8]"
                              : "border-transparent text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                              active
                                ? "bg-blue-50 text-[#1D4ED8]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex w-full flex-wrap items-center gap-2 pb-3 sm:gap-2.5 lg:w-auto">
                    <div className="relative min-w-0 flex-1 lg:flex-initial">
                      <Building2 className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <select
                        aria-label="Filter by Department"
                        value={departmentFilter}
                        onChange={(e) => {
                          setDepartmentFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-7 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none lg:w-auto"
                      >
                        <option value="all">All Departments</option>
                        {departments.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleOpenReviewStudio(selectedEmployee.id, "reviews")
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E40AF]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Write Review</span>
                    </button>
                  </div>
                </div>

                {/* Mobile Card List (< md) */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {paginatedRows.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-slate-500">
                      No employees match your current search or filters.
                    </div>
                  ) : (
                    paginatedRows.map((row) => {
                      const isCompleted = row.status === "completed";
                      return (
                        <div key={row.emp.id} className="space-y-3 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${row.avatarStyle}`}
                              >
                                {row.emp.avatarInitials}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {row.emp.name}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                  {row.emp.department} · {row.emp.location}
                                </p>
                              </div>
                            </div>

                            {isCompleted ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                                <CheckCircle2 className="h-3 w-3" />
                                Completed
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                                <Clock className="h-3 w-3" />
                                Pending
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                            <div>
                              <span className="text-slate-400">Score: </span>
                              <span className="font-bold text-slate-900">
                                {row.score !== null
                                  ? `${row.score.toFixed(2)} / 5`
                                  : "—"}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Last: </span>
                              <span className="font-medium text-slate-700">
                                {row.lastReviewMonth
                                  ? formatMonthShort(row.lastReviewMonth)
                                  : "—"}
                              </span>
                            </div>
                            <div>
                              {row.delta === null ? (
                                <span className="text-slate-400">—</span>
                              ) : Math.abs(row.delta) < 0.05 ? (
                                <span className="text-slate-500">Stable</span>
                              ) : row.delta > 0 ? (
                                <span className="font-semibold text-emerald-600">
                                  +{row.delta.toFixed(2)}
                                </span>
                              ) : (
                                <span className="font-semibold text-rose-600">
                                  {row.delta.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenReviewStudio(row.emp.id, "reviews")
                              }
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-[#1D4ED8]"
                            >
                              {isCompleted ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : (
                                <PenLine className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {isCompleted ? "View Review" : "Review"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenReviewStudio(
                                  row.emp.id,
                                  "feedback_assistant"
                                )
                              }
                              title="Open in AI Feedback Assistant"
                              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Data Table (md+) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                        <th className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("employee")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Employee</span>
                            {renderSortIcon("employee")}
                          </button>
                        </th>
                        <th className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("department")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Department</span>
                            {renderSortIcon("department")}
                          </button>
                        </th>
                        <th className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("last_review")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Last Review</span>
                            {renderSortIcon("last_review")}
                          </button>
                        </th>
                        <th className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("score")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Overall Score</span>
                            {renderSortIcon("score")}
                          </button>
                        </th>
                        <th className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("trend")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Trend</span>
                            {renderSortIcon("trend")}
                          </button>
                        </th>
                        <th className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleSort("status")}
                            className="inline-flex cursor-pointer items-center gap-1.5 hover:text-slate-900"
                          >
                            <span>Status</span>
                            {renderSortIcon("status")}
                          </button>
                        </th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {paginatedRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-10 text-center text-sm text-slate-500"
                          >
                            No employees match your current search or filters.
                          </td>
                        </tr>
                      ) : (
                        paginatedRows.map((row) => {
                          const isCompleted = row.status === "completed";
                          return (
                            <tr
                              key={row.emp.id}
                              className="transition hover:bg-slate-50/80"
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${row.avatarStyle}`}
                                  >
                                    {row.emp.avatarInitials}
                                  </div>
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOpenReviewStudio(
                                          row.emp.id,
                                          "reviews"
                                        )
                                      }
                                      className="cursor-pointer text-left text-sm font-semibold text-slate-900 hover:text-[#1D4ED8] hover:underline"
                                    >
                                      {row.emp.name}
                                    </button>
                                    <p className="text-[11px] text-slate-400">
                                      ID · {row.emp.id} · {row.emp.location}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                                {row.emp.department}
                              </td>

                              <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                                {row.lastReviewMonth
                                  ? formatMonthShort(row.lastReviewMonth)
                                  : "—"}
                              </td>

                              <td className="px-4 py-3.5">
                                {row.score !== null ? (
                                  <div className="w-20">
                                    <p className="text-xs font-bold text-slate-900">
                                      {row.score.toFixed(2)}{" "}
                                      <span className="font-normal text-slate-400">
                                        / 5
                                      </span>
                                    </p>
                                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                      <div
                                        className="h-full rounded-full bg-[#1D4ED8]"
                                        style={{
                                          width: `${(row.score / 5) * 100}%`,
                                        }}
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">
                                    —
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-3.5 text-xs font-semibold">
                                {row.delta === null ? (
                                  <span className="text-slate-400">—</span>
                                ) : Math.abs(row.delta) < 0.05 ? (
                                  <span className="text-slate-500">
                                    — Stable
                                  </span>
                                ) : row.delta > 0 ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-600">
                                    <TrendingUp className="h-3.5 w-3.5" />+
                                    {row.delta.toFixed(2)}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-rose-600">
                                    <TrendingDown className="h-3.5 w-3.5" />
                                    {row.delta.toFixed(2)}
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-3.5">
                                {isCompleted ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>Completed</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80">
                                    <Clock className="h-3.5 w-3.5" />
                                    <span>Pending</span>
                                  </span>
                                )}
                              </td>

                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenReviewStudio(
                                        row.emp.id,
                                        "reviews"
                                      )
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-[#1D4ED8]"
                                  >
                                    {isCompleted ? (
                                      <Eye className="h-3.5 w-3.5" />
                                    ) : (
                                      <PenLine className="h-3.5 w-3.5" />
                                    )}
                                    <span>
                                      {isCompleted ? "View Review" : "Review"}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenReviewStudio(
                                        row.emp.id,
                                        "feedback_assistant"
                                      )
                                    }
                                    title="Open in AI Feedback Assistant"
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-3.5 py-3.5 text-xs text-slate-500 sm:flex-row sm:px-5">
                  <span>
                    {filteredAndSortedRows.length === 0
                      ? "0 employees"
                      : `${(safePage - 1) * pageSize + 1}–${Math.min(
                          safePage * pageSize,
                          filteredAndSortedRows.length
                        )} of ${filteredAndSortedRows.length} employees`}
                  </span>

                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <select
                      aria-label="Rows per page"
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                    >
                      <option value={5}>5 per page</option>
                      <option value={10}>10 per page</option>
                      <option value={20}>20 per page</option>
                    </select>

                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        aria-label="Previous page"
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Previous</span>
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setCurrentPage(pageNum)}
                            className={`h-7 min-w-7 cursor-pointer rounded-lg px-2 font-semibold transition ${
                              safePage === pageNum
                                ? "bg-blue-50 text-[#1D4ED8] ring-1 ring-blue-200"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        aria-label="Next page"
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Department Performance Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    Department Performance
                  </h2>
                  <span className="text-xs text-slate-400">
                    Click a department to filter the roster above (
                    {formatMonthShort(selectedMonth)})
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {departmentMetrics.map((dept) => {
                    const active = departmentFilter === dept.department;
                    const pct =
                      dept.avgScore !== null ? (dept.avgScore / 5) * 100 : 0;
                    return (
                      <button
                        key={dept.department}
                        type="button"
                        onClick={() => {
                          setDepartmentFilter((prev) =>
                            prev === dept.department ? "all" : dept.department
                          );
                          setCurrentPage(1);
                        }}
                        className={`flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-2xs ${
                          active
                            ? "border-blue-300 bg-blue-50/70 ring-1 ring-blue-200"
                            : "border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold leading-snug text-slate-900">
                            {dept.department}
                          </p>
                          <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-900 ring-1 ring-slate-200/80">
                            {dept.avgScore !== null
                              ? dept.avgScore.toFixed(2)
                              : "—"}
                          </span>
                        </div>

                        <div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                            {dept.reviewedCount} of {dept.totalEmployees} reviewed
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ==================== EMPLOYEES DIRECTORY VIEW ==================== */}
          {activeNav === "employees" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Crystal Group Team Directory (20 Employees)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select any employee to score or inspect their{" "}
                    {formatMonthShort(selectedMonth)} check-in.
                  </p>
                </div>

                <select
                  aria-label="Filter directory by department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredAndSortedRows.map((row) => (
                  <div
                    key={row.emp.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${row.avatarStyle}`}
                          >
                            {row.emp.avatarInitials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {row.emp.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {row.emp.roleTitle}
                            </p>
                          </div>
                        </div>

                        {row.score !== null ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${scoreBadgeClass(
                              row.score
                            )}`}
                          >
                            {row.score.toFixed(2)}
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                            Pending
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                          {row.emp.department}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {row.emp.location}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleOpenReviewStudio(row.emp.id, "reviews")
                      }
                      className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1D4ED8]"
                    >
                      {row.currReview ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <PenLine className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {row.currReview
                          ? "View / Update Review"
                          : "Write Monthly Review"}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== REVIEWS & FEEDBACK ASSISTANT STUDIO ==================== */}
          {(activeNav === "reviews" || activeNav === "feedback_assistant") && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeNav === "feedback_assistant"
                      ? "AI Feedback Assistant & Review Studio"
                      : "Monthly Review & Coaching Studio"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Score 1–5 across Output Quality, Attendance, and Teamwork
                    and persist directly to Supabase.
                  </p>
                </div>

                <select
                  aria-label="Switch employee"
                  value={selectedEmployee.id}
                  onChange={(e) =>
                    handleOpenReviewStudio(
                      e.target.value,
                      activeNav === "feedback_assistant"
                        ? "feedback_assistant"
                        : "reviews"
                    )
                  }
                  className="w-full max-w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs focus:border-blue-500 focus:outline-none sm:w-auto"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.department} ({emp.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-blue-50/40 to-white p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1B3B] text-base font-bold text-white shadow-sm">
                        {selectedEmployee.avatarInitials}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl font-bold text-slate-900">
                            {selectedEmployee.name}
                          </h3>
                          {existingReviewForSelection && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed ({selectedMonth})
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">
                          {selectedEmployee.roleTitle} ·{" "}
                          {selectedEmployee.department} ·{" "}
                          {selectedEmployee.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
                      <CircularProgress
                        value={liveAvgNum}
                        max={5}
                        size={52}
                        strokeWidth={5}
                        color={scoreRingStroke(liveAvgNum)}
                        label={liveAvgPreview}
                      />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Composite
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          out of 5.00
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedHistoryAsc.length > 0 && (
                    <div className="mt-5 rounded-xl border border-slate-200/80 bg-white p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Persisted Score Trajectory (Click a month to load)
                        </p>
                        {!existingReviewForSelection && (
                          <button
                            type="button"
                            onClick={() => {
                              const latest =
                                selectedHistoryAsc[
                                  selectedHistoryAsc.length - 1
                                ];
                              if (latest) {
                                setOutputQuality(latest.output_quality);
                                setAttendance(latest.attendance);
                                setTeamwork(latest.teamwork);
                              }
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Copy last scores</span>
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {selectedHistoryAsc.slice(-4).map((h) => {
                          const num = Number(h.score);
                          const pct = Math.max(15, (num / 5) * 100);
                          return (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => handleSelectMonth(h.review_month)}
                              className={`cursor-pointer rounded-lg border p-2.5 text-left transition hover:-translate-y-0.5 hover:border-blue-300 ${
                                h.review_month === selectedMonth
                                  ? "border-blue-400 bg-blue-50/70 ring-1 ring-blue-200"
                                  : "border-slate-100 bg-slate-50/70 hover:bg-white"
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-700">
                                  {h.review_month}
                                </span>
                                <span className="font-bold text-slate-900">
                                  {num.toFixed(2)}
                                </span>
                              </div>
                              <div className="my-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: scoreRingStroke(num),
                                  }}
                                />
                              </div>
                              <p className="text-[10px] text-slate-500">
                                Q:{h.output_quality} · A:{h.attendance} · T:
                                {h.teamwork}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmitReview} className="space-y-4 p-4 sm:p-6">
                  <div className="grid gap-4 lg:grid-cols-3">
                    <ScoreSelector
                      icon={<Target className="h-4 w-4" />}
                      label="Output Quality"
                      description="Accuracy & SLA reliability"
                      value={outputQuality}
                      onChange={setOutputQuality}
                    />
                    <ScoreSelector
                      icon={<Clock className="h-4 w-4" />}
                      label="Attendance"
                      description="Punctuality & shift readiness"
                      value={attendance}
                      onChange={setAttendance}
                    />
                    <ScoreSelector
                      icon={<Users className="h-4 w-4" />}
                      label="Teamwork"
                      description="Collaboration & safety"
                      value={teamwork}
                      onChange={setTeamwork}
                    />
                  </div>

                  {/* Written Feedback + AI Feedback Assistant */}
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="manager-comment"
                        className="text-sm font-bold text-slate-900"
                      >
                        Written Feedback ({selectedMonth})
                      </label>

                      <button
                        type="button"
                        onClick={() => void handleRefineComment()}
                        disabled={refining || !comment.trim()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {refining ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {refining
                            ? "Refining with AI..."
                            : "Refine & Check Tone (AI)"}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-slate-400">
                        Quick cues:
                      </span>
                      {DRAFT_STARTERS.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() =>
                            setComment((prev) =>
                              prev.trim()
                                ? `${prev.trim()} ${chip.text}`
                                : chip.text
                            )
                          }
                          className="cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:text-[#1D4ED8]"
                        >
                          + {chip.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      id="manager-comment"
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Type rough notes or a monthly check-in comment, then click 'Refine & Check Tone (AI)' for structured SBI feedback..."
                      className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  {refineError && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{refineError}</span>
                      </div>
                      <SetupBanner
                        health={health}
                        mode="ai_only"
                        sessionAiKey={sessionAiKey}
                        onSaveSessionAiKey={(val) => {
                          onSaveSessionAiKey?.(val);
                          setRefineError(null);
                          void handleRefineComment(val);
                        }}
                        onClearSessionAiKey={onClearSessionAiKey}
                      />
                    </div>
                  )}

                  {refinedResult && (
                    <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            AI Feedback Assistant ({refinedResult.provider})
                          </span>
                          {refinedResult.isFallback && (
                            <button
                              type="button"
                              onClick={() =>
                                setShowRefineKeyPrompt((prev) => !prev)
                              }
                              className="cursor-pointer rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-200"
                            >
                              {showRefineKeyPrompt
                                ? "Hide Key Setup"
                                : "Connect Gemini Key"}
                            </button>
                          )}
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            refinedResult.alignmentCheck.status === "aligned"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {refinedResult.alignmentCheck.status === "aligned" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <AlertTriangle className="h-3 w-3" />
                          )}
                          {refinedResult.alignmentCheck.status === "aligned"
                            ? "Score & Tone Aligned"
                            : "Score-Comment Mismatch"}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        {refinedResult.alignmentCheck.note}
                      </p>

                      {refinedResult.isFallback && showRefineKeyPrompt && (
                        <SetupBanner
                          health={health}
                          mode="ai_only"
                          sessionAiKey={sessionAiKey}
                          onSaveSessionAiKey={(val) => {
                            onSaveSessionAiKey?.(val);
                            setShowRefineKeyPrompt(false);
                            setRefineError(null);
                            void handleRefineComment(val);
                          }}
                          onClearSessionAiKey={onClearSessionAiKey}
                        />
                      )}

                      <div className="rounded-lg border border-blue-200 bg-white p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Suggested SBI Comment
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-800">
                          {refinedResult.refinedComment}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          <p className="text-xs text-slate-500">
                            <strong>1:1 Prompt:</strong>{" "}
                            {refinedResult.coachingTip}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setComment(refinedResult.refinedComment);
                              setRefinedResult(null);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E40AF]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Use Refined Comment</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {submitMessage && (
                    <div
                      className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs font-medium ${
                        submitMessage.type === "success"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-rose-200 bg-rose-50 text-rose-900"
                      }`}
                    >
                      {submitMessage.type === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      )}
                      <span>{submitMessage.text}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-500">
                      Reviewer: <strong>{user.name}</strong> · Persists 1 row to{" "}
                      <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">
                        performance_reviews
                      </code>
                    </p>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E40AF] disabled:opacity-60 sm:w-auto"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>
                        {submitting
                          ? "Saving to Supabase..."
                          : existingReviewForSelection
                            ? `Update ${selectedMonth} Review`
                            : `Submit ${selectedMonth} Review`}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ==================== REPORTS & INSIGHTS VIEW ==================== */}
          {activeNav === "reports" && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Cycle Completion
                    </p>
                    <p className="mt-1.5 text-2xl font-bold text-slate-900">
                      {reviewedCount} / {EMPLOYEES.length}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatMonthShort(selectedMonth)}
                    </p>
                  </div>
                  <CircularProgress
                    value={reviewedCount}
                    max={EMPLOYEES.length}
                    size={62}
                    strokeWidth={6}
                    color="#1d4ed8"
                    label={`${completionPct}%`}
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Composite Team Average
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {cycleMetrics.avgScore !== null
                      ? cycleMetrics.avgScore.toFixed(2)
                      : "—"}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      / 5.00
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {loadingReviews
                      ? "Syncing with Supabase..."
                      : `${reviews.length} total rows in Supabase`}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Dimension Averages
                  </p>
                  <div className="mt-2.5 space-y-2 text-xs">
                    {[
                      { label: "Output Quality", val: cycleMetrics.avgQuality },
                      { label: "Attendance", val: cycleMetrics.avgAttendance },
                      { label: "Teamwork", val: cycleMetrics.avgTeamwork },
                    ].map((dim) => (
                      <div key={dim.label}>
                        <div className="flex justify-between font-medium text-slate-700">
                          <span>{dim.label}</span>
                          <span className="font-bold">
                            {dim.val ? dim.val.toFixed(2) : "—"}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#1D4ED8]"
                            style={{ width: `${(dim.val / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900">
                  Department Performance Breakdown ({selectedMonth})
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {departmentMetrics.map((dept) => (
                    <div
                      key={dept.department}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900">
                          {dept.department}
                        </p>
                        <span className="text-sm font-bold text-[#1D4ED8]">
                          {dept.avgScore !== null
                            ? dept.avgScore.toFixed(2)
                            : "—"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {dept.reviewedCount} of {dept.totalEmployees} reviewed
                      </p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{
                            width: `${
                              dept.avgScore !== null
                                ? (dept.avgScore / 5) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== AI PERFORMANCE COACH VIEW ==================== */}
          {activeNav === "ai_coach" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[#0B1B3B] via-[#122D61] to-[#1D4ED8] p-4 text-white shadow-sm sm:p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-100">
                    <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                    AI Performance Coach
                  </span>
                  <h2 className="mt-2.5 text-xl font-bold">
                    20-Person Trend & Risk Radar
                  </h2>
                  <p className="mt-1 max-w-2xl text-xs text-slate-200">
                    Analyzes all persisted monthly reviews in Supabase to flag
                    multi-month drops, attendance drift, and consistent top
                    performers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleAnalyzeTeam()}
                  disabled={analyzingTeam}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1B3B] shadow-sm transition hover:bg-sky-50 disabled:opacity-60 sm:w-auto"
                >
                  {analyzingTeam ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
                  )}
                  <span>
                    {analyzingTeam
                      ? "Analyzing Team..."
                      : "Analyze Team Trends"}
                  </span>
                </button>
              </div>

              {teamInsightsError && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{teamInsightsError}</span>
                  </div>
                  <SetupBanner
                    health={health}
                    mode="ai_only"
                    sessionAiKey={sessionAiKey}
                    onSaveSessionAiKey={(val) => {
                      onSaveSessionAiKey?.(val);
                      setTeamInsightsError(null);
                      void handleAnalyzeTeam(val);
                    }}
                    onClearSessionAiKey={onClearSessionAiKey}
                  />
                </div>
              )}

              {teamInsights && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Executive Team Summary
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <p className="text-xs text-slate-500">
                          Generated by {teamInsights.provider} (
                          {teamInsights.model})
                        </p>
                        {teamInsights.isFallback && (
                          <button
                            type="button"
                            onClick={() =>
                              setShowTeamKeyPrompt((prev) => !prev)
                            }
                            className="cursor-pointer rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-200"
                          >
                            {showTeamKeyPrompt
                              ? "Hide Key Setup"
                              : "Connect Gemini Key"}
                          </button>
                        )}
                      </div>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8] ring-1 ring-blue-200">
                      Focus: {teamInsights.teamFocusTheme}
                    </span>
                  </div>

                  {teamInsights.isFallback && showTeamKeyPrompt && (
                    <div className="mt-4">
                      <SetupBanner
                        health={health}
                        mode="ai_only"
                        sessionAiKey={sessionAiKey}
                        onSaveSessionAiKey={(val) => {
                          onSaveSessionAiKey?.(val);
                          setShowTeamKeyPrompt(false);
                          setTeamInsightsError(null);
                          void handleAnalyzeTeam(val);
                        }}
                        onClearSessionAiKey={onClearSessionAiKey}
                      />
                    </div>
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    {teamInsights.executiveSummary}
                  </p>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        Needs 1:1 Attention
                      </h4>
                      <div className="mt-3 space-y-3">
                        {teamInsights.attentionNeeded.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg bg-white p-3.5 ring-1 ring-amber-200/70"
                          >
                            <p className="text-sm font-semibold text-slate-900">
                              {item.employeeName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {item.reason}
                            </p>
                            <p className="mt-1.5 text-xs font-medium text-amber-900">
                              Next step: {item.suggestedAction}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                        <Award className="h-3.5 w-3.5 text-emerald-600" />
                        Consistent Top Performers
                      </h4>
                      <div className="mt-3 space-y-3">
                        {teamInsights.topPerformers.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg bg-white p-3.5 ring-1 ring-emerald-200/70"
                          >
                            <p className="text-sm font-semibold text-slate-900">
                              {item.employeeName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {item.highlight}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
