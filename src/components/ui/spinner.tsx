import { cn } from "@/lib/utils";

function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-10 w-10", className)}>
      <div className="absolute inset-0 rounded-full border-4 border-muted" />
      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin shadow-glow" />
    </div>
  );
}

export { Spinner };
