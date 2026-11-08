import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] bg-surface px-6 py-20 text-center">
      <Icon className="h-5 w-5 text-muted-foreground" />
      <p className="mt-4 text-[19px] font-semibold">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
