"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Dumbbell } from "lucide-react";
import { DataImporter } from "@/components/shared/data-importer";

interface Workout {
  id: string;
  name: string;
  date: string;
  completedAt: string | null;
  exercises: {
    exerciseName: string;
    sets: { reps: number | null; weight: number | null; completed: boolean | null }[];
  }[];
}

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkouts = () => {
    setLoading(true);
    fetch("/api/workouts")
      .then((r) => r.json())
      .then((data) => {
        setWorkouts(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workouts</h1>
          <p className="text-muted-foreground">Your workout history</p>
        </div>
        <div className="flex gap-2">
          <DataImporter type="workouts" onImport={fetchWorkouts} />
          <Link href="/workouts/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Workout
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : workouts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No workouts yet</p>
            <p className="text-muted-foreground mb-4">
              Start your first workout to begin tracking
            </p>
            <Link href="/workouts/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Start Workout
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {workouts.map((w) => (
            <Link key={w.id} href={`/workouts/${w.id}`}>
              <Card className="transition-colors hover:bg-accent">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{w.name}</CardTitle>
                    <span className="text-sm text-muted-foreground">
                      {new Date(w.date).toLocaleDateString()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {w.exercises.map((ex, i) => (
                      <Badge key={i} variant="secondary">
                        {ex.exerciseName}
                        <span className="ml-1 text-muted-foreground">
                          {ex.sets.length}x
                        </span>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
