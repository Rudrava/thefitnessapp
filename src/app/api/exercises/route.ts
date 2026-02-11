import { NextRequest, NextResponse } from "next/server";
import {
  searchExercises,
  getMuscleGroups,
  getEquipmentTypes,
  getLevels,
} from "@/lib/exercises/loader";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const query = params.get("q") ?? undefined;
  const muscle = params.get("muscle") ?? undefined;
  const equipment = params.get("equipment") ?? undefined;
  const level = params.get("level") ?? undefined;
  const limit = parseInt(params.get("limit") ?? "20", 10);
  const offset = parseInt(params.get("offset") ?? "0", 10);
  const filters = params.get("filters");

  if (filters === "true") {
    return NextResponse.json({
      muscleGroups: getMuscleGroups(),
      equipmentTypes: getEquipmentTypes(),
      levels: getLevels(),
    });
  }

  const result = searchExercises({
    query,
    muscle,
    equipment,
    level,
    limit,
    offset,
  });

  return NextResponse.json(result);
}
