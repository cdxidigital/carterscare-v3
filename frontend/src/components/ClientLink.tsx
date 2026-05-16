import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface ClientLinkProps {
  clientId: string | null | undefined;
  name: string;
  className?: string;
  /** Optional element type (default span content rendered inside a Link). */
  asButton?: boolean;
  /** Optional inline children override (renders inside the link). */
  children?: React.ReactNode;
  /** Stop click event from bubbling (useful inside list rows that also have a click handler). */
  stopPropagation?: boolean;
  title?: string;
}

/**
 * Renders a client's name as a clickable link that opens their record on the
 * Clients page (via the ?client=<id> query param, which the Clients page
 * auto-opens as the edit/details dialog).
 *
 * Falls back to plain text if no clientId is supplied.
 */
export function ClientLink({
  clientId,
  name,
  className,
  children,
  stopPropagation = false,
  title,
}: ClientLinkProps) {
  if (!clientId) {
    return <span className={className}>{children ?? name}</span>;
  }

  return (
    <Link
      to={`/clients?client=${clientId}`}
      onClick={(e) => { if (stopPropagation) e.stopPropagation(); }}
      title={title ?? `Open ${name}'s record`}
      className={cn("hover:text-purple-600 transition-colors cursor-pointer", className)}
    >
      {children ?? name}
    </Link>
  );
}
