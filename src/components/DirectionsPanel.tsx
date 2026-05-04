import { Step } from "@/lib/campus";
import { ArrowRight, ArrowUpRight, ArrowUpLeft, CornerUpLeft, CornerUpRight, Flag, MapPin, RotateCcw } from "lucide-react";

const ICONS: Record<Step["direction"], React.ComponentType<{ className?: string }>> = {
  "Start": MapPin,
  "Continue": ArrowRight,
  "Turn left": CornerUpLeft,
  "Turn right": CornerUpRight,
  "Slight left": ArrowUpLeft,
  "Slight right": ArrowUpRight,
  "Sharp left": CornerUpLeft,
  "Sharp right": CornerUpRight,
  "U-turn": RotateCcw,
  "Arrive": Flag,
};

interface Props {
  steps: Step[];
  totalMeters: number;
}

export const DirectionsPanel = ({ steps, totalMeters }: Props) => {
  if (steps.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-6 shadow-soft">
        <p className="text-sm text-muted-foreground">
          Pick a <span className="font-semibold text-foreground">start</span> and <span className="font-semibold text-foreground">destination</span> to get walking directions across campus.
        </p>
      </div>
    );
  }

  const minutes = Math.max(1, Math.round(totalMeters / 80)); // ~80 m/min walk

  return (
    <div className="rounded-2xl border bg-card shadow-elevated overflow-hidden">
      <div className="bg-gradient-hero p-5 text-primary-foreground">
        <p className="text-xs uppercase tracking-widest opacity-80">Walking route</p>
        <div className="mt-1 flex items-baseline gap-3">
          <span className="text-3xl font-bold">{totalMeters} m</span>
          <span className="text-sm opacity-90">≈ {minutes} min walk</span>
        </div>
        <p className="mt-1 text-xs opacity-80">{steps.length} step{steps.length === 1 ? "" : "s"}</p>
      </div>

      <ol className="divide-y">
        {steps.map(step => {
          const Icon = ICONS[step.direction];
          const isArrive = step.direction === "Arrive";
          return (
            <li key={step.index} className="flex items-start gap-3 p-4 hover:bg-muted/50 transition">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isArrive ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium leading-snug capitalize-first">
                  {step.instruction}
                </p>
                {!isArrive && (
                  <p className="mt-0.5 text-xs text-muted-foreground">Step {step.index} · {step.direction}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
