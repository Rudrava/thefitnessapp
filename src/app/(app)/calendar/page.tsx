"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FitnessCalendar } from "@/components/calendar/fitness-calendar";

interface DayData {
  workouts: { id: string; name: string }[];
  weight: number | null;
  cigarettes: number | null;
}

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [data, setData] = useState<Record<string, DayData>>({});

  const fetchData = useCallback(() => {
    const monthStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
    fetch(`/api/calendar?month=${monthStr}`)
      .then((r) => r.json())
      .then(setData);
  }, [month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalWorkouts = Object.values(data).reduce(
    (sum, d) => sum + d.workouts.length,
    0
  );
  const daysTracked = Object.keys(data).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Calendar</h1>
        <p className="text-muted-foreground">
          Your fitness activity at a glance
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Workouts This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWorkouts}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Days Tracked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{daysTracked}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <FitnessCalendar
            data={data}
            month={month}
            onMonthChange={setMonth}
          />
        </CardContent>
      </Card>
    </div>
  );
}
