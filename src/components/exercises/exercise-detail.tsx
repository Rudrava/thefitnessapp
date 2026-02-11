"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Exercise {
  id: string;
  name: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
}

export function ExerciseDetail({
  exercise,
  open,
  onClose,
}: {
  exercise: Exercise;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{exercise.name}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {exercise.primaryMuscles.map((m) => (
                <Badge key={m}>{m}</Badge>
              ))}
              {exercise.secondaryMuscles.map((m) => (
                <Badge key={m} variant="outline">
                  {m}
                </Badge>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              {exercise.equipment && (
                <div>
                  <span className="text-muted-foreground">Equipment: </span>
                  {exercise.equipment}
                </div>
              )}
              {exercise.level && (
                <div>
                  <span className="text-muted-foreground">Level: </span>
                  {exercise.level}
                </div>
              )}
              {exercise.force && (
                <div>
                  <span className="text-muted-foreground">Force: </span>
                  {exercise.force}
                </div>
              )}
              {exercise.mechanic && (
                <div>
                  <span className="text-muted-foreground">Mechanic: </span>
                  {exercise.mechanic}
                </div>
              )}
            </div>

            {exercise.instructions.length > 0 && (
              <div>
                <h4 className="mb-2 font-semibold">Instructions</h4>
                <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                  {exercise.instructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
