import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AIChatbot } from "@/components/AIChatbot";
import { AppSidebar } from "@/components/AppSidebar";
import {
  Bell, AlertTriangle, ShieldCheck, Clock, X, Search,
  LayoutDashboard, Users, UserCircle, CalendarDays, MapPinCheck,
  FileText, FileUp, DollarSign, Receipt, BarChart3, Settings,
  GraduationCap, LogOut, User as UserIcon,
} from "lucide-react";
import { getPerthDate } from "@/lib/perth-time";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

interface NotificationItem {
  id: string;
  icon: typeof AlertTriangle;
  iconColor: string;
  title: string;
  description: string;
  href: string;
  time?: string;
}

interface NavCommandItem {
  label: string;
  group: string;
  icon: typeof LayoutDashboard;
  href: string;
  keywords?: string;
  adminOnly?: boolean;
}

const NAV_COMMANDS: NavCommandItem[] = [
  // Overview
  { label: "Dashboard", group: "Overview", icon: LayoutDashboard, href: "/", adminOnly: true, keywords: "home overview metrics stats" },
  // People
  { label: "Staff", group: "People", icon: Users, href: "/staff", adminOnly: true, keywords: "team workers employees" },
  { label: "Clients", group: "People", icon: UserCircle, href: "/clients", keywords: "participants ndis aged care" },
  // Shifts
  { label: "Roster", group: "Shifts", icon: CalendarDays, href: "/roster", keywords: "schedule shifts calendar" },
  { label: "Check-In", group: "Shifts", icon: MapPinCheck, href: "/check-in", keywords: "gps shift start clock in" },
  { label: "Timesheets", group: "Shifts", icon: Clock, href: "/timesheets", keywords: "hours worked pay" },
  { label: "Invoices", group: "Shifts", icon: Receipt, href: "/invoices", keywords: "billing payments" },
  // Records
  { label: "Case Notes", group: "Records", icon: FileText, href: "/case-notes", keywords: "progress notes daily reports" },
  { label: "Incidents", group: "Records", icon: AlertTriangle, href: "/incidents", keywords: "report safety harm" },
  // Compliance
  { label: "My Certs", group: "Compliance", icon: FileUp, href: "/my-compliance", keywords: "certifications documents expiry" },
  { label: "Compliance", group: "Compliance", icon: ShieldCheck, href: "/compliance", adminOnly: true, keywords: "ndis aged care audit" },
  // Finance
  { label: "Financials", group: "Finance", icon: DollarSign, href: "/financials", adminOnly: true, keywords: "revenue expenses budget" },
  { label: "Reports", group: "Finance", icon: BarChart3, href: "/reports", adminOnly: true, keywords: "analytics insights data" },
  // Other
  { label: "Onboarding", group: "Other", icon: GraduationCap, href: "/onboarding", keywords: "training getting started" },
  { label: "Settings", group: "Other", icon: Settings, href: "/settings", adminOnly: true, keywords: "preferences configuration admin" },
];

