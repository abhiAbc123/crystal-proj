"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeft, LogOut, UserCheck } from "lucide-react";
import { AuthUser, PerformanceReview } from "@/lib/types";
import { CrystalLogo } from "./CrystalLogo";
import { EmployeeDashboard } from "./EmployeeDashboard";
import { LoginScreen } from "./LoginScreen";
import { ManagerDashboard } from "./ManagerDashboard";
import { HealthStatus, SessionAiKey } from "./SetupBanner";
import { WorkspacePortal } from "./WorkspacePortal";

const ACCOUNT_STORAGE_KEY = "crystal_people_account_v1";
const WORKSPACE_STORAGE_KEY = "crystal_people_workspace_v1";
const AI_KEY_STORAGE_KEY = "crystal_people_ai_key_v1";

function createSessionStore<T>(storageKey: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedVal: T | null = null;

  return {
    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    getSnapshot(): T | null {
      try {
        const raw = sessionStorage.getItem(storageKey);
        if (raw !== cachedRaw) {
          cachedRaw = raw;
          cachedVal = raw ? (JSON.parse(raw) as T) : null;
        }
        return cachedVal;
      } catch {
        return null;
      }
    },
    getServerSnapshot(): T | null {
      return null;
    },
    set(next: T | null) {
      try {
        if (next) {
          const raw = JSON.stringify(next);
          sessionStorage.setItem(storageKey, raw);
          cachedRaw = raw;
          cachedVal = next;
        } else {
          sessionStorage.removeItem(storageKey);
          cachedRaw = null;
          cachedVal = null;
        }
      } catch {
        cachedVal = next;
      }
      listeners.forEach((listener) => listener());
    },
  };
}

const accountStore = createSessionStore<AuthUser>(ACCOUNT_STORAGE_KEY);
const workspaceStore = createSessionStore<AuthUser>(WORKSPACE_STORAGE_KEY);
const aiKeyStore = createSessionStore<SessionAiKey>(AI_KEY_STORAGE_KEY);
const emptySubscribe = () => () => {};

export function CrystalPeopleApp() {
  const account = useSyncExternalStore(
    accountStore.subscribe,
    accountStore.getSnapshot,
    accountStore.getServerSnapshot
  );
  const activeWorkspace = useSyncExternalStore(
    workspaceStore.subscribe,
    workspaceStore.getSnapshot,
    workspaceStore.getServerSnapshot
  );
  const sessionAiKey = useSyncExternalStore(
    aiKeyStore.subscribe,
    aiKeyStore.getSnapshot,
    aiKeyStore.getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as HealthStatus;
        setHealth(data);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    setLoadingReviews(true);
    try {
      const res = await fetch("/api/reviews", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { reviews: PerformanceReview[] };
        setReviews(data.reviews ?? []);
      }
    } catch {
      // handled by SetupBanner via health check
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchHealth(), fetchReviews()]);
  }, [fetchHealth, fetchReviews]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/health", { cache: "no-store" })
        .then((res) => (res.ok ? (res.json() as Promise<HealthStatus>) : null))
        .catch(() => null),
      fetch("/api/reviews", { cache: "no-store" })
        .then((res) =>
          res.ok
            ? (res.json() as Promise<{ reviews: PerformanceReview[] }>)
            : null
        )
        .catch(() => null),
    ]).then(([healthData, reviewsData]) => {
      if (!active) return;
      if (healthData) setHealth(healthData);
      if (reviewsData) setReviews(reviewsData.reviews ?? []);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = (loggedInAccount: AuthUser) => {
    accountStore.set(loggedInAccount);
    workspaceStore.set(null);
    window.history.pushState({ view: "portal" }, "");
    void refreshAll();
  };

  const handleEnterWorkspace = (workspaceUser: AuthUser) => {
    workspaceStore.set(workspaceUser);
    window.history.pushState({ view: "dashboard" }, "");
    void refreshAll();
  };

  const handleBackToPortal = useCallback(() => {
    workspaceStore.set(null);
  }, []);

  const handleSignOut = useCallback(() => {
    workspaceStore.set(null);
    accountStore.set(null);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (workspaceStore.getSnapshot()) {
        workspaceStore.set(null);
      } else if (accountStore.getSnapshot()) {
        accountStore.set(null);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Backspace" || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (workspaceStore.getSnapshot()) {
        e.preventDefault();
        handleBackToPortal();
      } else if (accountStore.getSnapshot()) {
        e.preventDefault();
        handleSignOut();
      }
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleBackToPortal, handleSignOut]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Crystal People...
      </div>
    );
  }

  // Step 1: Login / Sign Up
  if (!account) {
    return (
      <LoginScreen
        onLogin={handleAuthenticated}
        health={health}
        sessionAiKey={sessionAiKey}
        onSaveSessionAiKey={(val) => aiKeyStore.set(val)}
        onClearSessionAiKey={() => aiKeyStore.set(null)}
      />
    );
  }

  // Step 2: Role-scoped Workspace Portal
  if (!activeWorkspace) {
    return (
      <WorkspacePortal
        account={account}
        health={health}
        sessionAiKey={sessionAiKey}
        onSaveSessionAiKey={(val) => aiKeyStore.set(val)}
        onClearSessionAiKey={() => aiKeyStore.set(null)}
        onEnterWorkspace={handleEnterWorkspace}
        onSignOut={handleSignOut}
      />
    );
  }

  // Step 3: Active Role Dashboard
  if (activeWorkspace.role === "manager") {
    return (
      <ManagerDashboard
        user={activeWorkspace}
        reviews={reviews}
        loadingReviews={loadingReviews}
        health={health}
        sessionAiKey={sessionAiKey}
        onSaveSessionAiKey={(val) => aiKeyStore.set(val)}
        onClearSessionAiKey={() => aiKeyStore.set(null)}
        onRefreshReviews={refreshAll}
        onBack={handleBackToPortal}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToPortal}
              aria-label="Back"
              title="Back to Workspaces"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <CrystalLogo className="h-9 w-9" />
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                Crystal People
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-800">
                Lite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex max-w-[175px] items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900 sm:max-w-none">
              <UserCheck className="h-3.5 w-3.5 shrink-0 text-sky-700" />
              <span className="truncate">{activeWorkspace.name}</span>
              <span className="hidden sm:inline">· Employee</span>
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <EmployeeDashboard
          user={activeWorkspace}
          reviews={reviews}
          loadingReviews={loadingReviews}
          health={health}
          sessionAiKey={sessionAiKey}
          onSaveSessionAiKey={(val) => aiKeyStore.set(val)}
          onClearSessionAiKey={() => aiKeyStore.set(null)}
        />
      </main>
    </div>
  );
}
