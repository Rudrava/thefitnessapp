"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { WorkoutForm } from "@/components/workouts/workout-form";

interface TemplateData {
  name: string;
  exercises: {
    exerciseId?: string;
    exerciseName: string;
    defaultSets: number | null;
    defaultReps: number | null;
    defaultWeight: number | null;
  }[];
}

export default function NewWorkoutPage() {
  const searchParams = useSearchParams();
  const fromTemplate = searchParams.get("from") === "template";
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [ready, setReady] = useState(!fromTemplate);

  useEffect(() => {
    if (fromTemplate) {
      const stored = sessionStorage.getItem("workoutTemplate");
      if (stored) {
        setTemplateData(JSON.parse(stored));
        sessionStorage.removeItem("workoutTemplate");
      }
      setReady(true);
    }
  }, [fromTemplate]);

  if (!ready) return null;

  const initialExercises = templateData?.exercises.map((ex) => ({
    exerciseId: ex.exerciseId ?? "",
    exerciseName: ex.exerciseName,
    sets: Array.from({ length: ex.defaultSets ?? 3 }, (_, i) => ({
      setNumber: i + 1,
      reps: ex.defaultReps ?? undefined,
      weight: ex.defaultWeight ?? undefined,
      completed: false,
    })),
  }));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Workout</h1>
        <p className="text-muted-foreground">
          {templateData
            ? `From template: ${templateData.name}`
            : "Add exercises and log your sets"}
        </p>
      </div>
      <WorkoutForm
        initialExercises={initialExercises}
        initialName={templateData?.name}
      />
    </div>
  );
}
