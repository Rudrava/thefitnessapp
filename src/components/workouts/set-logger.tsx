"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Check, X, Plus } from "lucide-react";

export interface SetData {
  setNumber: number;
  reps: number | undefined;
  weight: number | undefined;
  completed: boolean;
}

export function SetLogger({
  sets,
  onUpdate,
  onAdd,
  onRemove,
}: {
  sets: SetData[];
  onUpdate: (index: number, set: SetData) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[40px_1fr_1fr_40px_40px] gap-2 text-xs font-medium text-muted-foreground px-1">
        <span>Set</span>
        <span>Weight</span>
        <span>Reps</span>
        <span></span>
        <span></span>
      </div>
      {sets.map((set, i) => (
        <div
          key={i}
          className="grid grid-cols-[40px_1fr_1fr_40px_40px] gap-2 items-center"
        >
          <span className="text-center text-sm font-medium">
            {set.setNumber}
          </span>
          <Input
            type="number"
            placeholder="kg"
            value={set.weight ?? ""}
            onChange={(e) =>
              onUpdate(i, {
                ...set,
                weight: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            className="h-9"
          />
          <Input
            type="number"
            placeholder="reps"
            value={set.reps ?? ""}
            onChange={(e) =>
              onUpdate(i, {
                ...set,
                reps: e.target.value ? parseInt(e.target.value, 10) : undefined,
              })
            }
            className="h-9"
          />
          <Button
            variant={set.completed ? "default" : "outline"}
            size="icon"
            className="h-9 w-9"
            onClick={() => onUpdate(i, { ...set, completed: !set.completed })}
          >
            <Check className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-muted-foreground"
            onClick={() => onRemove(i)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={onAdd} className="w-full">
        <Plus className="mr-1 h-3 w-3" /> Add Set
      </Button>
    </div>
  );
}
