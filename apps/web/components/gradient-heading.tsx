import { cn } from "@/lib/utils";

export function GradientHeading({
  id,
  highlight,
  rest,
  className,
}: {
  id?: string;
  highlight: string;
  rest?: string;
  className?: string;
}) {
  return (
    <h2 id={id} className={cn("shelf-title", className)}>
      <span className="gradient-title">{highlight}</span>
      {rest ? (
        <>
          {" "}
          <span className="text-muted-foreground">{rest}</span>
        </>
      ) : null}
    </h2>
  );
}
