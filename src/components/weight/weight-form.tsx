"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function WeightForm({ onSaved }: { onSaved: () => void }) {
  const [weight, setWeight] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!weight) return;

    setSaving(true);
    try {
      const res = await fetch("/api/weight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weight: parseFloat(weight),
          date: new Date().toISOString().split("T")[0],
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Weight logged!");
      setWeight("");
      onSaved();
    } catch {
      toast.error("Failed to log weight");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="number"
        step="0.1"
        placeholder="Enter weight (kg)"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        className="max-w-[200px]"
      />
      <Button type="submit" disabled={saving || !weight}>
        {saving ? "Saving..." : "Log Weight"}
      </Button>
    </form>
  );
}
