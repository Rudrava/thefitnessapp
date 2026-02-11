"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function SmokingForm({ onSaved }: { onSaved: () => void }) {
  const [cigarettes, setCigarettes] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cigarettes === "") return;

    setSaving(true);
    try {
      const res = await fetch("/api/smoking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cigarettes: parseInt(cigarettes, 10),
          date: new Date().toISOString().split("T")[0],
        }),
      });
      if (!res.ok) throw new Error();
      const count = parseInt(cigarettes, 10);
      if (count === 0) {
        toast.success("Smoke-free day logged! Keep it up!");
      } else {
        toast.success("Entry logged. Tomorrow is a new day!");
      }
      setCigarettes("");
      onSaved();
    } catch {
      toast.error("Failed to log entry");
    } finally {
      setSaving(false);
    }
  }

  async function logSmokeFree() {
    setSaving(true);
    try {
      const res = await fetch("/api/smoking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cigarettes: 0,
          date: new Date().toISOString().split("T")[0],
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Smoke-free day! You're crushing it!");
      onSaved();
    } catch {
      toast.error("Failed to log entry");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        className="w-full border-green-500 text-green-600 hover:bg-green-50"
        onClick={logSmokeFree}
        disabled={saving}
      >
        I didn&apos;t smoke today
      </Button>
      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="number"
          min="0"
          placeholder="Number of cigarettes"
          value={cigarettes}
          onChange={(e) => setCigarettes(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" variant="secondary" disabled={saving || cigarettes === ""}>
          Log
        </Button>
      </form>
    </div>
  );
}
