"use client";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface DayData {
  workouts: { id: string; name: string }[];
  weight: number | null;
  cigarettes: number | null;
}

export function FitnessCalendar({
  data,
  month,
  onMonthChange,
}: {
  data: Record<string, DayData>;
  month: Date;
  onMonthChange: (date: Date) => void;
}) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Find dates with data for modifiers
  const workoutDates: Date[] = [];
  const weightDates: Date[] = [];
  const smokeFreeDates: Date[] = [];
  const smokedDates: Date[] = [];

  for (const [dateStr, day] of Object.entries(data)) {
    const d = new Date(dateStr + "T00:00:00");
    if (day.workouts.length > 0) workoutDates.push(d);
    if (day.weight !== null) weightDates.push(d);
    if (day.cigarettes === 0) smokeFreeDates.push(d);
    if (day.cigarettes !== null && day.cigarettes > 0) smokedDates.push(d);
  }

  const selectedData = selectedDate ? data[selectedDate] : null;

  return (
    <div className="space-y-4">
      <Calendar
        mode="single"
        month={month}
        onMonthChange={onMonthChange}
        selected={selectedDate ? new Date(selectedDate + "T00:00:00") : undefined}
        onSelect={(date) => {
          if (date) {
            setSelectedDate(date.toISOString().split("T")[0]);
          }
        }}
        modifiers={{
          workout: workoutDates,
          weight: weightDates,
          smokeFree: smokeFreeDates,
          smoked: smokedDates,
        }}
        modifiersClassNames={{
          workout: "border-2 border-green-500",
          weight: "bg-blue-100",
          smokeFree: "ring-2 ring-green-300 ring-offset-1",
          smoked: "ring-2 ring-red-300 ring-offset-1",
        }}
        className="rounded-md border"
      />

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded border-2 border-green-500" /> Workout
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-blue-100" /> Weight logged
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded ring-2 ring-green-300" /> Smoke-free
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded ring-2 ring-red-300" /> Smoked
        </span>
      </div>

      {selectedDate && selectedData && (
        <div className="rounded-lg border p-4 space-y-2">
          <h3 className="font-semibold">
            {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          {selectedData.workouts.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {selectedData.workouts.map((w) => (
                <Badge key={w.id} variant="secondary">
                  {w.name}
                </Badge>
              ))}
            </div>
          )}
          {selectedData.weight !== null && (
            <p className="text-sm">Weight: {selectedData.weight} kg</p>
          )}
          {selectedData.cigarettes !== null && (
            <p className="text-sm">
              Cigarettes: {selectedData.cigarettes === 0 ? (
                <span className="text-green-600 font-medium">None!</span>
              ) : (
                <span className="text-red-500">{selectedData.cigarettes}</span>
              )}
            </p>
          )}
          {selectedData.workouts.length === 0 &&
            selectedData.weight === null &&
            selectedData.cigarettes === null && (
              <p className="text-sm text-muted-foreground">No entries</p>
            )}
        </div>
      )}
    </div>
  );
}
