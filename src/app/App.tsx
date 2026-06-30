import { useState, useMemo, useRef, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  GraduationCap, ClipboardList, DollarSign, Search, Bell,
  CheckCircle, AlertCircle, Clock, Download, TrendingUp,
  Shield, Award, Calculator, Plus, Check, X, ChevronDown,
  BookMarked, FileText, Users, Eye, EyeOff, ChevronRight, Filter,
  CreditCard, Home, ArrowUpRight, Lock, LogOut,
  Smartphone, RefreshCw, KeyRound, ChevronLeft, ChevronUp,
  Calendar, BookOpen, Newspaper, Video, ClipboardCheck, Settings2,
  CalendarDays,
} from "lucide-react";
import clsx from "clsx";

// ─── Types ────────────────────────────────────────────────────────────────────

type RoleId = "student" | "registrar" | "finance" | "president";
type AuthStep = "login" | "mfa" | "portal";
interface User { roleId: RoleId; name: string; userId: string; subtitle: string }

// ─── AUST Crest Logo (extracted from screenshot) ──────────────────────────────

function AUSTCrest({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="49" fill="#C44B11" />
      <circle cx="50" cy="50" r="44" fill="#B33D0A" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="3 2" />
      {/* Torch flame */}
      <path d="M42 42 Q50 24 58 42" fill="rgba(255,200,80,0.95)" stroke="rgba(255,170,40,1)" strokeWidth="1" strokeLinejoin="round" />
      <path d="M45 42 Q50 30 55 42" fill="rgba(255,120,30,0.9)" />
      {/* Torch handle */}
      <line x1="50" y1="42" x2="50" y2="63" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 63 H56" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 67 H54" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <text x="50" y="80" textAnchor="middle" fill="rgba(255,255,255,0.95)" fontSize="7.5" fontWeight="700" fontFamily="sans-serif" letterSpacing="1.5">ABUJA</text>
      <text x="50" y="89" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="4.5" fontFamily="sans-serif" letterSpacing="0.3">Knowledge is Freedom</text>
    </svg>
  );
}

// ─── Demo Accounts ────────────────────────────────────────────────────────────

const DEMO_ACCOUNTS: (User & { password: string })[] = [
  { roleId: "student",   userId: "SOF24U10078",  password: "student123",   name: "Maria A. Santos",       subtitle: "BS Computer Science, Year 4" },
  { roleId: "registrar", userId: "REG-REYES-01",  password: "registrar123", name: "Dr. James P. Reyes",    subtitle: "University Registrar" },
  { roleId: "finance",   userId: "FIN-LIM-01",    password: "finance123",   name: "Ms. Ana M. Lim",        subtitle: "Finance Officer" },
  { roleId: "president", userId: "PRES-CRUZ-01",  password: "president123", name: "Prof. Roberto G. Cruz", subtitle: "School President" },
];

const USER_ROLES: { id: RoleId; label: string; icon: React.ElementType }[] = [
  { id: "student",   label: "Student Portal",  icon: GraduationCap },
  { id: "registrar", label: "Registrar Office", icon: ClipboardList },
  { id: "finance",   label: "Finance Office",   icon: DollarSign },
  { id: "president", label: "Executive Suite",  icon: Award },
];

// ─── Portal Data ──────────────────────────────────────────────────────────────

const COURSES = [
  { code: "CS401",  title: "Advanced Algorithms",           units: 3, schedule: "MWF 08:00–09:00", room: "CS Lab 3",    instructor: "Dr. L. Santos",   slots: 12, prereq: "CS301" },
  { code: "CS402",  title: "Machine Learning Fundamentals", units: 3, schedule: "TTH 10:00–11:30", room: "CS Lab 1",    instructor: "Dr. K. Reyes",    slots: 5,  prereq: "MATH301" },
  { code: "CS403",  title: "Software Engineering",          units: 3, schedule: "MWF 13:00–14:00", room: "Room 204",    instructor: "Prof. R. Cruz",   slots: 18, prereq: "CS201" },
  { code: "MATH401",title: "Numerical Methods",             units: 3, schedule: "MWF 10:00–11:00", room: "Math Lab",    instructor: "Dr. S. Lim",      slots: 20, prereq: "MATH301" },
  { code: "CS404",  title: "Computer Networks",             units: 3, schedule: "TTH 13:00–14:30", room: "Network Lab", instructor: "Dr. M. Garcia",   slots: 8,  prereq: "CS301" },
  { code: "HUM401", title: "Technical Communication",       units: 2, schedule: "TTH 15:00–16:00", room: "Room 101",    instructor: "Prof. F. Flores", slots: 25, prereq: null },
  { code: "CS405",  title: "Computer Security",             units: 3, schedule: "MWF 15:00–16:00", room: "CS Lab 2",    instructor: "Dr. B. Tan",      slots: 3,  prereq: "CS301" },
];

const SEMESTERS = [
  { id: "2024-25-1", label: "1st Sem 2024–2025", courses: [
    { code: "CS301",   title: "Data Structures & Algorithms",  units: 3, grade: 1.25 },
    { code: "CS302",   title: "Database Management Systems",   units: 3, grade: 1.5  },
    { code: "MATH301", title: "Discrete Mathematics",          units: 3, grade: 1.75 },
    { code: "CS303",   title: "Operating Systems",             units: 3, grade: 1.25 },
    { code: "HUM301",  title: "Technical Writing",             units: 2, grade: 2.0  },
  ]},
  { id: "2023-24-2", label: "2nd Sem 2023–2024", courses: [
    { code: "CS201",   title: "Object-Oriented Programming",   units: 3, grade: 1.0  },
    { code: "CS202",   title: "Web Technologies",              units: 3, grade: 1.5  },
    { code: "MATH201", title: "Calculus II",                   units: 3, grade: 2.0  },
    { code: "CS203",   title: "Data Communications",           units: 3, grade: 1.75 },
    { code: "HUM201",  title: "Purposive Communication",       units: 2, grade: 1.5  },
  ]},
  { id: "2023-24-1", label: "1st Sem 2023–2024", courses: [
    { code: "CS101",   title: "Intro to Computing",            units: 3, grade: 1.0  },
    { code: "CS102",   title: "Computer Programming I",        units: 3, grade: 1.25 },
    { code: "MATH101", title: "Algebra & Trigonometry",        units: 3, grade: 1.5  },
    { code: "SCI101",  title: "Physics for Engineers I",       units: 3, grade: 1.75 },
    { code: "HUM101",  title: "Understanding Culture",         units: 2, grade: 1.25 },
  ]},
];

const STUDENT_RECORDS = [
  { id: "SOF24U10078", name: "Maria A. Santos",   program: "BS Computer Science",       year: 4, status: "Regular",  gpa: 1.52, units: 14, balance: 0 },
  { id: "SOF21U10189", name: "Juan B. dela Cruz", program: "BS Information Technology", year: 4, status: "Regular",  gpa: 1.78, units: 18, balance: 21250 },
  { id: "SOF22U10034", name: "Ana C. Reyes",      program: "BS Computer Science",       year: 3, status: "Irregular",gpa: 2.15, units: 12, balance: 42500 },
  { id: "SOF22U10091", name: "Carlo D. Mendoza",  program: "BS Information Systems",    year: 3, status: "Regular",  gpa: 1.63, units: 15, balance: 0 },
  { id: "SOF23U10015", name: "Sofia E. Lim",      program: "BS Computer Science",       year: 2, status: "Regular",  gpa: 1.25, units: 18, balance: 0 },
  { id: "SOF23U10067", name: "Miguel F. Torres",  program: "BS Information Technology", year: 2, status: "On Leave", gpa: 2.45, units: 0,  balance: 0 },
  { id: "SOF21U10211", name: "Patricia G. Tan",   program: "BS Information Systems",    year: 4, status: "Regular",  gpa: 1.89, units: 14, balance: 0 },
  { id: "SOF22U10155", name: "Rafael H. Flores",  program: "BS Computer Science",       year: 3, status: "Regular",  gpa: 1.45, units: 18, balance: 29750 },
];

const PENDING_REG = [
  { id: "REG-2025-0891", student: "Maria A. Santos",   sid: "SOF24U10078", course: "CS401 – Advanced Algorithms",    units: 3, note: "" },
  { id: "REG-2025-0892", student: "Juan B. dela Cruz", sid: "SOF21U10189", course: "CS402 – Machine Learning Fund.", units: 3, note: "" },
  { id: "REG-2025-0893", student: "Ana C. Reyes",      sid: "SOF22U10034", course: "CS403 – Software Engineering",   units: 3, note: "Override requested: missed prereq by 0.25 grade points" },
  { id: "REG-2025-0894", student: "Carlo D. Mendoza",  sid: "SOF22U10091", course: "MATH401 – Numerical Methods",    units: 3, note: "" },
  { id: "REG-2025-0895", student: "Sofia E. Lim",      sid: "SOF23U10015", course: "CS404 – Computer Networks",      units: 3, note: "" },
];

