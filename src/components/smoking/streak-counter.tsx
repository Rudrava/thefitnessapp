"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const milestones = [
  { days: 1, message: "First step! 24 hours smoke-free." },
  { days: 3, message: "3 days! Your body is starting to heal." },
  { days: 7, message: "One week! Lung function improving." },
  { days: 14, message: "Two weeks! Circulation getting better." },
  { days: 30, message: "One month! Your lung capacity is increasing." },
  { days: 90, message: "Three months! You're a non-smoker now." },
  { days: 180, message: "Six months! Risk of heart disease dropping." },
  { days: 365, message: "One year! Incredible achievement!" },
];

export function StreakCounter({ streak }: { streak: number }) {
  const nextMilestone = milestones.find((m) => m.days > streak) ?? milestones[milestones.length - 1];
  const prevMilestone = milestones.filter((m) => m.days <= streak).pop();
  const progressToNext = nextMilestone
    ? ((streak - (prevMilestone?.days ?? 0)) /
        (nextMilestone.days - (prevMilestone?.days ?? 0))) *
      100
    : 100;

  const message =
    streak === 0
      ? "Start your smoke-free journey today!"
      : prevMilestone?.message ?? `${streak} days smoke-free!`;

  return (
    <Card className="border-2 border-green-200 bg-green-50/50">
      <CardContent className="pt-6 text-center">
        <div className="text-6xl font-bold text-green-600">{streak}</div>
        <div className="mt-1 text-lg font-medium text-green-700">
          {streak === 1 ? "day" : "days"} smoke-free
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{message}</p>
        {streak > 0 && nextMilestone && nextMilestone.days > streak && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>{streak} days</span>
              <span>{nextMilestone.days} days</span>
            </div>
            <Progress value={progressToNext} className="h-2" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
