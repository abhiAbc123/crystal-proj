import { AuthUser, Employee } from "./types";

export const MANAGER_USER: AuthUser = {
  id: "mgr-01",
  name: "Arjun Mehta",
  email: "arjun.mehta@crystalgroup.in",
  role: "manager",
  title: "Head of Cold Chain Operations",
  department: "Operations Leadership",
};

export const EMPLOYEES: Employee[] = [
  {
    id: "emp-01",
    name: "Priya Nair",
    email: "priya.nair@crystalgroup.in",
    roleTitle: "Thermal Validation Engineer",
    department: "Quality & Compliance",
    location: "Mumbai Hub",
    avatarInitials: "PN",
  },
  {
    id: "emp-02",
    name: "Rohan Kulkarni",
    email: "rohan.kulkarni@crystalgroup.in",
    roleTitle: "Reefer Fleet Coordinator",
    department: "Fleet Operations",
    location: "Pune Depot",
    avatarInitials: "RK",
  },
  {
    id: "emp-03",
    name: "Sneha Iyer",
    email: "sneha.iyer@crystalgroup.in",
    roleTitle: "IoT Telemetry Specialist",
    department: "Cold Chain Engineering",
    location: "Bengaluru Lab",
    avatarInitials: "SI",
  },
  {
    id: "emp-04",
    name: "Vikramaditya Rao",
    email: "vikram.rao@crystalgroup.in",
    roleTitle: "Cryo Warehouse Lead",
    department: "Warehouse Ops",
    location: "Hyderabad Hub",
    avatarInitials: "VR",
  },
  {
    id: "emp-05",
    name: "Ananya Chatterjee",
    email: "ananya.c@crystalgroup.in",
    roleTitle: "GDP Compliance Analyst",
    department: "Quality & Compliance",
    location: "Kolkata Hub",
    avatarInitials: "AC",
  },
  {
    id: "emp-06",
    name: "Karthik Subramanian",
    email: "karthik.s@crystalgroup.in",
    roleTitle: "HVAC Systems Technician",
    department: "Cold Chain Engineering",
    location: "Chennai Depot",
    avatarInitials: "KS",
  },
  {
    id: "emp-07",
    name: "Meera Deshmukh",
    email: "meera.d@crystalgroup.in",
    roleTitle: "Route Optimization Planner",
    department: "Fleet Operations",
    location: "Mumbai Hub",
    avatarInitials: "MD",
  },
  {
    id: "emp-08",
    name: "Siddharth Verma",
    email: "siddharth.v@crystalgroup.in",
    roleTitle: "Cold Storage Supervisor",
    department: "Warehouse Ops",
    location: "Delhi NCR Hub",
    avatarInitials: "SV",
  },
  {
    id: "emp-09",
    name: "Divya Menon",
    email: "divya.menon@crystalgroup.in",
    roleTitle: "Pharma Account Specialist",
    department: "Customer Operations",
    location: "Bengaluru Lab",
    avatarInitials: "DM",
  },
  {
    id: "emp-10",
    name: "Aditya Joshi",
    email: "aditya.joshi@crystalgroup.in",
    roleTitle: "Sensor Calibration Tech",
    department: "Cold Chain Engineering",
    location: "Pune Depot",
    avatarInitials: "AJ",
  },
  {
    id: "emp-11",
    name: "Neha Kapoor",
    email: "neha.kapoor@crystalgroup.in",
    roleTitle: "Dispatch Shift Lead",
    department: "Fleet Operations",
    location: "Delhi NCR Hub",
    avatarInitials: "NK",
  },
  {
    id: "emp-12",
    name: "Farhan Shaikh",
    email: "farhan.s@crystalgroup.in",
    roleTitle: "Cryo Packaging Engineer",
    department: "Cold Chain Engineering",
    location: "Mumbai Hub",
    avatarInitials: "FS",
  },
  {
    id: "emp-13",
    name: "Pooja Bansal",
    email: "pooja.bansal@crystalgroup.in",
    roleTitle: "Inventory Control Analyst",
    department: "Warehouse Ops",
    location: "Ahmedabad Hub",
    avatarInitials: "PB",
  },
  {
    id: "emp-14",
    name: "Nikhil Reddy",
    email: "nikhil.reddy@crystalgroup.in",
    roleTitle: "Refrigeration Mechanic",
    department: "Fleet Operations",
    location: "Hyderabad Hub",
    avatarInitials: "NR",
  },
  {
    id: "emp-15",
    name: "Tanvi Kulkarni",
    email: "tanvi.k@crystalgroup.in",
    roleTitle: "Client SLA Coordinator",
    department: "Customer Operations",
    location: "Pune Depot",
    avatarInitials: "TK",
  },
  {
    id: "emp-16",
    name: "Harshvardhan Singh",
    email: "harsh.singh@crystalgroup.in",
    roleTitle: "HACCP Audit Associate",
    department: "Quality & Compliance",
    location: "Delhi NCR Hub",
    avatarInitials: "HS",
  },
  {
    id: "emp-17",
    name: "Ishita Bose",
    email: "ishita.bose@crystalgroup.in",
    roleTitle: "Data Logger Specialist",
    department: "Cold Chain Engineering",
    location: "Kolkata Hub",
    avatarInitials: "IB",
  },
  {
    id: "emp-18",
    name: "Manish Tiwari",
    email: "manish.t@crystalgroup.in",
    roleTitle: "Dock Operations Lead",
    department: "Warehouse Ops",
    location: "Ahmedabad Hub",
    avatarInitials: "MT",
  },
  {
    id: "emp-19",
    name: "Shruti Hegde",
    email: "shruti.hegde@crystalgroup.in",
    roleTitle: "Biologics Logistics Coord.",
    department: "Customer Operations",
    location: "Bengaluru Lab",
    avatarInitials: "SH",
  },
  {
    id: "emp-20",
    name: "Pranav Malhotra",
    email: "pranav.m@crystalgroup.in",
    roleTitle: "Preventive Maint. Tech",
    department: "Fleet Operations",
    location: "Chennai Depot",
    avatarInitials: "PM",
  },
];

