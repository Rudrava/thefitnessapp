"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SmokingForm } from "@/components/smoking/smoking-form";
import { StreakCounter } from "@/components/smoking/streak-counter";
import { SmokingChart } from "@/components/smoking/smoking-chart";

interface SmokingEntry {
  id: string;
  cigarettes: number;
  date: string;
  notes: string | null;
}

export default function SmokingPage() {
  const [entries, setEntries] = useState<SmokingEntry[]>([]);
  const [streak, setStreak] = useState(0);

  const fetchData = useCallback(() => {
    fetch("/api/smoking?days=30")
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.entries);
        setStreak(data.streak);
      });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalCigsThisMonth = entries.reduce((sum, e) => sum + e.cigarettes, 0);
  const smokeFree = entries.filter((e) => e.cigarettes === 0).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Smoking Tracker</h1>
        <p className="text-muted-foreground">
          Stay accountable on your quit journey
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StreakCounter streak={streak} />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Log Today</CardTitle>
          </CardHeader>
          <CardContent>
            <SmokingForm onSaved={fetchData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCigsThisMonth} cigs</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Smoke-Free Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{smokeFree}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Daily Average
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {entries.length > 0
                ? (totalCigsThisMonth / entries.length).toFixed(1)
                : "-"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 30 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <SmokingChart entries={entries} />
        </CardContent>
      </Card>
    </div>
  );
}
