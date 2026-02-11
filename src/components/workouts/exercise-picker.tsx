"use client";

import { useState, useEffect } from "react";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface Exercise {
  id: string;
  name: string;
  primaryMuscles: string[];
  equipment: string | null;
  level: string;
}

export function ExercisePicker({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Exercise[]>([]);

  useEffect(() => {
    if (!open) return;
    const timeout = setTimeout(() => {
      fetch(`/api/exercises?q=${encodeURIComponent(query)}&limit=30`)
        .then((r) => r.json())
        .then((data) => setResults(data.exercises));
    }, 200);
    return () => clearTimeout(timeout);
  }, [query, open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0">
        <DialogHeader className="px-4 pt-4">
          <DialogTitle>Add Exercise</DialogTitle>
        </DialogHeader>
        <Command className="border-none">
          <CommandInput
            placeholder="Search exercises..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-[400px]">
            <CommandEmpty>No exercises found.</CommandEmpty>
            <CommandGroup>
              {results.map((ex) => (
                <CommandItem
                  key={ex.id}
                  value={ex.name}
                  onSelect={() => {
                    onSelect(ex);
                    onClose();
                    setQuery("");
                  }}
                  className="flex flex-col items-start gap-1 py-2"
                >
                  <span className="font-medium">{ex.name}</span>
                  <div className="flex gap-1">
                    {ex.primaryMuscles.map((m) => (
                      <Badge key={m} variant="secondary" className="text-[10px]">
                        {m}
                      </Badge>
                    ))}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
