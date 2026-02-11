import exercisesData from "@/data/exercises.json";

export interface Exercise {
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

// Assign stable IDs based on index
const exercises: Exercise[] = (exercisesData as Omit<Exercise, "id">[]).map(
  (ex, i) => ({
    ...ex,
    id: `ex-${i}`,
  })
);

// Build indexes for fast lookup
const exerciseById = new Map<string, Exercise>();
const muscleGroups = new Set<string>();
const equipmentTypes = new Set<string>();
const levels = new Set<string>();

for (const ex of exercises) {
  exerciseById.set(ex.id, ex);
  for (const m of ex.primaryMuscles) muscleGroups.add(m);
  if (ex.equipment) equipmentTypes.add(ex.equipment);
  if (ex.level) levels.add(ex.level);
}

export function getAllExercises(): Exercise[] {
  return exercises;
}

export function getExerciseById(id: string): Exercise | undefined {
  return exerciseById.get(id);
}

export function getMuscleGroups(): string[] {
  return Array.from(muscleGroups).sort();
}

export function getEquipmentTypes(): string[] {
  return Array.from(equipmentTypes).sort();
}

export function getLevels(): string[] {
  return Array.from(levels).sort();
}

export function searchExercises(opts: {
  query?: string;
  muscle?: string;
  equipment?: string;
  level?: string;
  limit?: number;
  offset?: number;
}): { exercises: Exercise[]; total: number } {
  let results = exercises;

  if (opts.query) {
    const q = opts.query.toLowerCase();
    results = results.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.secondaryMuscles.some((m) => m.toLowerCase().includes(q))
    );
  }

  if (opts.muscle) {
    const m = opts.muscle.toLowerCase();
    results = results.filter(
      (ex) =>
        ex.primaryMuscles.some((pm) => pm.toLowerCase() === m) ||
        ex.secondaryMuscles.some((sm) => sm.toLowerCase() === m)
    );
  }

  if (opts.equipment) {
    const e = opts.equipment.toLowerCase();
    results = results.filter(
      (ex) => ex.equipment?.toLowerCase() === e
    );
  }

  if (opts.level) {
    const l = opts.level.toLowerCase();
    results = results.filter((ex) => ex.level.toLowerCase() === l);
  }

  const total = results.length;
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 20;

  return {
    exercises: results.slice(offset, offset + limit),
    total,
  };
}
