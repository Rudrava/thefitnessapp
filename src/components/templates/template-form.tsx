"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExercisePicker } from "@/components/workouts/exercise-picker";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

interface TemplateExercise {
  exerciseId: string;
  exerciseName: string;
  defaultSets: number;
  defaultReps: number;
  defaultWeight: number | undefined;
}

export function TemplateForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [exercises, setExercises] = useState<TemplateExercise[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  function addExercise(ex: { id: string; name: string }) {
    setExercises([
      ...exercises,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: undefined,
      },
    ]);
  }

  function updateExercise(index: number, updates: Partial<TemplateExercise>) {
    setExercises(
      exercises.map((ex, i) => (i === index ? { ...ex, ...updates } : ex))
    );
  }

  function removeExercise(index: number) {
    setExercises(exercises.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.error("Give your template a name");
      return;
    }
    if (exercises.length === 0) {
      toast.error("Add at least one exercise");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || undefined,
          exercises: exercises.map((ex, i) => ({
            ...ex,
            order: i,
          })),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Template saved!");
      router.push("/templates");
      router.refresh();
    } catch {
      toast.error("Failed to save template");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Input
        placeholder="Template name (e.g. Push Day, Pull Day)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="text-lg font-semibold h-12"
      />
      <Input
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {exercises.map((ex, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <CardTitle className="text-base">{ex.exerciseName}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeExercise(i)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-muted-foreground">Sets</label>
                <Input
                  type="number"
                  value={ex.defaultSets}
                  onChange={(e) =>
                    updateExercise(i, {
                      defaultSets: parseInt(e.target.value, 10) || 3,
                    })
                  }
                  className="h-9"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Reps</label>
                <Input
                  type="number"
                  value={ex.defaultReps}
                  onChange={(e) =>
                    updateExercise(i, {
                      defaultReps: parseInt(e.target.value, 10) || 10,
                    })
                  }
                  className="h-9"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Weight (kg)</label>
                <Input
                  type="number"
                  placeholder="-"
                  value={ex.defaultWeight ?? ""}
                  onChange={(e) =>
                    updateExercise(i, {
                      defaultWeight: e.target.value
                        ? parseFloat(e.target.value)
                        : undefined,
                    })
                  }
                  className="h-9"
                />
              </div>
            </div>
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
        <Button className="w-full" onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : "Save Template"}
        </Button>
      )}

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(ex) => addExercise({ id: ex.id, name: ex.name })}
      />
    </div>
  );
}
