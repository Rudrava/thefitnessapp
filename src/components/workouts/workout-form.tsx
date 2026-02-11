"use client";

import { useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExercisePicker } from "./exercise-picker";
import { SetLogger, type SetData } from "./set-logger";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

interface ExerciseEntry {
  exerciseId: string;
  exerciseName: string;
  sets: SetData[];
}

type Action =
  | { type: "ADD_EXERCISE"; exercise: { id: string; name: string } }
  | { type: "REMOVE_EXERCISE"; index: number }
  | { type: "UPDATE_SET"; exerciseIndex: number; setIndex: number; set: SetData }
  | { type: "ADD_SET"; exerciseIndex: number }
  | { type: "REMOVE_SET"; exerciseIndex: number; setIndex: number };

function reducer(state: ExerciseEntry[], action: Action): ExerciseEntry[] {
  switch (action.type) {
    case "ADD_EXERCISE":
      return [
        ...state,
        {
          exerciseId: action.exercise.id,
          exerciseName: action.exercise.name,
          sets: [
            { setNumber: 1, reps: undefined, weight: undefined, completed: false },
            { setNumber: 2, reps: undefined, weight: undefined, completed: false },
            { setNumber: 3, reps: undefined, weight: undefined, completed: false },
          ],
        },
      ];
    case "REMOVE_EXERCISE":
      return state.filter((_, i) => i !== action.index);
    case "UPDATE_SET":
      return state.map((ex, i) =>
        i === action.exerciseIndex
          ? {
              ...ex,
              sets: ex.sets.map((s, j) =>
                j === action.setIndex ? action.set : s
              ),
            }
          : ex
      );
    case "ADD_SET":
      return state.map((ex, i) =>
        i === action.exerciseIndex
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  setNumber: ex.sets.length + 1,
                  reps: undefined,
                  weight: undefined,
                  completed: false,
                },
              ],
            }
          : ex
      );
    case "REMOVE_SET":
      return state.map((ex, i) =>
        i === action.exerciseIndex
          ? {
              ...ex,
              sets: ex.sets
                .filter((_, j) => j !== action.setIndex)
                .map((s, j) => ({ ...s, setNumber: j + 1 })),
            }
          : ex
      );
    default:
      return state;
  }
}

interface WorkoutFormProps {
  initialExercises?: ExerciseEntry[];
  initialName?: string;
}

export function WorkoutForm({ initialExercises, initialName }: WorkoutFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName ?? "");
  const [exercises, dispatch] = useReducer(
    reducer,
    initialExercises ?? []
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Give your workout a name");
      return;
    }
    if (exercises.length === 0) {
      toast.error("Add at least one exercise");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          date: new Date().toISOString().split("T")[0],
          exercises: exercises.map((ex, i) => ({
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            order: i,
            sets: ex.sets,
          })),
        }),
      });

      if (!res.ok) throw new Error("Failed to save workout");

      const data = await res.json();

      if (data.newPRs?.length > 0) {
        for (const pr of data.newPRs) {
          toast.success(
            `New PR! ${pr.exerciseName}: ${pr.weight}kg x ${pr.reps} reps`
          );
        }
      } else {
        toast.success("Workout saved!");
      }

      router.push("/workouts");
      router.refresh();
    } catch {
      toast.error("Failed to save workout");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Input
        placeholder="Workout name (e.g. Push Day, Leg Day)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="text-lg font-semibold h-12"
      />

      {exercises.map((ex, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <CardTitle className="text-base">{ex.exerciseName}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => dispatch({ type: "REMOVE_EXERCISE", index: i })}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </CardHeader>
          <CardContent>
            <SetLogger
              sets={ex.sets}
              onUpdate={(setIdx, set) =>
                dispatch({
                  type: "UPDATE_SET",
                  exerciseIndex: i,
                  setIndex: setIdx,
                  set,
                })
              }
              onAdd={() => dispatch({ type: "ADD_SET", exerciseIndex: i })}
              onRemove={(setIdx) =>
                dispatch({
                  type: "REMOVE_SET",
                  exerciseIndex: i,
                  setIndex: setIdx,
                })
              }
            />
          </CardContent>
        </Card>
      ))}

      <Button
        variant="outline"
        className="w-full"
        onClick={() => setPickerOpen(true)}
      >
        <Plus className="mr-2 h-4 w-4" /> Add Exercise
      </Button>

      {exercises.length > 0 && (
        <Button
          className="w-full"
          onClick={handleSave}
          disabled={saving}
        >
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : "Complete Workout"}
        </Button>
      )}

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(ex) =>
          dispatch({
            type: "ADD_EXERCISE",
            exercise: { id: ex.id, name: ex.name },
          })
        }
      />
    </div>
  );
}
