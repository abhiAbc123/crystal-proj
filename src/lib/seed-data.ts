import { EMPLOYEES } from "./employees";
import { ReviewInput } from "./types";

interface EmployeeProfilePattern {
  months: Array<{
    month: string;
    output_quality: number;
    attendance: number;
    teamwork: number;
    comment: string;
  }>;
}

const SPECIFIC_PATTERNS: Record<string, EmployeeProfilePattern> = {
  "emp-01": {
    months: [
      {
        month: "2026-09",
        output_quality: 4,
        attendance: 5,
        teamwork: 4,
        comment:
          "Completed thermal mapping for 6 new vaccine transit lanes ahead of audit. Clear documentation; keep proactively sharing SOP updates with night-shift warehouse leads.",
      },
      {
        month: "2026-10",
        output_quality: 4,
        attendance: 5,
        teamwork: 5,
        comment:
          "Led cross-hub calibration review with zero deviation findings. Strong collaboration mentoring junior technicians during peak monsoon dispatch.",
      },
      {
        month: "2026-11",
        output_quality: 5,
        attendance: 5,
        teamwork: 5,
        comment:
          "Delivered automated excursion alert playbook that cut thermal breach response time by 35%. Role-model consistency across quality and cross-functional handoffs.",
      },
    ],
  },
  "emp-02": {
    months: [
      {
        month: "2026-09",
        output_quality: 4,
        attendance: 5,
        teamwork: 4,
        comment:
          "Managed 42 reefer dispatches with 99.1% on-time arrival. Good handoff notes with Pune depot drivers.",
      },
      {
        month: "2026-10",
        output_quality: 4,
        attendance: 4,
        teamwork: 4,
        comment:
          "Solid route execution despite highway diversions, though two morning shift check-ins started 20 minutes late without prior ping to dispatch.",
      },
      {
        month: "2026-11",
        output_quality: 3,
        attendance: 3,
        teamwork: 4,
        comment:
          "Three unscheduled late logins impacted morning loading bay sequencing, and two manifests required rework. Helpful to teammates during afternoon rush, so let's pair on a lighter morning checklist.",
      },
      {
        month: "2026-12",
        output_quality: 3,
        attendance: 2,
        teamwork: 4,
        comment:
          "Repeated late handoffs during December peak caused dock queue delays at Pune Depot. Teammates still value your calm problem-solving—let's align on shift schedule adjustments right away.",
      },
    ],
  },
  "emp-03": {
    months: [
      {
        month: "2026-09",
        output_quality: 5,
        attendance: 5,
        teamwork: 4,
        comment:
          "Rolled out LoRaWAN gateway firmware update across 120 cold rooms with zero telemetry downtime. Great precision.",
      },
      {
        month: "2026-10",
        output_quality: 5,
        attendance: 5,
        teamwork: 5,
        comment:
          "Built live battery health dashboard that flagged 9 failing probes before transit. Hosted an accessible walkthrough for warehouse supervisors.",
      },
      {
        month: "2026-11",
        output_quality: 5,
        attendance: 4,
        teamwork: 5,
        comment:
          "Maintained 99.94% sensor uptime during high-volume biologics campaign. Took one unplanned sick day with smooth coverage handover.",
      },
      {
        month: "2026-12",
        output_quality: 5,
        attendance: 5,
        teamwork: 5,
        comment:
          "Zero-defect telemetry rollout for the new Bengaluru cryo wing and mentored two new hires through sensor commissioning.",
      },
    ],
  },
  "emp-04": {
    months: [
      {
        month: "2026-09",
        output_quality: 4,
        attendance: 4,
        teamwork: 5,
        comment:
          "Kept -20°C chamber staging spotless and led daily standups smoothly. Minor labeling gap caught before dispatch.",
      },
      {
        month: "2026-10",
        output_quality: 4,
        attendance: 5,
        teamwork: 5,
        comment:
          "Zero picking errors across 1,400 cryo pallets. Always first to back up neighboring bays during surges.",
      },
      {
        month: "2026-11",
        output_quality: 5,
        attendance: 5,
        teamwork: 4,
        comment:
          "Reduced cold-room door-open dwell time by 22% with new staging lanes. Great operational ownership.",
      },
    ],
  },
  "emp-05": {
    months: [
      {
        month: "2026-09",
        output_quality: 4,
        attendance: 4,
        teamwork: 4,
        comment:
          "Accurate GDP audit logs for Kolkata cold hub. Could speed up CAPA turnaround with fleet leads.",
      },
      {
        month: "2026-10",
        output_quality: 4,
        attendance: 5,
        teamwork: 4,
        comment:
          "Closed 100% of quarterly compliance checklists ahead of deadline with thorough root-cause notes.",
      },
      {
        month: "2026-11",
        output_quality: 4,
        attendance: 4,
        teamwork: 5,
        comment:
          "Partnered closely with Customer Operations to pass client cold-chain audit with zero major findings.",
      },
    ],
  },
};

const FALLBACK_COMMENTS = [
  "Consistent execution on cold-chain SLAs this month. Documentation and handoff logs were clear and timely.",
  "Strong reliability during peak dispatch windows. Proactively flagged temperature variance before it escalated.",
  "Good technical execution overall; focusing on earlier cross-shift updates will make handoffs even smoother.",
  "Maintained high safety and compliance standards across daily checks and supported peers during surge days.",
];

export function buildSeedReviews(): ReviewInput[] {
  const rows: ReviewInput[] = [];

  EMPLOYEES.forEach((emp, idx) => {
    const specific = SPECIFIC_PATTERNS[emp.id];
    if (specific) {
      for (const m of specific.months) {
        rows.push({
          employee_id: emp.id,
          employee_name: emp.name,
          department: emp.department,
          review_month: m.month,
          output_quality: m.output_quality,
          attendance: m.attendance,
          teamwork: m.teamwork,
          comment: m.comment,
          reviewer_name: "Arjun Mehta",
        });
      }
      return;
    }

    const baseMonths = ["2026-09", "2026-10", "2026-11"];
    // Pre-complete December for a couple more employees so 6 of 20 are already done in Dec 2026
    if (idx < 7) {
      baseMonths.push("2026-12");
    }

    baseMonths.forEach((month, mIdx) => {
      // Create varied, realistic trajectories across the 20-person team
      const isWatchlist = idx === 7 || idx === 13;
      const output = isWatchlist
        ? Math.max(2, 4 - mIdx)
        : Math.min(5, 3 + ((idx + mIdx) % 3));
      const attendance = isWatchlist
        ? Math.max(2, 4 - mIdx)
        : Math.min(5, 4 + ((idx + mIdx) % 2));
      const teamwork = Math.min(5, 3 + ((idx * 2 + mIdx) % 3));

      const comment = isWatchlist
        ? mIdx === 0
          ? "Met baseline targets early in the quarter, though shift handoff logs were occasionally brief."
          : "Noticed a dip in on-time shift readiness and checklist completeness this month. Let's review workload balance and blockers in our 1:1."
        : FALLBACK_COMMENTS[(idx + mIdx) % FALLBACK_COMMENTS.length];

      rows.push({
        employee_id: emp.id,
        employee_name: emp.name,
        department: emp.department,
        review_month: month,
        output_quality: output,
        attendance: attendance,
        teamwork: teamwork,
        comment,
        reviewer_name: "Arjun Mehta",
      });
    });
  });

  return rows;
}
