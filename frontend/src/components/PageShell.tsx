import { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { WorkerLayout } from "@/components/WorkerLayout";

interface PageShellProps {
  children: ReactNode;
  title?: string;
  /**
   * If provided AND the user is a worker, WorkerLayout will show a back arrow
   * (mobile-style) instead of the logo.
   */
  workerBackTo?: string;
}

/**
 * Role-adaptive layout wrapper.
 * - Admins → AppLayout (sidebar + admin chrome)
 * - Workers → WorkerLayout (mobile-friendly bottom-nav shell)
 *
 * Use this for pages accessible to BOTH admins and workers so the navigation
 * stays consistent for each role (e.g. /clients, /roster, /my-compliance).
 */
export function PageShell({ children, title, workerBackTo }: PageShellProps) {
  const { isAdmin, loading } = useAuth();

  // While auth/role is resolving, default to admin shell to avoid layout flicker
  // (ProtectedRoute will already have gated this page).
  if (loading || isAdmin) {
    return <AppLayout title={title}>{children}</AppLayout>;
  }

  return (
    <WorkerLayout title={title} backTo={workerBackTo} showSignOut>
      {children}
    </WorkerLayout>
  );
}
