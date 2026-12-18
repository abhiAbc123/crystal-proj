"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { MANAGER_USER } from "@/lib/employees";
import { AuthUser } from "@/lib/types";
import { CrystalLogo } from "./CrystalLogo";
import { HealthStatus, SessionAiKey, SetupBanner } from "./SetupBanner";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function WorkspacePortal({
  account,
  health,
  sessionAiKey,
  onSaveSessionAiKey,
  onClearSessionAiKey,
  onEnterWorkspace,
  onSignOut,
}: {
  account: AuthUser;
  health: HealthStatus | null;
  sessionAiKey?: SessionAiKey | null;
  onSaveSessionAiKey?: (val: SessionAiKey) => void;
  onClearSessionAiKey?: () => void;
  onEnterWorkspace: (workspaceUser: AuthUser) => void;
  onSignOut: () => void;
}) {
  const isManager = account.role === "manager";
  const displayUser: AuthUser = isManager ? account : MANAGER_USER;
  const activeUser: AuthUser = isManager ? displayUser : account;

  const features = isManager
    ? [
        {
          icon: <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" />,
          label: "1–5 Dimension Scoring",
        },
        {
          icon: <Sparkles className="h-4 w-4 text-[#1D4ED8]" />,
          label: "AI Review Copilot",
        },
        {
          icon: <Users className="h-4 w-4 text-[#1D4ED8]" />,
          label: "20-Employee Roster",
        },
        {
          icon: <Building2 className="h-4 w-4 text-[#1D4ED8]" />,
          label: "Department Analytics",
        },
      ]
    : [
        {
          icon: <BarChart3 className="h-4 w-4 text-sky-600" />,
          label: "Monthly Score Chart",
        },
        {
          icon: <CalendarCheck className="h-4 w-4 text-sky-600" />,
          label: "Feedback Timeline",
        },
        {
          icon: <Sparkles className="h-4 w-4 text-sky-600" />,
          label: "AI Growth Takeaways",
        },
        {
          icon: <ClipboardCheck className="h-4 w-4 text-sky-600" />,
          label: "Dimension Breakdown",
        },
      ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1B3B] via-[#122B5C] to-[#0284C7] px-4 py-16 sm:px-6">
      {/* Subtle Ambient Background Glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

      {/* Top-Left Corner Back Arrow */}
      <button
        type="button"
        onClick={onSignOut}
        aria-label="Back"
        title="Back to Login"
        className="fixed left-4 top-4 z-30 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/95 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white sm:left-6 sm:top-6"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>

      <div className="animate-fade-up relative z-10 w-full max-w-lg space-y-5">
        {/* Centered Brand Header */}
        <div className="flex flex-col items-center text-center text-white">
          <div className="flex items-center gap-3">
            <CrystalLogo className="h-11 w-11 rounded-xl shadow-lg ring-1 ring-white/20" />
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Crystal People
                </h1>
                <span className="rounded-full bg-sky-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100 ring-1 ring-sky-300/30">
                  Lite
                </span>
              </div>
              <p className="text-xs text-sky-100/80">
                Signed in as{" "}
                <span className="font-semibold text-white">{account.name}</span>
              </p>
            </div>
          </div>
        </div>

        <SetupBanner
          health={health}
          sessionAiKey={sessionAiKey}
          onSaveSessionAiKey={onSaveSessionAiKey}
          onClearSessionAiKey={onClearSessionAiKey}
        />

        {/* Responsive Elevated Workspace Card */}
        <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold shadow-2xs ${
                isManager
                  ? "bg-[#0B1B3B] text-white"
                  : "bg-sky-100 text-sky-900"
              }`}
            >
              {isManager ? (
                <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
              ) : (
                <UserCheck className="h-3.5 w-3.5 text-sky-700" />
              )}
              <span>{isManager ? "Manager Role" : "Employee Role"}</span>
            </span>
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {isManager
              ? "Operations Manager Workspace"
              : "Employee Timeline View"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {isManager
              ? "Score team members monthly (1–5) across Output Quality, Attendance, and Teamwork, refine feedback with AI, and monitor department trends."
              : "View your monthly score history, dimension breakdowns, manager feedback timeline, and AI-distilled 30-day growth takeaways."}
          </p>

          {/* Signed-in Profile Tile */}
          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 via-sky-50/40 to-slate-50 p-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm ${
                  isManager ? "bg-[#0B1B3B]" : "bg-sky-600"
                }`}
              >
                {getInitials(activeUser.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {activeUser.name}
                </p>
                <p className="truncate text-xs font-medium text-slate-500">
                  {activeUser.title}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {activeUser.email}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {features.map((feat) => (
                <div
                  key={feat.label}
                  className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs"
                >
                  {feat.icon}
                  <span className="truncate">{feat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEnterWorkspace(activeUser)}
            className={`group mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg ${
              isManager
                ? "bg-gradient-to-r from-[#0B1B3B] to-[#1D4ED8] hover:brightness-110"
                : "bg-gradient-to-r from-sky-600 to-[#1D4ED8] hover:brightness-110"
            }`}
          >
            <span>
              {isManager
                ? `Sign in as Manager (${activeUser.name})`
                : `Sign in as Employee (${activeUser.name})`}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
