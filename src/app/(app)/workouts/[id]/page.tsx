"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Workout {
  id: string;
  name: string;
  date: string;
  notes: string | null;
  completedAt: string | null;
  exercises: {
    exerciseName: string;
    sets: {
      setNumber: number;
      reps: number | null;
      weight: number | null;
      completed: boolean | null;
    }[];
  }[];
}

export default function WorkoutDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/workouts/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setWorkout(data);
        setLoading(false);
      });
  }, [params.id]);

  async function handleDelete() {
    if (!confirm("Delete this workout?")) return;
    await fetch(`/api/workouts/${params.id}`, { method: "DELETE" });
    toast.success("Workout deleted");
    router.push("/workouts");
    router.refresh();
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (!workout) return <p>Workout not found</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{workout.name}</h1>
            <p className="text-sm text-muted-foreground">
              {new Date(workout.date).toLocaleDateString()}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={handleDelete}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

      {workout.notes && (
        <p className="text-muted-foreground">{workout.notes}</p>
      )}

      {workout.exercises.map((ex, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ex.exerciseName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {ex.sets.map((set, j) => (
                <div
                  key={j}
                  className="flex items-center gap-4 text-sm"
                >
                  <Badge variant="outline" className="w-8 justify-center">
                    {set.setNumber}
                  </Badge>
                  <span>
                    {set.weight ? `${set.weight} kg` : "-"}
                  </span>
                  <span className="text-muted-foreground">x</span>
                  <span>{set.reps ?? "-"} reps</span>
                  {set.completed && (
                    <Badge variant="secondary" className="ml-auto text-xs">
                      Done
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
