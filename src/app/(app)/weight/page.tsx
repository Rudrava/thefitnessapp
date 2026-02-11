"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WeightForm } from "@/components/weight/weight-form";
import { WeightChart } from "@/components/weight/weight-chart";
import { DataImporter } from "@/components/shared/data-importer";

interface WeightEntry {
  id: string;
  weight: number;
  date: string;
  notes: string | null;
}

export default function WeightPage() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [range, setRange] = useState("30");

  const fetchEntries = useCallback(() => {
    fetch(`/api/weight?days=${range}`)
      .then((r) => r.json())
      .then(setEntries);
  }, [range]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const latest = entries[0];
  const previous = entries[1];
  const trend = latest && previous ? latest.weight - previous.weight : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Weight Tracker</h1>
        <p className="text-muted-foreground">Track your weight over time</p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <WeightForm onSaved={fetchEntries} />
        <DataImporter type="weight" onImport={fetchEntries} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Weight
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latest ? `${latest.weight} kg` : "-"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Change
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {trend !== null ? (
                <span className={trend > 0 ? "text-red-500" : trend < 0 ? "text-green-500" : ""}>
                  {trend > 0 ? "+" : ""}
                  {trend.toFixed(1)} kg
                </span>
              ) : (
                "-"
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{entries.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Weight Trend</CardTitle>
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <WeightChart entries={entries} />
        </CardContent>
      </Card>

      {entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {entries.slice(0, 10).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-lg border px-4 py-2"
                >
                  <span className="text-sm">
                    {new Date(e.date).toLocaleDateString()}
                  </span>
                  <span className="font-medium">{e.weight} kg</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