const PAYMENTS = [
  { id: "PAY-2025-4521", student: "Maria A. Santos",   sid: "SOF24U10078", tuition: 42500, paid: 42500, balance: 0,     status: "Paid",     date: "Jun 2, 2025",  method: "Online Transfer" },
  { id: "PAY-2025-4522", student: "Juan B. dela Cruz", sid: "SOF21U10189", tuition: 42500, paid: 21250, balance: 21250, status: "Partial",  date: "Jun 5, 2025",  method: "Cash" },
  { id: "PAY-2025-4523", student: "Ana C. Reyes",      sid: "SOF22U10034", tuition: 42500, paid: 0,     balance: 42500, status: "Unpaid",   date: "—",            method: "—" },
  { id: "PAY-2025-4524", student: "Carlo D. Mendoza",  sid: "SOF22U10091", tuition: 42500, paid: 42500, balance: 0,     status: "Paid",     date: "Jun 1, 2025",  method: "Online Transfer" },
  { id: "PAY-2025-4525", student: "Sofia E. Lim",      sid: "SOF23U10015", tuition: 38000, paid: 38000, balance: 0,     status: "Paid",     date: "May 30, 2025", method: "Scholarship" },
  { id: "PAY-2025-4526", student: "Miguel F. Torres",  sid: "SOF23U10067", tuition: 0,     paid: 0,     balance: 0,     status: "On Leave", date: "—",            method: "—" },
  { id: "PAY-2025-4527", student: "Patricia G. Tan",   sid: "SOF21U10211", tuition: 42500, paid: 42500, balance: 0,     status: "Paid",     date: "Jun 3, 2025",  method: "Online Transfer" },
  { id: "PAY-2025-4528", student: "Rafael H. Flores",  sid: "SOF22U10155", tuition: 42500, paid: 12750, balance: 29750, status: "Partial",  date: "Jun 8, 2025",  method: "Cash" },
];

