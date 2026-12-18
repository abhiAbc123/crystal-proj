-- Crystal People (Lite) — Optional Seed Data for 20 Crystal Group Employees
-- Run this in Supabase SQL Editor after supabase/schema.sql, OR click "Seed Sample History" in the app UI.

insert into public.performance_reviews
  (employee_id, employee_name, department, review_month, output_quality, attendance, teamwork, comment, reviewer_name, created_at)
values
  ('emp-01', 'Priya Nair', 'Quality & Compliance', '2026-09', 4, 5, 4, 'Completed thermal mapping for 6 new vaccine transit lanes ahead of audit. Clear documentation; keep proactively sharing SOP updates with night-shift warehouse leads.', 'Arjun Mehta', '2026-09-29T11:30:00Z'),
  ('emp-01', 'Priya Nair', 'Quality & Compliance', '2026-10', 4, 5, 5, 'Led cross-hub calibration review with zero deviation findings. Strong collaboration mentoring junior technicians during peak monsoon dispatch.', 'Arjun Mehta', '2026-10-30T11:15:00Z'),
  ('emp-01', 'Priya Nair', 'Quality & Compliance', '2026-11', 5, 5, 5, 'Delivered automated excursion alert playbook that cut thermal breach response time by 35%. Role-model consistency across quality and cross-functional handoffs.', 'Arjun Mehta', '2026-11-28T16:10:00Z'),

  ('emp-02', 'Rohan Kulkarni', 'Fleet Operations', '2026-09', 4, 5, 4, 'Managed 42 reefer dispatches with 99.1% on-time arrival. Good handoff notes with Pune depot drivers.', 'Arjun Mehta', '2026-09-29T12:00:00Z'),
  ('emp-02', 'Rohan Kulkarni', 'Fleet Operations', '2026-10', 4, 4, 4, 'Solid route execution despite highway diversions, though two morning shift check-ins started 20 minutes late without prior ping to dispatch.', 'Arjun Mehta', '2026-10-30T12:15:00Z'),
  ('emp-02', 'Rohan Kulkarni', 'Fleet Operations', '2026-11', 3, 3, 4, 'Three unscheduled late logins impacted morning loading bay sequencing, and two manifests required rework. Helpful to teammates during afternoon rush, so let us pair on a lighter morning checklist.', 'Arjun Mehta', '2026-11-28T16:40:00Z'),
  ('emp-02', 'Rohan Kulkarni', 'Fleet Operations', '2026-12', 3, 2, 4, 'Repeated late handoffs during December peak caused dock queue delays at Pune Depot. Teammates still value your calm problem-solving—let us align on shift schedule adjustments right away.', 'Arjun Mehta', '2026-12-15T10:20:00Z'),

  ('emp-03', 'Sneha Iyer', 'Cold Chain Engineering', '2026-09', 5, 5, 4, 'Rolled out LoRaWAN gateway firmware update across 120 cold rooms with zero telemetry downtime. Great precision.', 'Arjun Mehta', '2026-09-29T13:00:00Z'),
  ('emp-03', 'Sneha Iyer', 'Cold Chain Engineering', '2026-10', 5, 5, 5, 'Built live battery health dashboard that flagged 9 failing probes before transit. Hosted an accessible walkthrough for warehouse supervisors.', 'Arjun Mehta', '2026-10-30T13:20:00Z'),
  ('emp-03', 'Sneha Iyer', 'Cold Chain Engineering', '2026-11', 5, 4, 5, 'Maintained 99.94% sensor uptime during high-volume biologics campaign. Took one unplanned sick day with smooth coverage handover.', 'Arjun Mehta', '2026-11-28T17:00:00Z'),
  ('emp-03', 'Sneha Iyer', 'Cold Chain Engineering', '2026-12', 5, 5, 5, 'Zero-defect telemetry rollout for the new Bengaluru cryo wing and mentored two new hires through sensor commissioning.', 'Arjun Mehta', '2026-12-15T11:00:00Z'),

  ('emp-04', 'Vikramaditya Rao', 'Warehouse Ops', '2026-10', 4, 5, 5, 'Zero picking errors across 1,400 cryo pallets. Always first to back up neighboring bays during surges.', 'Arjun Mehta', '2026-10-30T14:00:00Z'),
  ('emp-04', 'Vikramaditya Rao', 'Warehouse Ops', '2026-11', 5, 5, 4, 'Reduced cold-room door-open dwell time by 22% with new staging lanes. Great operational ownership.', 'Arjun Mehta', '2026-11-28T17:30:00Z'),

  ('emp-05', 'Ananya Chatterjee', 'Quality & Compliance', '2026-10', 4, 5, 4, 'Closed 100% of quarterly compliance checklists ahead of deadline with thorough root-cause notes.', 'Arjun Mehta', '2026-10-30T14:30:00Z'),
  ('emp-05', 'Ananya Chatterjee', 'Quality & Compliance', '2026-11', 4, 4, 5, 'Partnered closely with Customer Operations to pass client cold-chain audit with zero major findings.', 'Arjun Mehta', '2026-11-28T18:00:00Z')
on conflict (employee_id, review_month) do nothing;
