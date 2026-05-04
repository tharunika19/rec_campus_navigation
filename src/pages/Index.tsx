import { useMemo, useState } from "react";
import { ArrowRightLeft, MapPin, Navigation, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CampusMap } from "@/components/CampusMap";
import { DirectionsPanel } from "@/components/DirectionsPanel";
import { BUILDINGS, buildDirections, findShortestPath, CATEGORY_COLORS } from "@/lib/campus";
import { toast } from "sonner";

const Index = () => {
  const [from, setFrom] = useState<string>("main-block");
  const [to, setTo] = useState<string>("ccd");
  const [selecting, setSelecting] = useState<"from" | "to">("from");
  

  const result = useMemo(() => {
    if (!from || !to || from === to) return null;
    return findShortestPath(from, to);
  }, [from, to]);

  const steps = useMemo(() => (result ? buildDirections(result.path) : []), [result]);
  const totalMeters = useMemo(() => steps.reduce((s, x) => s + x.distanceM, 0), [steps]);

  const handleMapSelect = (id: string) => {
    if (selecting === "from") {
      if (id === to) { toast.error("Start and destination can't be the same"); return; }
      setFrom(id);
      setSelecting("to");
      toast.success(`Start: ${BUILDINGS.find(b => b.id === id)?.name}`);
    } else {
      if (id === from) { toast.error("Start and destination can't be the same"); return; }
      setTo(id);
      setSelecting("from");
      toast.success(`Destination: ${BUILDINGS.find(b => b.id === id)?.name}`);
    }
  };

  const swap = () => { setFrom(to); setTo(from); };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-hero text-primary-foreground">
        <div className="container py-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">REC CampusNav</h1>
              <p className="text-sm opacity-85">Rajalakshmi Engineering College · Thandalam, Chennai · 13.0096°N, 80.0043°E</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Map column */}
          <div className="space-y-4">
            {/* From / To controls */}
            <div className="rounded-2xl border bg-card p-4 shadow-soft">
              <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto]">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <MapPin className="mr-1 inline h-3 w-3" /> From
                  </label>
                  <Select value={from} onValueChange={setFrom}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BUILDINGS.map(b => (
                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end justify-center pb-1">
                  <Button variant="ghost" size="icon" onClick={swap} aria-label="Swap">
                    <ArrowRightLeft className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <Navigation className="mr-1 inline h-3 w-3" /> To
                  </label>
                  <Select value={to} onValueChange={setTo}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BUILDINGS.map(b => (
                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end pb-1">
                  <Badge variant="secondary" className="whitespace-nowrap">
                    Tap map → set {selecting === "from" ? "start" : "destination"}
                  </Badge>
                </div>
              </div>
            </div>

            <CampusMap
              fromId={from}
              toId={to}
              path={result?.path ?? []}
              onSelectBuilding={handleMapSelect}
            />

            {/* Legend */}
            <div className="rounded-2xl border bg-card p-4 shadow-soft">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Legend</p>
              <div className="flex flex-wrap gap-3">
                {Object.entries(CATEGORY_COLORS).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 text-xs">
                    <span className="inline-block h-3 w-3 rounded" style={{ background: v }} />
                    <span className="capitalize text-foreground/80">{k}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Directions column */}
          <aside className="space-y-4 lg:sticky lg:top-6 self-start">
            <DirectionsPanel steps={steps} totalMeters={totalMeters} />
            {from === to && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                Start and destination are the same.
              </div>
            )}
          </aside>
        </div>
      </main>

      <footer className="border-t bg-card/50 py-6">
        <div className="container text-center text-xs text-muted-foreground">
          CampusNav · Shortest path via Dijkstra's algorithm on a campus walkway graph
        </div>
      </footer>
    </div>
  );
};

export default Index;
