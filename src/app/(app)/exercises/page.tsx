"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExerciseDetail } from "@/components/exercises/exercise-detail";
import { Search } from "lucide-react";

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

interface Filters {
  muscleGroups: string[];
  equipmentTypes: string[];
  levels: string[];
}

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<string>("");
  const [equipment, setEquipment] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [filters, setFilters] = useState<Filters | null>(null);
  const [offset, setOffset] = useState(0);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  );
  const limit = 24;

  useEffect(() => {
    fetch("/api/exercises?filters=true")
      .then((r) => r.json())
      .then(setFilters);
  }, []);

  const fetchExercises = useCallback(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (muscle) params.set("muscle", muscle);
    if (equipment) params.set("equipment", equipment);
    if (level) params.set("level", level);
    params.set("limit", String(limit));
    params.set("offset", String(offset));
    fetch(`/api/exercises?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setExercises(data.exercises);
        setTotal(data.total);
      });
  }, [query, muscle, equipment, level, offset]);

  useEffect(() => {
    const timeout = setTimeout(fetchExercises, 300);
    return () => clearTimeout(timeout);
  }, [fetchExercises]);

  useEffect(() => {
    setOffset(0);
  }, [query, muscle, equipment, level]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Exercise Library</h1>
        <p className="text-muted-foreground">
          Browse {total} exercises
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search exercises..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={muscle} onValueChange={setMuscle}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Muscle group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All muscles</SelectItem>
            {filters?.muscleGroups.map((m) => (
              <SelectItem key={m} value={m}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={equipment} onValueChange={setEquipment}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Equipment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All equipment</SelectItem>
            {filters?.equipmentTypes.map((e) => (
              <SelectItem key={e} value={e}>
                {e.charAt(0).toUpperCase() + e.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            {filters?.levels.map((l) => (
              <SelectItem key={l} value={l}>
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {exercises.map((ex) => (
          <button
            key={ex.id}
            onClick={() => setSelectedExercise(ex)}
            className="rounded-lg border bg-card p-4 text-left transition-colors hover:bg-accent"
          >
            <h3 className="font-semibold">{ex.name}</h3>
            <div className="mt-2 flex flex-wrap gap-1">
              {ex.primaryMuscles.map((m) => (
                <Badge key={m} variant="secondary" className="text-xs">
                  {m}
                </Badge>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {ex.equipment && <span>{ex.equipment}</span>}
              {ex.level && (
                <>
                  <span>-</span>
                  <span>{ex.level}</span>
                </>
              )}
            </div>
          </button>
        ))}
      </div>

      {total > limit && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            Previous
          </Button>
          <span className="flex items-center text-sm text-muted-foreground">
            {offset + 1}-{Math.min(offset + limit, total)} of {total}
          </span>
          <Button
            variant="outline"
            disabled={offset + limit >= total}
            onClick={() => setOffset(offset + limit)}
          >
            Next
          </Button>
        </div>
      )}

      {selectedExercise && (
        <ExerciseDetail
          exercise={selectedExercise}
          open={!!selectedExercise}
          onClose={() => setSelectedExercise(null)}
        />
      )}
    </div>
  );
}
