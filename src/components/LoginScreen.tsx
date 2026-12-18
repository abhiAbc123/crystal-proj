"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";
import {
  authenticateDemoUser,
  DEMO_PASSWORD,
  EMPLOYEES,
  MANAGER_USER,
  RegisteredDemoAccount,
} from "@/lib/employees";
import { AuthUser, UserRole } from "@/lib/types";
import { CrystalLogo } from "./CrystalLogo";
import { HealthStatus, SessionAiKey, SetupBanner } from "./SetupBanner";

const REGISTERED_ACCOUNTS_KEY = "crystal_people_registered_accounts_v1";

function loadRegisteredAccounts(): RegisteredDemoAccount[] {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as RegisteredDemoAccount[]) : [];
  } catch {
    return [];
  }
}

function saveRegisteredAccounts(accounts: RegisteredDemoAccount[]) {
  try {
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

export function LoginScreen({
  onLogin,
  health,
  sessionAiKey,
  onSaveSessionAiKey,
  onClearSessionAiKey,
  initialMode = "login",
  initialRole = "manager",
}: {
  onLogin: (user: AuthUser) => void;
  health: HealthStatus | null;
  sessionAiKey?: SessionAiKey | null;
  onSaveSessionAiKey?: (val: SessionAiKey) => void;
  onClearSessionAiKey?: () => void;
  initialMode?: "login" | "signup";
  initialRole?: UserRole;
}) {
  const [authMode, setAuthMode] = useState<"login" | "signup">(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState<string>(() => {
    if (initialMode === "signup") return "";
    return initialRole === "manager" ? MANAGER_USER.email : EMPLOYEES[0].email;
  });
  const [password, setPassword] = useState<string>(() =>
    initialMode === "signup" ? "" : DEMO_PASSWORD
  );
  const [selectedEmpId, setSelectedEmpId] = useState<string>(EMPLOYEES[0].id);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authMode !== "signup") return;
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
      e.preventDefault();
      setAuthMode("login");
      setError(null);
      setShowPassword(false);
      if (role === "manager") {
        setEmail(MANAGER_USER.email);
        setPassword(DEMO_PASSWORD);
      } else {
        const emp =
          EMPLOYEES.find((item) => item.id === selectedEmpId) ?? EMPLOYEES[0];
        setEmail(emp.email);
        setPassword(DEMO_PASSWORD);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authMode, role, selectedEmpId]);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setError(null);
    if (authMode === "login") {
      if (nextRole === "manager") {
        setEmail(MANAGER_USER.email);
        setPassword(DEMO_PASSWORD);
      } else {
        const emp =
          EMPLOYEES.find((item) => item.id === selectedEmpId) ?? EMPLOYEES[0];
        setEmail(emp.email);
        setPassword(DEMO_PASSWORD);
      }
    }
  };

  const handleModeSwitch = (nextMode: "login" | "signup") => {
    setAuthMode(nextMode);
    setError(null);
    setShowPassword(false);
    if (nextMode === "signup") {
      setFullName("");
      setEmail("");
      setPassword("");
    } else {
      if (role === "manager") {
        setEmail(MANAGER_USER.email);
        setPassword(DEMO_PASSWORD);
      } else {
        const emp =
          EMPLOYEES.find((item) => item.id === selectedEmpId) ?? EMPLOYEES[0];
        setEmail(emp.email);
        setPassword(DEMO_PASSWORD);
      }
    }
  };

  const handleEmployeePick = (empId: string) => {
    setSelectedEmpId(empId);
    setError(null);
    const emp = EMPLOYEES.find((item) => item.id === empId);
    if (emp) {
      setEmail(emp.email);
      setPassword(DEMO_PASSWORD);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const registered = loadRegisteredAccounts();

    if (authMode === "login") {
      const result = authenticateDemoUser({
        role,
        email,
        password,
        registeredAccounts: registered,
      });
      if (result.error || !result.user) {
        setError(result.error ?? "Unable to sign in.");
        return;
      }
      setError(null);
      onLogin(result.user);
      return;
    }

    // Sign Up flow for Manager or Employee
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanPassword.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    const existsInPreset =
      cleanEmail === MANAGER_USER.email.toLowerCase() ||
      EMPLOYEES.some((emp) => emp.email.toLowerCase() === cleanEmail);
    const existsInRegistered = registered.some(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.role === role
    );

    if (existsInPreset || existsInRegistered) {
      setError("An account with this email already exists. Please log in.");
      return;
    }

    const newAccount: RegisteredDemoAccount = {
      id: `${role === "manager" ? "mgr" : "emp"}-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      role,
      title:
        role === "manager" ? "Operations Manager" : "Cold Chain Team Member",
      department:
        role === "manager" ? "Operations Leadership" : "Cold Chain Operations",
    };

    saveRegisteredAccounts([...registered, newAccount]);
    setError(null);
    onLogin({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      title: newAccount.title,
      department: newAccount.department,
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#0F2942] via-[#133B5C] to-[#0284C7] px-4 pt-16 pb-10">
      {authMode === "signup" && (
        <button
          type="button"
          onClick={() => handleModeSwitch("login")}
          aria-label="Back"
          title="Back to Login"
          className="fixed left-4 top-4 z-30 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/95 text-slate-700 shadow-md backdrop-blur transition hover:bg-white sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
      )}

      <div className="animate-fade-up w-full max-w-md space-y-4">
        <SetupBanner
          health={health}
          sessionAiKey={sessionAiKey}
          onSaveSessionAiKey={onSaveSessionAiKey}
          onClearSessionAiKey={onClearSessionAiKey}
        />

        {/* Centered Auth Card */}
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <CrystalLogo className="h-12 w-12 shadow-sm" />
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2942]">
              {authMode === "login"
                ? role === "manager"
                  ? "Manager Login"
                  : "Employee Login"
                : role === "manager"
                  ? "Manager Sign Up"
                  : "Employee Sign Up"}
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Crystal People (Lite) · Monthly Check-ins
            </p>
          </div>

          {/* Role Toggle (Manager / Employee) */}
          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleRoleSwitch("manager")}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2.5 transition ${
                role === "manager"
                  ? "bg-[#0F2942] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Manager</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSwitch("employee")}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2.5 transition ${
                role === "employee"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Employee</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {authMode === "login" && role === "employee" && (
              <div>
                <label
                  htmlFor="employee-quick-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Select Team Member (20 Employees)
                </label>
                <select
                  id="employee-quick-select"
                  value={selectedEmpId}
                  onChange={(e) => handleEmployeePick(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.department}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {authMode === "signup" && (
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-2.5 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className={`w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                role === "manager"
                  ? "bg-[#0F2942] hover:bg-[#173b5e]"
                  : "bg-sky-600 hover:bg-sky-700"
              }`}
            >
              {authMode === "login"
                ? role === "manager"
                  ? "Login as Manager"
                  : "Login as Employee"
                : role === "manager"
                  ? "Sign Up as Manager"
                  : "Sign Up as Employee"}
            </button>
          </form>

          {/* Auth mode switcher (Login <-> Sign Up) */}
          <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            <p>
              {authMode === "login"
                ? "Don't have an account? "
                : "Already have an account? "}
              <button
                type="button"
                onClick={() =>
                  handleModeSwitch(authMode === "login" ? "signup" : "login")
                }
                className="cursor-pointer font-semibold text-sky-600 hover:underline"
              >
                {authMode === "login" ? "Sign Up" : "Login"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
