export type UserRole = "manager" | "employee";

export interface Employee {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  department: string;
  location: string;
  avatarInitials: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  score: number; // computed average 1.00-5.00
  comment: string;
  reviewer_name: string;
  created_at: string;
  updated_at?: string;
}

export interface ReviewInput {
  employee_id: string;
  employee_name: string;
  department: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  reviewer_name: string;
}

export interface RefinedCommentResult {
  refinedComment: string;
  alignmentCheck: {
    status: "aligned" | "mismatch_warning";
    note: string;
  };
  coachingTip: string;
  provider: string;
  model: string;
  isFallback?: boolean;
}

export interface TeamInsightsResult {
  executiveSummary: string;
  attentionNeeded: Array<{
    employeeName: string;
    reason: string;
    suggestedAction: string;
  }>;
  topPerformers: Array<{
    employeeName: string;
    highlight: string;
  }>;
  teamFocusTheme: string;
  provider: string;
  model: string;
  isFallback?: boolean;
}

export interface EmployeeGrowthResult {
  overallTrajectory: string;
  strengths: string[];
  focusAreas: string[];
  thirtyDayGoal: string;
  provider: string;
  model: string;
  isFallback?: boolean;
}