export function AppLayout({ children, title }: AppLayoutProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();

  // Close notification panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen]);

  // Cmd/Ctrl + K to open command palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const { data: openIncidents = 0 } = useQuery({
    queryKey: ["notif-incidents"],
    queryFn: async () => {
      const { count } = await supabase.from("incidents").select("*", { count: "exact", head: true }).in("status", ["open", "investigating"]);
      return count ?? 0;
    },
  });

  const { data: complianceAlerts = 0 } = useQuery({
    queryKey: ["notif-compliance"],
    queryFn: async () => {
      const { count } = await supabase.from("compliance_records").select("*", { count: "exact", head: true }).in("status", ["expiring_soon", "expired"]);
      return count ?? 0;
    },
  });

  const { data: activeCheckins = 0 } = useQuery({
    queryKey: ["notif-checkins"],
    queryFn: async () => {
      const today = getPerthDate();
      const { count } = await supabase.from("shift_checkins").select("*", { count: "exact", head: true }).eq("shift_date", today).eq("status", "checked_in");
      return count ?? 0;
    },
  });

  const notifications: NotificationItem[] = [];
  if (openIncidents > 0) {
    notifications.push({
      id: "incidents",
      icon: AlertTriangle,
      iconColor: "text-destructive bg-destructive/10",
      title: `${openIncidents} Open Incident${openIncidents > 1 ? "s" : ""}`,
      description: "Requires immediate attention",
      href: "/incidents",
    });
  }
  if (complianceAlerts > 0) {
    notifications.push({
      id: "compliance",
      icon: ShieldCheck,
      iconColor: "text-warning bg-warning/10",
      title: `${complianceAlerts} Compliance Alert${complianceAlerts > 1 ? "s" : ""}`,
      description: "Expiring or expired records",
      href: "/compliance",
    });
  }
  if (activeCheckins > 0) {
    notifications.push({
      id: "checkins",
      icon: Clock,
      iconColor: "text-primary bg-primary/10",
      title: `${activeCheckins} Active Check-in${activeCheckins > 1 ? "s" : ""}`,
      description: "Staff currently on shift",
      href: "/check-in",
    });
  }

  const totalAlerts = openIncidents + complianceAlerts;

  const displayName =
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "User";
  const displayEmail = user?.email || "";

  const initials = user?.user_metadata?.display_name
    ? user.user_metadata.display_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() ?? "??";

  // Filter command palette items by role
  const visibleCommands = NAV_COMMANDS.filter((c) => !c.adminOnly || isAdmin);
  const groupedCommands = visibleCommands.reduce<Record<string, NavCommandItem[]>>((acc, item) => {
    (acc[item.group] = acc[item.group] || []).push(item);
    return acc;
  }, {});

  const handleCommandSelect = (href: string) => {
    setCmdOpen(false);
    navigate(href);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Professional Header */}
          <header className="h-14 flex items-center justify-between bg-white border-b border-border/60 px-4 shrink-0 shadow-sm">
            <div className="flex items-center gap-3">
              <SidebarTrigger
                aria-label="Toggle sidebar"
                className="text-muted-foreground hover:text-foreground h-8 w-8 rounded-lg hover:bg-secondary transition-colors"
              />
              {title && (
                <div className="flex items-center gap-2">
                  <h1 className="text-[15px] font-semibold text-foreground">{title}</h1>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Search / Command palette trigger */}
              <button
                onClick={() => setCmdOpen(true)}
                aria-label="Open command palette"
                title="Search & navigate (⌘K)"
                className="h-8 rounded-lg flex items-center gap-2 text-muted-foreground hover:bg-secondary transition-colors px-2.5 md:px-3"
              >
                <Search className="h-4 w-4" />
                <span className="text-xs hidden md:inline">Search</span>
                <kbd className="hidden md:inline-flex h-5 items-center rounded border border-border bg-secondary px-1.5 text-[10px] font-mono text-muted-foreground">
                  ⌘K
                </kbd>
              </button>

              {/* Notification Bell */}
              <div className="relative" ref={panelRef}>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label={totalAlerts > 0 ? `Notifications (${totalAlerts} unread)` : "Notifications"}
                  aria-expanded={notifOpen}
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-secondary transition-colors relative"
                >
                  <Bell className="h-4 w-4" />
                  {totalAlerts > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-destructive text-[9px] font-bold text-white flex items-center justify-center leading-none">
                      {totalAlerts > 9 ? "9+" : totalAlerts}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-10 w-80 rounded-2xl bg-white shadow-xl border border-border z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
                      <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                      <button
                        onClick={() => setNotifOpen(false)}
                        aria-label="Close notifications"
                        className="text-muted-foreground hover:text-foreground h-6 w-6 rounded-lg hover:bg-secondary flex items-center justify-center"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center">
                        <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-2">
                          <ShieldCheck className="h-5 w-5 text-success" />
                        </div>
                        <p className="text-sm font-medium text-foreground">All clear!</p>
                        <p className="text-xs text-muted-foreground mt-0.5">No alerts right now.</p>
                      </div>
                    ) : (
                      <div className="max-h-72 overflow-y-auto divide-y divide-border/40">
                        {notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => { setNotifOpen(false); navigate(n.href); }}
                            className="w-full flex items-start gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors text-left"
                          >
                            <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${n.iconColor}`}>
                              <n.icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">{n.title}</p>
                              <p className="text-xs text-muted-foreground">{n.description}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User dropdown menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="User menu"
                    className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer shrink-0 shadow-sm hover:opacity-90 hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-purple-400/50"
                    style={{ background: "linear-gradient(135deg, #a78bfa, #8b5cf6)" }}
                  >
                    {initials}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-xl">
                  <DropdownMenuLabel>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0"
                        style={{ background: "linear-gradient(135deg, #a78bfa, #8b5cf6)" }}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{displayName}</p>
                        <p className="text-[11px] text-muted-foreground truncate font-normal">{displayEmail}</p>
                        {isAdmin && (
                          <span className="inline-block mt-0.5 text-[9px] font-bold uppercase tracking-wider text-purple-600">
                            Administrator
                          </span>
                        )}
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/my-compliance")} className="cursor-pointer gap-2">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    <span>My Compliance</span>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/settings")} className="cursor-pointer gap-2">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer gap-2 text-destructive focus:text-destructive focus:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-6 bg-background">
            {children}
          </main>
        </div>
        <AIChatbot />

        {/* Command Palette */}
        <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
          <CommandInput placeholder="Search pages, jump to anywhere..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {Object.entries(groupedCommands).map(([group, items], idx) => (
              <div key={group}>
                {idx > 0 && <CommandSeparator />}
                <CommandGroup heading={group}>
                  {items.map((item) => (
                    <CommandItem
                      key={item.href}
                      value={`${item.label} ${item.keywords ?? ""}`}
                      onSelect={() => handleCommandSelect(item.href)}
                      className="cursor-pointer gap-2"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
            ))}
          </CommandList>
        </CommandDialog>
      </div>
    </SidebarProvider>
  );
}
