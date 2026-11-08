import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

export function PageShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main
        className={cn(
          "mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-6",
          className,
        )}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
