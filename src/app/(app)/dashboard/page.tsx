"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MotivationQuote } from "@/components/dashboard/motivation-quote";
import {
  Dumbbell,
  Weight,
  Cigarette,
  Trophy,
  Camera,
  TrendingDown,
  TrendingUp,
  Flame,
  Plus,
} from "lucide-react";

interface DashboardData {
  workoutsThisWeek: number;
  workoutsThisMonth: number;
  currentWeight: number | null;
  weightTrend: number | null;
  smokingStreak: number;
  workoutStreak: number;
  recentWorkouts: {
    id: string;
    name: string;
    date: string;
    exercises: { exerciseName: string }[];
  }[];
  prCount: number;
  photoReminder: boolean;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <p className="text-muted-foreground">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Your fitness at a glance</p>
        </div>
        <Link href="/workouts/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Quick Workout
          </Button>
        </Link>
      </div>

      <MotivationQuote />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Workouts This Week
            </CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.workoutsThisWeek}</div>
            <p className="text-xs text-muted-foreground">
              {data.workoutsThisMonth} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Weight
            </CardTitle>
            <Weight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {data.currentWeight !== null ? `${data.currentWeight} kg` : "-"}
            </div>
            {data.weightTrend !== null && (
              <p className="flex items-center gap-1 text-xs">
                {data.weightTrend < 0 ? (
                  <TrendingDown className="h-3 w-3 text-green-500" />
                ) : data.weightTrend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-red-500" />
                ) : null}
                <span
                  className={
                    data.weightTrend < 0
                      ? "text-green-500"
                      : data.weightTrend > 0
                      ? "text-red-500"
                      : "text-muted-foreground"
                  }
                >
                  {data.weightTrend > 0 ? "+" : ""}
                  {data.weightTrend.toFixed(1)} kg
                </span>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Smoke-Free Streak
            </CardTitle>
            <Cigarette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {data.smokingStreak}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.smokingStreak === 1 ? "day" : "days"} strong
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Personal Records
            </CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.prCount}</div>
            <p className="text-xs text-muted-foreground">lifetime PRs</p>
          </CardContent>
        </Card>
      </div>

      {/* Streaks */}
      {(data.workoutStreak > 0 || data.smokingStreak > 0) && (
        <div className="flex flex-wrap gap-3">
          {data.workoutStreak > 0 && (
            <div className="flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">
                {data.workoutStreak} day workout streak
              </span>
            </div>
          )}
          {data.smokingStreak > 0 && (
            <div className="flex items-center gap-2 rounded-full bg-green-100 px-4 py-2">
              <Cigarette className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">
                {data.smokingStreak} days smoke-free
              </span>
            </div>
          )}
        </div>
      )}

      {/* Photo Reminder */}
      {data.photoReminder && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Camera className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium">Time for a progress photo!</p>
                <p className="text-sm text-muted-foreground">
                  Track your body transformation with regular photos
                </p>
              </div>
            </div>
            <Link href="/photos">
              <Button variant="outline" size="sm">
                Take Photo
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Recent Workouts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Workouts</CardTitle>
          <Link href="/workouts">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {data.recentWorkouts.length === 0 ? (
            <div className="py-8 text-center">
              <Dumbbell className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No workouts yet</p>
              <Link href="/workouts/new">
                <Button variant="outline" size="sm" className="mt-2">
                  Start your first workout
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentWorkouts.map((w) => (
                <Link
                  key={w.id}
                  href={`/workouts/${w.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                >
                  <div>
                    <p className="font-medium">{w.name}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {w.exercises.slice(0, 3).map((ex, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {ex.exerciseName}
                        </Badge>
                      ))}
                      {w.exercises.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{w.exercises.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(w.date).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