export function employeeToAuthUser(emp: Employee): AuthUser {
  return {
    id: emp.id,
    name: emp.name,
    email: emp.email,
    role: "employee",
    title: emp.roleTitle,
    department: emp.department,
  };
}

export function getEmployeeById(id: string): Employee | undefined {
  return EMPLOYEES.find((e) => e.id === id);
}

export const DEMO_PASSWORD = "crystal123";

export interface RegisteredDemoAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "manager" | "employee";
  title: string;
  department: string;
}

export function authenticateDemoUser(params: {
  role: "manager" | "employee";
  email: string;
  password: string;
  registeredAccounts?: RegisteredDemoAccount[];
}): { user: AuthUser | null; error: string | null } {
  const normalizedEmail = params.email.trim().toLowerCase();
  const trimmedPassword = params.password.trim();

  if (!normalizedEmail || !trimmedPassword) {
    return { user: null, error: "Please enter both email and password." };
  }

  const customMatch = params.registeredAccounts?.find(
    (acc) =>
      acc.role === params.role &&
      acc.email.toLowerCase() === normalizedEmail
  );
  if (customMatch) {
    if (customMatch.password !== trimmedPassword) {
      return { user: null, error: "Invalid password for this account." };
    }
    return {
      user: {
        id: customMatch.id,
        name: customMatch.name,
        email: customMatch.email,
        role: customMatch.role,
        title: customMatch.title,
        department: customMatch.department,
      },
      error: null,
    };
  }

  if (trimmedPassword !== DEMO_PASSWORD) {
    return {
      user: null,
      error: `Invalid password. Demo password for preset accounts is "${DEMO_PASSWORD}".`,
    };
  }

  if (params.role === "manager") {
    if (normalizedEmail !== MANAGER_USER.email.toLowerCase()) {
      return {
        user: null,
        error: `Manager account not found. Use ${MANAGER_USER.email} or Sign Up.`,
      };
    }
    return { user: MANAGER_USER, error: null };
  }

  const matchedEmployee = EMPLOYEES.find(
    (emp) => emp.email.toLowerCase() === normalizedEmail
  );
  if (!matchedEmployee) {
    return {
      user: null,
      error:
        "Employee email not found. Pick one from the selector or Sign Up.",
    };
  }

  return { user: employeeToAuthUser(matchedEmployee), error: null };
}
