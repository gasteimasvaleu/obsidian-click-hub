import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Page body. Owns width, side margins and the distance from the top bar (set once here).
 * The status-bar area is already padded by `body` (iOS contentInset 'never'), so the top is a plain 4rem.
 * Pages only add bottom spacing (pb-*) when they need more than the default,
 * which already clears the floating bottom menu and the iPhone safe area.
 * Not for full-screen chats, modals or the paywall.
 */
export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-4xl px-[13px] pt-16 pb-[calc(env(safe-area-inset-bottom)+6rem)]",
        className,
      )}
    >
      {children}
    </main>
  );
}

/** Page title (text-lg) with an optional short description and a slot on the right. */
export function PageHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-4 flex items-start gap-3", className)}>
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-bold leading-tight text-foreground">{title}</h1>
        {description && <div className="mt-1 text-sm text-muted-foreground">{description}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

/** Section title: 11px uppercase label (default) or a text-base heading. */
export function SectionTitle({
  children,
  action,
  size = "label",
  as: Tag = "h2",
  className,
}: {
  children: ReactNode;
  action?: ReactNode;
  size?: "label" | "base";
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("mb-2 flex min-h-6 items-center gap-2 px-1", className)}>
      <Tag
        className={cn(
          "min-w-0 flex-1",
          size === "label"
            ? "text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"
            : "text-base font-semibold text-foreground",
        )}
      >
        {children}
      </Tag>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