const ENROLLMENT_TREND = [
  { month: "Aug", enrolled: 1820, target: 1900 }, { month: "Sep", enrolled: 1845, target: 1900 },
  { month: "Oct", enrolled: 1858, target: 1900 }, { month: "Nov", enrolled: 1869, target: 1900 },
  { month: "Dec", enrolled: 1872, target: 1900 }, { month: "Jan", enrolled: 1891, target: 1950 },
  { month: "Feb", enrolled: 1905, target: 1950 }, { month: "Mar", enrolled: 1912, target: 1950 },
  { month: "Apr", enrolled: 1923, target: 1950 }, { month: "May", enrolled: 1935, target: 1950 },
  { month: "Jun", enrolled: 1948, target: 1950 },
];
const REVENUE_DATA = [
  { month: "Jan", revenue: 8.4, expenses: 6.1 }, { month: "Feb", revenue: 7.2, expenses: 5.8 },
  { month: "Mar", revenue: 9.1, expenses: 6.3 }, { month: "Apr", revenue: 8.7, expenses: 6.0 },
  { month: "May", revenue: 11.2, expenses: 6.5 }, { month: "Jun", revenue: 12.8, expenses: 7.1 },
];
const PROGRAM_DIST = [
  { name: "BS Computer Science",       value: 712, color: "#8B1515" },
  { name: "BS Information Technology", value: 548, color: "#C44B11" },
  { name: "BS Information Systems",    value: 423, color: "#0891B2" },
  { name: "BS Mathematics",            value: 265, color: "#059669" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcGPA(courses: { units: number; grade: number }[]) {
  const u = courses.reduce((s, c) => s + c.units, 0);
  const p = courses.reduce((s, c) => s + Math.max(0, 5 - c.grade) * c.units, 0);
  return u > 0 ? p / u : 0;
}
function gradeLabel(g: number) {
  if (g <= 1.0) return "Excellent"; if (g <= 1.5) return "Very Good";
  if (g <= 2.0) return "Good";      if (g <= 2.5) return "Satisfactory";
  if (g <= 3.0) return "Passing";   return "Failed";
}
function gradeColor(g: number) {
  if (g <= 1.25) return "text-emerald-600"; if (g <= 1.75) return "text-blue-600";
  if (g <= 2.5)  return "text-amber-600";   return "text-red-700";
}
function fmtPeso(n: number) { return "₱" + n.toLocaleString("en-PH"); }

// ─── UI Primitives ────────────────────────────────────────────────────────────

type BadgeVariant = "default"|"success"|"warning"|"danger"|"info"|"muted";
function Badge({ label, variant = "default" }: { label: string; variant?: BadgeVariant }) {
  const s: Record<BadgeVariant, string> = {
    default: "bg-secondary text-secondary-foreground",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger:  "bg-red-100 text-red-700",
    info:    "bg-blue-100 text-blue-700",
    muted:   "bg-muted text-muted-foreground",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${s[variant]}`}>{label}</span>;
}
type BtnV = "primary"|"secondary"|"ghost"|"danger"|"success";
function Btn({ children, variant="primary", size="md", onClick, disabled, className="" }: {
  children: React.ReactNode; variant?: BtnV; size?: "sm"|"md"|"lg";
  onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const base = "inline-flex items-center gap-1.5 font-medium rounded transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed select-none";
  const sizes = { sm: "px-2.5 py-1.5 text-xs", md: "px-3.5 py-2 text-sm", lg: "px-5 py-2.5 text-sm" };
  const variants: Record<BtnV, string> = {
    primary:   "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.97] shadow-sm",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70 active:scale-[0.97]",
    ghost:     "bg-transparent text-foreground hover:bg-muted active:scale-[0.97]",
    danger:    "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.97] shadow-sm",
    success:   "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.97] shadow-sm",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
function Card({ children, className="" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-card rounded border border-border shadow-sm ${className}`}>{children}</div>;
}
function StatCard({ label, value, sub, trend, icon: Icon, color }: {
  label: string; value: string; sub?: string; trend?: number; icon: React.ElementType; color: string;
}) {
  return (
    <Card className="p-4 flex items-start gap-3">
      <div className={`p-2.5 rounded shrink-0 ${color}`}><Icon size={16} className="text-white" /></div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-foreground mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        {trend !== undefined && (
          <p className={`text-xs font-medium mt-1 flex items-center gap-1 ${trend >= 0 ? "text-emerald-600" : "text-red-500"}`}>
            <ArrowUpRight size={11} className={trend < 0 ? "rotate-90" : ""} />{Math.abs(trend)}% vs last period
          </p>
        )}
      </div>
    </Card>
  );
}
function TabBar({ tabs, active, onChange }: {
  tabs: { id: string; label: string; icon?: React.ElementType; count?: number }[];
  active: string; onChange: (id: string) => void;
}) {
  return (
    <div className="flex border-b border-border overflow-x-auto scrollbar-hide">
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={clsx("flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors shrink-0",
            active === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}>
          {t.icon && <t.icon size={14} />}{t.label}
          {t.count !== undefined && (
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${t.count > 0 ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Dashlet Widget (extracted from screenshot 1) ─────────────────────────────
// Replicates the AUST dashlet chrome: icon + title + refresh/collapse/close,
// optional date nav strip (< 30 June 2026 (Today) > 📅), collapsible body.

const TODAY_LABEL = "30 June 2026 (Today)";

function Dashlet({ icon: Icon, title, children, hasDateNav = false, visible = true, onHide }: {
  icon: React.ElementType; title: string; children: React.ReactNode;
  hasDateNav?: boolean; visible?: boolean; onHide?: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [spinning, setSpinning]   = useState(false);
  if (!visible) return null;

  function handleRefresh() { setSpinning(true); setTimeout(() => setSpinning(false), 700); }

  return (
    <div className="bg-card border border-[#ccc] rounded text-sm overflow-hidden shadow-sm">
      {/* Header chrome — matches AUST dashlet title bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border-b border-[#ddd]">
        <Icon size={14} className="text-muted-foreground shrink-0" />
        <span className="font-medium text-foreground flex-1 truncate text-sm">{title}</span>
        <div className="flex items-center gap-0">
          <button onClick={handleRefresh} title="Refresh"
            className="p-1 text-[#888] hover:text-primary transition-colors">
            <RefreshCw size={11} className={spinning ? "animate-spin" : ""} />
          </button>
          <button onClick={() => setCollapsed(v => !v)} title={collapsed ? "Expand" : "Collapse"}
            className="p-1 text-[#888] hover:text-foreground transition-colors">
            <ChevronUp size={11} className={clsx("transition-transform", collapsed && "rotate-180")} />
          </button>
          <button onClick={onHide} title="Close"
            className="p-1 text-[#888] hover:text-destructive transition-colors">
            <X size={11} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Date nav bar — matches AUST's per-dashlet date strip exactly */}
          {hasDateNav && (
            <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[#e5e5e5] bg-white">
              <button className="text-[#999] hover:text-foreground transition-colors"><ChevronLeft size={13} /></button>
              <span className="flex-1 text-center text-xs text-[#666]">{TODAY_LABEL}</span>
              <button className="text-[#999] hover:text-foreground transition-colors"><ChevronRight size={13} /></button>
              <CalendarDays size={12} className="text-[#999] ml-1" />
            </div>
          )}
          <div className="p-3 bg-white">{children}</div>
        </>
      )}
    </div>
  );
}

// ─── Dashlet content ──────────────────────────────────────────────────────────

function ExamsDashlet() {
  const exams = [
    { code: "CS401",  name: "Advanced Algorithms", date: "Jul 15", time: "08:00", room: "Exam Hall A" },
    { code: "MATH401",name: "Numerical Methods",   date: "Jul 8",  time: "10:00", room: "Math Hall" },
    { code: "CS402",  name: "Machine Learning",    date: "Jul 20", time: "13:00", room: "CS Lab 1" },
  ];
  return (
    <div className="space-y-2">
      {exams.map(e => (
        <div key={e.code} className="flex items-start gap-2 py-1.5 border-b border-gray-100 last:border-0">
          <div className="w-12 text-center bg-primary/10 rounded p-1 shrink-0">
            <p className="text-[9px] text-primary font-bold uppercase">{e.date.split(" ")[0]}</p>
            <p className="text-base font-bold text-primary leading-none">{e.date.split(" ")[1]}</p>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">{e.name}</p>
            <p className="text-[11px] text-muted-foreground font-mono">{e.code} · {e.time} · {e.room}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function FeesDashlet() {
  return (
    <div className="space-y-1.5">
      {[
        { label: "Tuition Fee",  val: "₱42,500.00", cls: "text-foreground" },
        { label: "Amount Paid",  val: "₱42,500.00", cls: "text-emerald-600 font-semibold" },
        { label: "Balance Due",  val: "₱0.00",      cls: "text-emerald-600 font-bold" },
      ].map((row, i, arr) => (
        <div key={row.label} className={`flex justify-between py-1 ${i < arr.length - 1 ? "border-b border-gray-100" : ""}`}>
          <span className="text-xs text-muted-foreground">{row.label}</span>
          <span className={`text-xs font-mono ${row.cls}`}>{row.val}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1.5 mt-2">
        <CheckCircle size={11} className="text-emerald-600 shrink-0" />
        <p className="text-[11px] text-emerald-700 font-medium">Account fully settled for this semester.</p>
      </div>
    </div>
  );
}

function TasksDashlet() {
  const tasks = [
    { task: "Thesis Proposal Submission", due: "Jul 15", urgent: true },
    { task: "CS401 Lab Report",           due: "Jul 5",  urgent: true },
    { task: "Group Project – CS403",      due: "Jul 22", urgent: false },
    { task: "MATH401 Problem Set",        due: "Jul 10", urgent: false },
  ];
  return (
    <div className="space-y-1">
      {tasks.map((t, i) => (
        <div key={i} className="flex items-center gap-2 py-1.5 border-b border-gray-100 last:border-0">
          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.urgent ? "bg-destructive" : "bg-amber-400"}`} />
          <p className="text-xs text-foreground flex-1 truncate">{t.task}</p>
          <span className={`text-[11px] font-mono font-semibold ${t.urgent ? "text-destructive" : "text-amber-600"}`}>{t.due}</span>
        </div>
      ))}
    </div>
  );
}

function TimetableDashlet() {
  const schedule = [
    { code: "CS401",   time: "08:00–09:00", room: "CS Lab 3" },
    { code: "MATH401", time: "10:00–11:00", room: "Math Lab" },
    { code: "HUM401",  time: "15:00–16:00", room: "Room 101" },
  ];
  return (
    <div className="space-y-1">
      {schedule.map((s, i) => (
        <div key={i} className="flex items-center gap-2 py-1.5 border-b border-gray-100 last:border-0">
          <div className="bg-primary/10 text-primary text-[10px] font-bold font-mono px-1.5 py-0.5 rounded shrink-0 w-24 text-center">{s.time}</div>
          <div>
            <p className="text-xs font-semibold font-mono text-foreground">{s.code}</p>
            <p className="text-[11px] text-muted-foreground">{s.room}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function EventsDashlet() {
  const events = [
    { name: "University Foundation Day", date: "Jul 12", type: "University" },
    { name: "IT Career Fair 2025",       date: "Jul 18", type: "Academic" },
    { name: "Research Symposium",        date: "Aug 2",  type: "Research" },
  ];
  return (
    <div className="space-y-1">
      {events.map((e, i) => (
        <div key={i} className="flex items-center gap-2 py-1.5 border-b border-gray-100 last:border-0">
          <CalendarDays size={12} className="text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-foreground truncate">{e.name}</p>
            <p className="text-[11px] text-muted-foreground">{e.type}</p>
          </div>
          <span className="text-[11px] font-mono text-muted-foreground">{e.date}</span>
        </div>
      ))}
    </div>
  );
}

function NewsDashlet() {
  const news = [
    { headline: "2nd Sem enrollment opens July 1",       date: "Jun 29" },
    { headline: "Scholarship applications close Jul 31", date: "Jun 28" },
    { headline: "New CS laboratory wing inaugurated",    date: "Jun 25" },
  ];
  return (
    <div className="space-y-1">
      {news.map((n, i) => (
        <div key={i} className="py-1.5 border-b border-gray-100 last:border-0">
          <p className="text-xs text-foreground leading-snug">{n.headline}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{n.date}</p>
        </div>
      ))}
    </div>
  );
}

function MeetingsDashlet() {
  const meetings = [
    { title: "Thesis Advisory Meeting", when: "Tomorrow 10:00", host: "Dr. Santos" },
    { title: "CS403 Study Group",       when: "Fri 15:00",      host: "Peer Group" },
    { title: "Dept. Orientation",       when: "Jul 5 09:00",    host: "Dept Chair" },
  ];
  return (
    <div className="space-y-1">
      {meetings.map((m, i) => (
        <div key={i} className="flex items-start gap-2 py-1.5 border-b border-gray-100 last:border-0">
          <Video size={12} className="text-primary mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">{m.title}</p>
            <p className="text-[11px] text-muted-foreground">{m.when} · {m.host}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Manage Dashlets panel (extracted from screenshot 1 "Manage Dashlets" btn) ─

const DASHLET_LIST = ["Examinations","Fees Due","Tasks Due","Timetable","Events","News","Online Meetings"];

function ManageDashletsPanel({ visible: open, onClose, enabled, onToggle }: {
  visible: boolean; onClose: () => void; enabled: Record<string, boolean>; onToggle: (n: string) => void;
}) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="fixed right-4 top-16 z-50 w-52 bg-white border border-[#ccc] rounded shadow-xl overflow-hidden">
        <div className="px-3 py-2.5 bg-[#f5f5f5] border-b border-[#ddd] flex items-center justify-between">
          <p className="text-xs font-bold text-foreground">Manage Dashlets</p>
          <button onClick={onClose} className="text-[#999] hover:text-foreground transition-colors"><X size={12} /></button>
        </div>
        <div className="p-1.5">
          {DASHLET_LIST.map(name => (
            <label key={name} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer">
              <div onClick={() => onToggle(name)}
                className={clsx("w-3.5 h-3.5 rounded border flex items-center justify-center cursor-pointer transition-colors",
                  enabled[name] ? "bg-primary border-primary" : "border-gray-400 bg-white"
                )}>
                {enabled[name] && <Check size={9} className="text-white" />}
              </div>
              <span className="text-sm text-foreground">{name}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

// ─── Student Dashboard ────────────────────────────────────────────────────────

function StudentDashboard() {
  const [tab, setTab]         = useState("overview");
  const [regStep, setRegStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [regDone, setRegDone] = useState(false);
  const [activeSem, setActiveSem] = useState(0);
  const [manageOpen, setManageOpen] = useState(false);
  const [dashlets, setDashlets] = useState<Record<string, boolean>>(
    Object.fromEntries(DASHLET_LIST.map(n => [n, true]))
  );

  const totalUnits = useMemo(
    () => selected.reduce((s, code) => s + (COURSES.find(c => c.code === code)?.units ?? 0), 0),
    [selected]
  );
  const allCourses = SEMESTERS.flatMap(s => s.courses);
  const cgpa = calcGPA(allCourses);

  function toggleCourse(code: string) {
    setSelected(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  }
  function submitReg() { setRegStep(3); setTimeout(() => setRegDone(true), 800); }
  function toggleDashlet(name: string) { setDashlets(d => ({ ...d, [name]: !d[name] })); }

  const TABS = [
    { id: "overview", label: "Overview",  icon: Home },
    { id: "register", label: "Register",  icon: BookMarked },
    { id: "results",  label: "Results",   icon: FileText },
    { id: "cgpa",     label: "CGPA Calc", icon: Calculator },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4">
      <ManageDashletsPanel visible={manageOpen} onClose={() => setManageOpen(false)} enabled={dashlets} onToggle={toggleDashlet} />

      <div className="sticky top-[84px] z-10 bg-background/95 backdrop-blur -mx-4 px-4 mb-4">
        <TabBar tabs={TABS} active={tab} onChange={setTab} />
      </div>

      {/* ── Overview: 3-column dashlet grid (matches AUST screenshot layout) ── */}
      {tab === "overview" && (
        <div className="pb-8">
          {/* "Manage Dashlets" button — top right, exactly as in screenshot */}
          <div className="flex justify-end mb-3">
            <button onClick={() => setManageOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#ccc] bg-white text-sm text-foreground rounded hover:bg-gray-50 transition-colors shadow-sm">
              <Settings2 size={13} /> Manage Dashlets
            </button>
          </div>

          {/* 3-column grid — left / middle / right, matching screenshot columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {/* Left column: Examinations, Fees Due, Tasks Due */}
            <div className="space-y-4">
              <Dashlet icon={BookOpen} title="Examinations" visible={dashlets["Examinations"]} onHide={() => toggleDashlet("Examinations")}>
                <ExamsDashlet />
              </Dashlet>
              <Dashlet icon={CreditCard} title="Fees Due" hasDateNav visible={dashlets["Fees Due"]} onHide={() => toggleDashlet("Fees Due")}>
                <FeesDashlet />
              </Dashlet>
              <Dashlet icon={ClipboardCheck} title="Tasks Due" hasDateNav visible={dashlets["Tasks Due"]} onHide={() => toggleDashlet("Tasks Due")}>
                <TasksDashlet />
              </Dashlet>
            </div>

            {/* Middle column: Timetable, Events + CGPA summary */}
            <div className="space-y-4">
              <Dashlet icon={Clock} title="Timetable" hasDateNav visible={dashlets["Timetable"]} onHide={() => toggleDashlet("Timetable")}>
                <TimetableDashlet />
              </Dashlet>
              <Dashlet icon={CalendarDays} title="Events" hasDateNav visible={dashlets["Events"]} onHide={() => toggleDashlet("Events")}>
                <EventsDashlet />
              </Dashlet>
              {/* CGPA quick-view */}
              <div className="bg-primary text-primary-foreground rounded p-4 border border-primary/30">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">Your CGPA</p>
                <p className="text-4xl font-bold font-mono">{cgpa.toFixed(3)}</p>
                <p className="text-xs opacity-60 mt-0.5">{allCourses.length} courses · {SEMESTERS.length} semesters</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="bg-white/10 rounded p-2 text-center">
                    <p className="text-lg font-bold">14</p>
                    <p className="text-[10px] opacity-60 uppercase">Units</p>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <p className="text-lg font-bold">4th</p>
                    <p className="text-[10px] opacity-60 uppercase">Year</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: News, Online Meetings, Notices */}
            <div className="space-y-4">
              <Dashlet icon={Newspaper} title="News" hasDateNav visible={dashlets["News"]} onHide={() => toggleDashlet("News")}>
                <NewsDashlet />
              </Dashlet>
              <Dashlet icon={Video} title="Online Meetings" hasDateNav visible={dashlets["Online Meetings"]} onHide={() => toggleDashlet("Online Meetings")}>
                <MeetingsDashlet />
              </Dashlet>
              <div className="bg-card border border-[#ccc] rounded shadow-sm text-sm overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 bg-[#f5f5f5] border-b border-[#ddd]">
                  <Bell size={13} className="text-muted-foreground" />
                  <span className="font-medium text-sm">Notices</span>
                </div>
                <div className="p-3 bg-white space-y-2">
                  {[
                    { icon: AlertCircle, cls: "text-blue-500",    text: "Registration closes July 3, 2026." },
                    { icon: CheckCircle, cls: "text-emerald-500", text: "Tuition balance cleared." },
                    { icon: Clock,       cls: "text-amber-500",   text: "Thesis deadline: July 15, 2026." },
                  ].map((n, i, arr) => (
                    <div key={i} className={`flex gap-2 items-start ${i < arr.length - 1 ? "pb-2 border-b border-gray-100" : ""}`}>
                      <n.icon size={13} className={`${n.cls} mt-0.5 shrink-0`} />
                      <p className="text-xs text-foreground">{n.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Register ── */}
      {tab === "register" && (
        <div className="max-w-lg mx-auto space-y-4 pb-8">
          <div className="flex items-center gap-1">
            {["Select Courses","Review","Done"].map((step, i) => (
              <div key={step} className="flex items-center gap-1 flex-1">
                <div className={clsx("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap",
                  regStep > i + 1 ? "bg-emerald-100 text-emerald-700" : regStep === i + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {regStep > i + 1 ? <Check size={11} /> : <span className="w-3.5 h-3.5 flex items-center justify-center rounded-full bg-white/20 text-[9px] font-bold">{i+1}</span>}
                  <span>{step}</span>
                </div>
                {i < 2 && <div className={`flex-1 h-px ${regStep > i + 1 ? "bg-emerald-300" : "bg-border"}`} />}
              </div>
            ))}
          </div>

          {regStep === 1 && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Unit limit: 21 per semester</p>
                  <p className={clsx("text-sm font-bold font-mono", totalUnits > 21 ? "text-destructive" : "text-foreground")}>{totalUnits} / 21 units</p>
                </div>
                <Btn variant="ghost" size="sm"><Filter size={13} /> Filter</Btn>
              </div>
              {totalUnits > 21 && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded">
                  <AlertCircle size={14} className="text-destructive shrink-0" />
                  <p className="text-xs text-destructive font-medium">Exceeded 21-unit limit. Please remove some courses.</p>
                </div>
              )}
              <div className="space-y-2.5">
                {COURSES.map(course => {
                  const sel = selected.includes(course.code);
                  return (
                    <div key={course.code} onClick={() => toggleCourse(course.code)}
                      className={clsx("p-3.5 rounded border transition-all cursor-pointer select-none",
                        sel ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/40 hover:bg-muted/30"
                      )}>
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-xs font-bold text-primary">{course.code}</span>
                            <Badge label={`${course.units} units`} variant="info" />
                            {course.slots <= 5 && <Badge label={`${course.slots} slots left`} variant="warning" />}
                          </div>
                          <p className="text-sm font-semibold">{course.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{course.schedule} · {course.room} · {course.instructor}{course.prereq ? ` · Prereq: ${course.prereq}` : ""}</p>
                        </div>
                        <div className={clsx("w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all",
                          sel ? "bg-primary border-primary" : "border-muted-foreground/40"
                        )}>
                          {sel && <Check size={11} className="text-white" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="sticky bottom-4 pt-2">
                <Btn variant="primary" size="lg" className="w-full justify-center"
                  disabled={selected.length === 0 || totalUnits > 21} onClick={() => setRegStep(2)}>
                  Review Selection ({selected.length} course{selected.length !== 1 ? "s" : ""}) <ChevronRight size={15} />
                </Btn>
              </div>
            </>
          )}

          {regStep === 2 && (
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <div className="px-4 py-2.5 bg-muted border-b border-border"><p className="text-sm font-semibold">Selected Courses</p></div>
                {selected.map((code, i) => {
                  const c = COURSES.find(x => x.code === code)!;
                  return (
                    <div key={code} className={`px-4 py-3 flex items-center gap-3 ${i < selected.length - 1 ? "border-b border-border" : ""}`}>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold">{c.title}</p>
                        <p className="text-xs text-muted-foreground font-mono">{c.code} · {c.schedule}</p>
                      </div>
                      <span className="text-sm font-mono text-muted-foreground">{c.units}u</span>
                      <button onClick={() => toggleCourse(code)} className="text-muted-foreground hover:text-destructive transition-colors"><X size={14} /></button>
                    </div>
                  );
                })}
                <div className="px-4 py-2.5 bg-muted/50 flex justify-between border-t border-border">
                  <span className="text-sm font-semibold">Total Units</span>
                  <span className="text-sm font-bold font-mono">{totalUnits}</span>
                </div>
              </Card>
              <Card className="p-4">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Academic Information</p>
                {[["Student","Maria A. Santos"],["Student ID","SOF24U10078"],["Programme","BS Computer Science"],["Year","4th Year"],["Semester","1st Sem, A.Y. 2025–2026"]].map(([k,v]) => (
                  <div key={k} className="flex justify-between text-sm py-1 border-b border-border last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </Card>
              <div className="flex gap-3">
                <Btn variant="secondary" size="lg" onClick={() => setRegStep(1)} className="flex-1 justify-center">Back</Btn>
                <Btn variant="primary" size="lg" onClick={submitReg} className="flex-1 justify-center">Confirm Registration</Btn>
              </div>
            </div>
          )}

          {regStep === 3 && (
            <div className="text-center py-10 space-y-5">
              {!regDone ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  <p className="text-sm text-muted-foreground">Processing your registration…</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={30} className="text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold" style={{ fontFamily: "Instrument Serif, serif" }}>Registration Submitted!</h3>
                    <p className="text-sm text-muted-foreground mt-1.5">Pending registrar approval.</p>
                  </div>
                  <Card className="p-4 text-left max-w-xs mx-auto">
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Reference</p>
                    <p className="font-mono text-sm font-bold text-primary">REG-2025-0912</p>
                    <p className="text-xs text-muted-foreground mt-1">30 June 2026 · 10:34 AM</p>
                    <p className="text-xs text-muted-foreground">{selected.length} courses · {totalUnits} units</p>
                  </Card>
                  <Btn variant="secondary" onClick={() => { setRegStep(1); setSelected([]); setRegDone(false); }}>Register Another Batch</Btn>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Results ── */}
      {tab === "results" && (
        <div className="space-y-4 pb-8">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {SEMESTERS.map((s, i) => (
              <button key={s.id} onClick={() => setActiveSem(i)}
                className={clsx("px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors",
                  activeSem === i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-secondary"
                )}>{s.label}</button>
            ))}
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    {["Course","Units","Grade","Remarks"].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SEMESTERS[activeSem].courses.map((c, i) => (
                    <tr key={c.code} className={`border-b border-border last:border-0 ${i % 2 === 1 ? "bg-muted/20" : ""}`}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{c.title}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{c.code}</p>
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs">{c.units}</td>
                      <td className={`px-4 py-3 text-center font-mono font-bold text-lg ${gradeColor(c.grade)}`}>{c.grade.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <Badge label={gradeLabel(c.grade)} variant={c.grade <= 1.5 ? "success" : c.grade <= 2.0 ? "info" : c.grade <= 3.0 ? "warning" : "danger"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-primary/5 border-t-2 border-primary/20">
                    <td className="px-4 py-3 text-sm font-bold">Semester GPA</td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold">{SEMESTERS[activeSem].courses.reduce((s, c) => s + c.units, 0)}</td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-lg text-primary">{calcGPA(SEMESTERS[activeSem].courses).toFixed(2)}</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Cumulative GPA (CGPA)</p>
              <p className="text-4xl font-bold text-primary mt-1 font-mono">{cgpa.toFixed(3)}</p>
              <p className="text-xs text-muted-foreground mt-1">{SEMESTERS.length} semesters · {allCourses.length} courses</p>
            </div>
            <Badge label={cgpa >= 3.5 ? "Latin Honors" : cgpa >= 3.0 ? "Good Standing" : "Regular"} variant={cgpa >= 3.5 ? "success" : "info"} />
          </Card>
        </div>
      )}

      {tab === "cgpa" && <CGPACalculator />}
    </div>
  );
}

function CGPACalculator() {
  const [entries, setEntries] = useState([
    { id: 1, course: "Thesis Writing I",      units: 3, grade: 1.5  },
    { id: 2, course: "Software Project Mgmt", units: 3, grade: 1.75 },
    { id: 3, course: "Professional Ethics",   units: 2, grade: 2.0  },
  ]);
  const [nextId, setNextId] = useState(4);
  const semGPA = calcGPA(entries);
  const cgpa   = calcGPA([...SEMESTERS.flatMap(s => s.courses), ...entries]);
  const GRADES = [1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0,4.0,5.0];

  function update(id: number, field: string, val: string | number) {
    setEntries(p => p.map(e => e.id === id ? { ...e, [field]: val } : e));
  }

  return (
    <div className="max-w-lg mx-auto space-y-4 pb-8">
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-5 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Projected Sem GPA</p>
          <p className="text-4xl font-bold text-primary font-mono mt-1">{semGPA.toFixed(3)}</p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Running CGPA</p>
          <p className="text-4xl font-bold text-foreground font-mono mt-1">{cgpa.toFixed(3)}</p>
        </Card>
      </div>
      <Card className="p-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>0.0</span>
          <span className="font-semibold text-foreground">Latin Honors ≥ 3.50</span>
          <span>4.0</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
            style={{ width: `${Math.min((cgpa / 4) * 100, 100)}%` }} />
        </div>
        <p className={clsx("text-xs font-semibold mt-2", cgpa >= 3.5 ? "text-emerald-600" : cgpa >= 3.0 ? "text-blue-600" : "text-amber-600")}>
          {cgpa >= 3.5 ? "On track for Latin Honors" : cgpa >= 3.0 ? "Good Academic Standing" : "Regular Standing"}
        </p>
      </Card>
      <Card className="overflow-hidden">
        <div className="px-4 py-2.5 bg-muted border-b border-border flex justify-between items-center">
          <p className="text-sm font-semibold">Current Semester Courses</p>
          <Btn variant="ghost" size="sm" onClick={() => { setEntries(p => [...p, { id: nextId, course: "", units: 3, grade: 1.5 }]); setNextId(n => n + 1); }}>
            <Plus size={13} /> Add
          </Btn>
        </div>
        <div className="divide-y divide-border">
          {entries.map(e => (
            <div key={e.id} className="px-4 py-3 flex items-center gap-2">
              <input placeholder="Course name" value={e.course} onChange={ev => update(e.id, "course", ev.target.value)}
                className="flex-1 text-sm bg-muted/40 rounded px-3 py-1.5 border border-border focus:outline-none focus:ring-1 focus:ring-ring min-w-0" />
              <select value={e.units} onChange={ev => update(e.id, "units", Number(ev.target.value))}
                className="w-14 text-sm bg-muted/40 rounded px-2 py-1.5 border border-border focus:outline-none focus:ring-1 focus:ring-ring">
                {[1,2,3,4,5,6].map(u => <option key={u} value={u}>{u}u</option>)}
              </select>
              <select value={e.grade} onChange={ev => update(e.id, "grade", Number(ev.target.value))}
                className={`w-20 text-sm rounded px-2 py-1.5 border border-border focus:outline-none focus:ring-1 focus:ring-ring font-mono font-bold bg-muted/40 ${gradeColor(e.grade)}`}>
                {GRADES.map(g => <option key={g} value={g}>{g.toFixed(2)}</option>)}
              </select>
              {entries.length > 1 && (
                <button onClick={() => setEntries(p => p.filter(x => x.id !== e.id))} className="text-muted-foreground hover:text-destructive transition-colors"><X size={14} /></button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Registrar Dashboard ──────────────────────────────────────────────────────

function RegistrarDashboard() {
  const [tab, setTab] = useState("registrations");
  const [search, setSearch] = useState("");
  const [regs, setRegs] = useState(PENDING_REG.map(r => ({ ...r, resolved: false, resolution: "" as ""|"approved"|"rejected" })));

  const pending  = regs.filter(r => !r.resolved);
  const resolved = regs.filter(r => r.resolved);
  const filtered = STUDENT_RECORDS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.id.includes(search) || s.program.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "Instrument Serif, serif" }}>Registrar Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-0.5">A.Y. 2025–2026 · 1st Semester · AUST, Abuja</p>
        </div>
        <Btn variant="secondary" size="sm"><Download size={13} /> Export</Btn>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-5">
        <StatCard label="Total Enrollment" value="1,948" sub="Active this semester" trend={2.8} icon={Users} color="bg-primary" />
        <StatCard label="Pending Approvals" value={String(pending.length)} sub="Awaiting action" icon={Clock} color="bg-amber-500" />
        <StatCard label="Processed Today" value={String(resolved.length)} sub="Approved or rejected" icon={CheckCircle} color="bg-emerald-600" />
      </div>
      <div className="mb-4">
        <TabBar tabs={[{ id: "registrations", label: "Pending Registrations", count: pending.length },{ id: "records", label: "Student Records Ledger" }]} active={tab} onChange={setTab} />
      </div>

      {tab === "registrations" && (
        <div className="space-y-3 pb-8">
          {pending.length === 0 && (
            <div className="text-center py-16"><CheckCircle size={36} className="mx-auto mb-3 text-emerald-400" /><p className="text-sm text-muted-foreground font-medium">All registrations processed.</p></div>
          )}
          {regs.map(item => (
            <Card key={item.id} className={clsx("p-4", item.resolved && "opacity-55")}>
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="font-mono text-[11px] text-muted-foreground font-semibold">{item.id}</span>
                    {item.note && <Badge label="Override Request" variant="warning" />}
                    {item.resolved && <Badge label={item.resolution === "approved" ? "Approved" : "Rejected"} variant={item.resolution === "approved" ? "success" : "danger"} />}
                  </div>
                  <p className="text-sm font-bold">{item.student}</p>
                  <p className="text-xs text-muted-foreground font-mono">{item.sid}</p>
                  <p className="text-sm mt-1">{item.course} <span className="text-muted-foreground">· {item.units} units</span></p>
                  {item.note && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-1.5 mt-2">{item.note}</p>}
                </div>
                {!item.resolved && (
                  <div className="flex gap-2 shrink-0">
                    <Btn variant="danger" size="sm" onClick={() => setRegs(p => p.map(r => r.id === item.id ? {...r, resolved:true, resolution:"rejected"} : r))}>
                      <X size={12} /> Reject
                    </Btn>
                    <Btn variant="success" size="sm" onClick={() => setRegs(p => p.map(r => r.id === item.id ? {...r, resolved:true, resolution:"approved"} : r))}>
                      <Check size={12} /> Approve
                    </Btn>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "records" && (
        <div className="space-y-4 pb-8">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input placeholder="Search by name, Student ID, or programme…" value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded bg-card focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <Btn variant="secondary" size="md"><Filter size={13} /> Filter</Btn>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    {["Student ID","Full Name","Programme","Yr","GPA","Units","Status","Balance",""].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.id} className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${i % 2 === 1 ? "bg-muted/10" : ""}`}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{s.id}</td>
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">{s.name}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">{s.program}</td>
                      <td className="px-4 py-3 text-center text-xs font-mono">{s.year}</td>
                      <td className={`px-4 py-3 font-mono font-bold ${gradeColor(s.gpa)}`}>{s.gpa.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center font-mono text-xs">{s.units}</td>
                      <td className="px-4 py-3"><Badge label={s.status} variant={s.status==="Regular"?"success":s.status==="Irregular"?"warning":"muted"} /></td>
                      <td className="px-4 py-3 font-mono text-xs">{s.balance>0?<span className="text-destructive font-semibold">{fmtPeso(s.balance)}</span>:<span className="text-emerald-600 font-medium">Cleared</span>}</td>
                      <td className="px-4 py-3"><Btn variant="ghost" size="sm"><Eye size={13} /></Btn></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 bg-muted/50 border-t border-border flex justify-between text-xs text-muted-foreground">
              <span>Showing {filtered.length} of {STUDENT_RECORDS.length} records</span>
              <span>Last updated: 30 Jun 2026 · 09:47 AM</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── Finance Dashboard ────────────────────────────────────────────────────────

function FinanceDashboard() {
  const [tab, setTab] = useState("payments");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = PAYMENTS.filter(p => {
    const ms = p.student.toLowerCase().includes(search.toLowerCase()) || p.sid.includes(search);
    const mf = statusFilter === "All" || p.status === statusFilter;
    return ms && mf;
  });

  const totalCollected   = PAYMENTS.reduce((s, p) => s + p.paid, 0);
  const totalOutstanding = PAYMENTS.reduce((s, p) => s + p.balance, 0);
  const paidCount        = PAYMENTS.filter(p => p.status === "Paid").length;
  const partialCount     = PAYMENTS.filter(p => p.status === "Partial").length;
  const unpaidCount      = PAYMENTS.filter(p => p.status === "Unpaid").length;
  const statusVariant: Record<string, BadgeVariant> = { Paid:"success", Partial:"warning", Unpaid:"danger", "On Leave":"muted" };

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "Instrument Serif, serif" }}>Finance Office</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Tuition payment tracking · AUST, Abuja · A.Y. 2025–2026</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
          <Shield size={12} className="text-emerald-600" /><span>Secured · TLS 1.3</span>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total Collected" value={`₦${(totalCollected/1000).toFixed(0)}K`} sub="This semester" trend={8.2} icon={TrendingUp} color="bg-primary" />
        <StatCard label="Outstanding" value={`₦${(totalOutstanding/1000).toFixed(0)}K`} sub={`${partialCount+unpaidCount} accounts`} icon={AlertCircle} color="bg-amber-500" />
        <StatCard label="Fully Paid" value={String(paidCount)} sub="Student accounts" icon={CheckCircle} color="bg-emerald-600" />
        <StatCard label="Unpaid" value={String(unpaidCount)} sub="Overdue accounts" icon={Clock} color="bg-red-700" />
      </div>
      <div className="mb-4">
        <TabBar tabs={[{ id:"payments", label:"Payment Tracker" },{ id:"reports", label:"Reports & Export" }]} active={tab} onChange={setTab} />
      </div>

      {tab === "payments" && (
        <div className="space-y-4 pb-8">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-48 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input placeholder="Search student or ID…" value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded bg-card focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="flex gap-1">
              {["All","Paid","Partial","Unpaid"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={clsx("px-3 py-2 text-xs font-semibold rounded transition-colors",
                    statusFilter===s ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-secondary"
                  )}>{s}</button>
              ))}
            </div>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    {["Reference","Student","Tuition","Paid","Balance","Status","Date","Method"].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <tr key={p.id} className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${i%2===1?"bg-muted/10":""}`}>
                      <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground font-semibold">{p.id}</td>
                      <td className="px-4 py-3"><p className="font-semibold whitespace-nowrap">{p.student}</p><p className="text-xs text-muted-foreground font-mono">{p.sid}</p></td>
                      <td className="px-4 py-3 font-mono text-xs">{p.tuition>0?fmtPeso(p.tuition):"—"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-emerald-600 font-semibold">{p.paid>0?fmtPeso(p.paid):"—"}</td>
                      <td className={`px-4 py-3 font-mono text-xs font-semibold ${p.balance>0?"text-destructive":p.tuition>0?"text-emerald-600":"text-muted-foreground"}`}>
                        {p.balance>0?fmtPeso(p.balance):p.tuition>0?"Cleared":"—"}
                      </td>
                      <td className="px-4 py-3"><Badge label={p.status} variant={statusVariant[p.status]} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{p.date}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{p.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 bg-muted/50 border-t border-border flex justify-between text-xs text-muted-foreground">
              <span>{filtered.length} records</span>
              <span>Collection rate: {Math.round((totalCollected/(totalCollected+totalOutstanding))*100)}%</span>
            </div>
          </Card>
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-5 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label:"Collection Rate", value:`${Math.round((totalCollected/(totalCollected+totalOutstanding))*100)}%`, sub:"of total tuition collected" },
              { label:"Active Payors",   value:String(PAYMENTS.filter(p=>p.tuition>0).length), sub:"Fee-paying students" },
              { label:"Scholarships",    value:"1", sub:"Full waiver accounts" },
            ].map(s => (
              <Card key={s.label} className="p-5">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{s.label}</p>
                <p className="text-3xl font-bold text-foreground mt-1 font-mono">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
              </Card>
            ))}
          </div>
          <Card className="p-5">
            <h3 className="text-sm font-semibold mb-4">Payment Status Distribution</h3>
            <div className="space-y-3.5">
              {[
                { label:"Fully Paid",       count:paidCount,    bar:"bg-emerald-500" },
                { label:"Partial Payment",  count:partialCount, bar:"bg-amber-500" },
                { label:"Unpaid / Overdue", count:unpaidCount,  bar:"bg-red-600" },
                { label:"On Leave",         count:PAYMENTS.filter(p=>p.status==="On Leave").length, bar:"bg-slate-400" },
              ].map(row => (
                <div key={row.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-mono font-semibold">{row.count} / {PAYMENTS.length}</span>
                  </div>
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${row.bar} rounded-full`} style={{ width:`${(row.count/PAYMENTS.length)*100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Btn variant="primary" size="lg" className="justify-center"><Download size={14} /> Export PDF Report</Btn>
            <Btn variant="secondary" size="lg" className="justify-center"><Download size={14} /> Export CSV</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── President Dashboard ──────────────────────────────────────────────────────

function PresidentDashboard() {
  const [period, setPeriod] = useState("AY 2025–2026");
  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "Instrument Serif, serif" }}>Executive Suite</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Institutional analytics · AUST, Abuja</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={period} onChange={e => setPeriod(e.target.value)}
            className="text-sm border border-border rounded px-3 py-2 bg-card focus:outline-none focus:ring-2 focus:ring-ring">
            {["AY 2025–2026","AY 2024–2025","AY 2023–2024"].map(p => <option key={p}>{p}</option>)}
          </select>
          <Btn variant="secondary" size="sm"><Download size={13} /> Export</Btn>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total Enrollment" value="1,948" sub="Target: 1,950" trend={3.1} icon={Users} color="bg-primary" />
        <StatCard label="Revenue YTD" value="₦57.4M" sub="vs ₦51.2M last year" trend={12.1} icon={TrendingUp} color="bg-emerald-600" />
        <StatCard label="Avg CGPA" value="2.34" sub="All programmes" icon={Award} color="bg-violet-600" />
        <StatCard label="Graduation Rate" value="94.2%" sub="Class of 2024–2025" trend={1.8} icon={GraduationCap} color="bg-cyan-600" />
      </div>
      <Card className="p-5 mb-5">
        <h3 className="text-sm font-semibold mb-4">Operational Health Check</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:"Enrollment Pipeline",  status:"On Track",     pct:99.9, color:"text-emerald-600", bar:"bg-emerald-500" },
            { label:"Registration Process", status:"Active — 76%", pct:76,   color:"text-blue-600",   bar:"bg-blue-500" },
            { label:"Fee Collection",       status:"On Track",     pct:83,   color:"text-emerald-600", bar:"bg-emerald-500" },
            { label:"Admin Pipeline",       status:"Needs Review", pct:62,   color:"text-amber-600",  bar:"bg-amber-500" },
          ].map(h => (
            <div key={h.label} className="p-3.5 bg-muted/40 hover:bg-muted/70 rounded transition-colors">
              <p className="text-xs font-semibold text-muted-foreground">{h.label}</p>
              <p className={`text-sm font-bold mt-1.5 ${h.color}`}>{h.status}</p>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className={`h-full ${h.bar} rounded-full`} style={{ width:`${h.pct}%` }} />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 font-mono">{h.pct}% complete</p>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4">Enrollment Trend vs. Target</h3>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={ENROLLMENT_TREND} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B1515" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8B1515" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="month" tick={{ fontSize:11, fill:"#9CA3AF" }} tickLine={false} />
              <YAxis tick={{ fontSize:11, fill:"#9CA3AF" }} domain={[1700,2000]} tickLine={false} />
              <Tooltip contentStyle={{ fontSize:12, borderRadius:4, border:"1px solid var(--border)" }} />
              <Area type="monotone" dataKey="target" stroke="#CBD5E1" strokeDasharray="4 3" strokeWidth={1.5} fill="none" name="Target" />
              <Area type="monotone" dataKey="enrolled" stroke="#8B1515" strokeWidth={2.5} fill="url(#enrollGrad)" name="Enrolled" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-3">Programme Distribution</h3>
          <ResponsiveContainer width="100%" height={155}>
            <PieChart>
              <Pie data={PROGRAM_DIST} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} dataKey="value">
                {PROGRAM_DIST.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize:12, borderRadius:4, border:"1px solid var(--border)" }} formatter={(val:number) => [val.toLocaleString(), ""]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {PROGRAM_DIST.map(p => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor:p.color }} />
                  <span className="text-muted-foreground">{p.name}</span>
                </div>
                <span className="font-mono font-bold">{p.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card className="p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Revenue vs. Expenses (₦ Millions)</h3>
          <Badge label="Jan – Jun 2025" variant="info" />
        </div>
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={REVENUE_DATA} margin={{ top:5, right:5, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis dataKey="month" tick={{ fontSize:11, fill:"#9CA3AF" }} tickLine={false} />
            <YAxis tick={{ fontSize:11, fill:"#9CA3AF" }} tickLine={false} />
            <Tooltip contentStyle={{ fontSize:12, borderRadius:4, border:"1px solid var(--border)" }} formatter={(val:number, name:string) => [`₦${val}M`, name]} />
            <Legend wrapperStyle={{ fontSize:12, paddingTop:12 }} />
            <Bar dataKey="revenue" name="Revenue" fill="#8B1515" radius={[4,4,0,0]} />
            <Bar dataKey="expenses" name="Expenses" fill="#CBD5E1" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

// ─── Login Page (faithfully matches screenshot 2) ─────────────────────────────

function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [userId,   setUserId]   = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!userId.trim() || !password.trim()) { setError("Please enter your username and password."); return; }
    setLoading(true);
    setTimeout(() => {
      const match = DEMO_ACCOUNTS.find(a =>
        a.userId.toLowerCase() === userId.trim().toLowerCase() && a.password === password
      );
      if (match) {
        onLogin({ roleId: match.roleId, name: match.name, userId: match.userId, subtitle: match.subtitle });
      } else {
        setError("Invalid username or password. Please try again.");
        setLoading(false);
      }
    }, 800);
  }

  function quickLogin(account: typeof DEMO_ACCOUNTS[0]) {
    setUserId(account.userId); setPassword(account.password); setError(""); setLoading(true);
    setTimeout(() => onLogin({ roleId: account.roleId, name: account.name, userId: account.userId, subtitle: account.subtitle }), 600);
  }

  return (
    /* Gray page background — #D5D5D5 from screenshot */
    <div className="min-h-screen bg-[#D5D5D5] flex flex-col items-center justify-center px-4 py-10">
      {/* White card — matches screenshot dimensions and styling */}
      <div className="w-full max-w-[440px] bg-white border border-gray-300 rounded shadow-md overflow-hidden">
        {/* Card title */}
        <div className="px-6 pt-6 pb-4 text-center border-b border-gray-200">
          <h1 className="text-base font-bold text-gray-900 leading-snug">
            African University of Science and Technology
          </h1>
        </div>

        {/* Body: [logo] | vertical divider | [form] */}
        <div className="flex items-center px-5 py-6 gap-0">
          {/* Crest — matches screenshot left side */}
          <div className="flex flex-col items-center justify-center pr-5 shrink-0 w-[110px]">
            <AUSTCrest size={88} />
          </div>

          {/* Vertical divider */}
          <div className="w-px self-stretch bg-gray-200 mx-2 shrink-0" />

          {/* Login form — right side, matches screenshot inputs + button */}
          <form onSubmit={handleSubmit} className="flex-1 pl-5 space-y-3" noValidate>
            {/* Username / Student ID input */}
            <input
              type="text"
              placeholder="SOF24U10078"
              value={userId}
              onChange={e => setUserId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-[#FFFDE8] placeholder:text-gray-400"
              autoComplete="username"
            />

            {/* Password input */}
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-9 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-[#FFFDE8] placeholder:text-gray-400"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {/* Error message */}
            {error && (
              <p className="text-xs text-red-600 font-medium flex items-start gap-1">
                <AlertCircle size={12} className="mt-0.5 shrink-0" />{error}
              </p>
            )}

            {/* Login button + Forgot password — matches screenshot */}
            <div className="flex items-center gap-4 pt-1">
              <button type="submit" disabled={loading}
                className="flex items-center justify-center gap-1.5 bg-primary text-white text-sm font-semibold px-5 py-2 rounded hover:bg-primary/90 active:scale-[0.97] transition-all disabled:opacity-60 shadow-sm focus:outline-none">
                {loading
                  ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Logging in…</>
                  : "Login"}
              </button>
              <button type="button" className="text-xs text-gray-500 hover:text-primary hover:underline transition-colors">
                Forgot Password?
              </button>
            </div>
          </form>
        </div>

        {/* Quick demo access strip */}
        <div className="border-t border-gray-200 bg-gray-50 px-5 py-4">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Quick demo access</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map(account => {
              const meta = USER_ROLES.find(r => r.id === account.roleId)!;
              const Icon = meta.icon;
              const colors: Record<RoleId, string> = {
                student:   "text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100",
                registrar: "text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100",
                finance:   "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100",
                president: "text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100",
              };
              return (
                <button key={account.roleId} onClick={() => quickLogin(account)} disabled={loading}
                  className={`flex items-center gap-2 px-3 py-2 rounded border text-xs font-medium text-left transition-all active:scale-[0.97] disabled:opacity-50 ${colors[account.roleId]}`}>
                  <Icon size={13} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{meta.label}</p>
                    <p className="text-[10px] opacity-60 font-mono truncate">{account.userId}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* "Powered by AUST ICT" — matches screenshot footer */}
      <p className="mt-4 text-xs text-gray-500">
        Powered by <span className="text-primary font-semibold">AUST ICT</span>
      </p>
    </div>
  );
}

// ─── MFA Page ─────────────────────────────────────────────────────────────────

function MFAPage({ user, onVerify, onBack }: { user: User; onVerify: () => void; onBack: () => void }) {
  const [code, setCode]     = useState(["","","","","",""]);
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);
  const [timer, setTimer]   = useState(30);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  function handleDigit(i: number, val: string) {
    if (!/^\d?$/.test(val)) return;
    const next = [...code]; next[i] = val; setCode(next); setError("");
    if (val && i < 5) inputRefs.current[i + 1]?.focus();
  }
  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[i] && i > 0) inputRefs.current[i - 1]?.focus();
  }
  function handlePaste(e: React.ClipboardEvent) {
    const digits = e.clipboardData.getData("text").replace(/\D/g,"").slice(0,6);
    if (digits.length === 6) { setCode(digits.split("")); inputRefs.current[5]?.focus(); }
  }
  function verify() {
    if (code.join("").length < 6) { setError("Please enter the complete 6-digit code."); return; }
    setLoading(true);
    setTimeout(() => { onVerify(); }, 700);
  }

  return (
    <div className="min-h-screen bg-[#D5D5D5] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-gray-300 rounded shadow-md overflow-hidden">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 text-center">
          <h1 className="text-sm font-bold text-gray-900">African University of Science and Technology</h1>
          <p className="text-xs text-gray-500 mt-0.5">Two-Factor Authentication</p>
        </div>
        <div className="px-6 py-6">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Smartphone size={22} className="text-primary" />
            </div>
          </div>
          <p className="text-xs text-center text-gray-600 mb-5">
            Enter the 6-digit code for <span className="font-bold font-mono text-gray-900">{user.userId}</span>
          </p>
          <div className="flex gap-2 justify-center mb-4" onPaste={handlePaste}>
            {code.map((digit, i) => (
              <input key={i} ref={el => { inputRefs.current[i] = el; }}
                type="text" inputMode="numeric" maxLength={1} value={digit}
                onChange={e => handleDigit(i, e.target.value)} onKeyDown={e => handleKeyDown(i, e)}
                className={clsx("w-10 h-12 rounded border-2 text-center text-lg font-bold text-foreground bg-[#FFFDE8] transition-all focus:outline-none",
                  digit ? "border-primary bg-primary/5" : "border-gray-300",
                  error && "border-destructive bg-red-50"
                )}
              />
            ))}
          </div>
          {error && <p className="text-xs text-destructive text-center font-medium mb-3">{error}</p>}
          <p className="text-center text-[11px] text-gray-400 mb-4">Any 6 digits work — try <span className="font-mono font-bold text-primary">123456</span></p>
          <button onClick={verify} disabled={loading || code.join("").length < 6}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white text-sm font-semibold py-2.5 rounded hover:bg-primary/90 active:scale-[0.97] transition-all disabled:opacity-50 focus:outline-none">
            {loading ? <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />Verifying…</> : "Verify & Continue"}
          </button>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
            <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors">
              <ChevronLeft size={13} /> Back to login
            </button>
            <button onClick={() => { setResent(true); setTimer(30); setCode(["","","","","",""]); }} disabled={timer > 0}
              className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
              <RefreshCw size={11} />{timer > 0 ? `Resend in ${timer}s` : "Resend code"}
            </button>
          </div>
          {resent && <p className="text-[11px] text-emerald-600 text-center mt-2 flex items-center justify-center gap-1"><CheckCircle size={11} />Code resent.</p>}
        </div>
      </div>
      <p className="mt-4 text-xs text-gray-500">Powered by <span className="text-primary font-semibold">AUST ICT</span></p>
    </div>
  );
}

// ─── Portal Shell ─────────────────────────────────────────────────────────────

function PortalShell({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const roleInfo = USER_ROLES.find(r => r.id === user.roleId)!;
  const RoleIcon = roleInfo.icon;

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Crimson top nav — matches AUST screenshot 1 navbar */}
      <header className="h-[38px] bg-primary text-primary-foreground sticky top-0 z-30 flex items-center gap-2 px-3 shadow-md">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded bg-white/20 flex items-center justify-center shrink-0 overflow-hidden">
            <AUSTCrest size={22} />
          </div>
          <span className="font-semibold text-sm hidden lg:block truncate">African University of Science and Technology</span>
          <span className="font-semibold text-sm lg:hidden">AUST</span>
        </div>
        <div className="flex-1" />
        {/* Search — matches screenshot */}
        <div className="hidden sm:flex items-center gap-1.5 bg-white/10 hover:bg-white/15 transition-colors rounded px-2.5 py-1 border border-white/20 w-56">
          <Search size={11} className="opacity-60 shrink-0" />
          <input value={searchVal} onChange={e => setSearchVal(e.target.value)}
            placeholder="Search Actions, Events and People"
            className="flex-1 bg-transparent text-xs text-white placeholder:text-white/50 focus:outline-none min-w-0" />
        </div>
        <button className="relative p-1 hover:bg-white/10 rounded transition-colors">
          <Bell size={15} className="opacity-80" />
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full text-[7px] flex items-center justify-center font-black">3</span>
        </button>
        <div className="relative">
          <button onClick={() => setMenuOpen(v => !v)}
            className="flex items-center gap-1 p-1 hover:bg-white/10 rounded transition-colors">
            <div className="w-5 h-5 rounded-full bg-white/25 border border-white/30 flex items-center justify-center text-[9px] font-bold">
              {user.name.split(" ").map(n => n[0]).slice(0,2).join("")}
            </div>
            <ChevronDown size={10} className={clsx("opacity-70 transition-transform", menuOpen && "rotate-180")} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-200 rounded shadow-xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{user.userId}</p>
                <p className="text-xs text-muted-foreground">{user.subtitle}</p>
              </div>
              <div className="p-1">
                <button className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-muted-foreground hover:bg-gray-50 hover:text-foreground transition-colors">
                  <Shield size={13} /> Account Security
                </button>
              </div>
              <div className="px-1 pb-1 border-t border-gray-200 pt-1">
                <button onClick={onLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-destructive hover:bg-red-50 font-medium transition-colors">
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {menuOpen && <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />}

      {/* Role strip */}
      <div className="bg-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-0.5 bg-primary/10 rounded"><RoleIcon size={12} className="text-primary" /></div>
            <span className="text-sm font-semibold text-foreground">{roleInfo.label}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-sm text-muted-foreground">{user.subtitle}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="hidden sm:inline">Session active · {TODAY_LABEL}</span>
          </div>
        </div>
      </div>

      <main className="py-5">
        {user.roleId === "student"   && <StudentDashboard />}
        {user.roleId === "registrar" && <RegistrarDashboard />}
        {user.roleId === "finance"   && <FinanceDashboard />}
        {user.roleId === "president" && <PresidentDashboard />}
      </main>

      {/* Footer — "Powered by AUST ICT" matching screenshot */}
      <footer className="border-t border-border py-3 px-4 mt-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>© 2026 African University of Science and Technology</span>
          <span>Powered by <span className="text-primary font-semibold">AUST ICT</span></span>
        </div>
      </footer>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState<AuthStep>("login");
  const [user, setUser] = useState<User | null>(null);

  function handleLogin(u: User)  { setUser(u); setStep("mfa"); }
  function handleVerify()        { setStep("portal"); }
  function handleLogout()        { setStep("login"); setUser(null); }

  if (step === "login")          return <LoginPage onLogin={handleLogin} />;
  if (step === "mfa"    && user) return <MFAPage user={user} onVerify={handleVerify} onBack={() => setStep("login")} />;
  if (step === "portal" && user) return <PortalShell user={user} onLogout={handleLogout} />;
  return null;
}
