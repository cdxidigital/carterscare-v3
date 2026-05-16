import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface StaffLinkProps {
  staffId: string | null | undefined;
  name: string;
  className?: string;
  children?: React.ReactNode;
  stopPropagation?: boolean;
  title?: string;
}

/**
 * Renders a staff member's name as a clickable link that opens their record on
 * the Staff page (via the ?staff=<id> query param, which the Staff page
 * auto-opens as the edit/details dialog).
 *
 * Falls back to plain text if no staffId is supplied.
 */
export function StaffLink({
  staffId,
  name,
  className,
  children,
  stopPropagation = false,
  title,
}: StaffLinkProps) {
  if (!staffId) {
    return <span className={className}>{children ?? name}</span>;
  }

  return (
    <Link
      to={`/staff?staff=${staffId}`}
      onClick={(e) => { if (stopPropagation) e.stopPropagation(); }}
      title={title ?? `Open ${name}'s record`}
      className={cn("hover:text-purple-600 transition-colors cursor-pointer", className)}
    >
      {children ?? name}
    </Link>
  );
}
