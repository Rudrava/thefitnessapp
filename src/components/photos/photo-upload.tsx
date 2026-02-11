"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, Upload } from "lucide-react";
import { toast } from "sonner";

export function PhotoUpload({ onSaved }: { onSaved: () => void }) {
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(f);
  }

  async function handleUpload() {
    if (!file) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("photo", file);
      formData.append("date", new Date().toISOString().split("T")[0]);
      if (notes) formData.append("notes", notes);

      const res = await fetch("/api/photos", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error();
      toast.success("Progress photo saved!");
      setFile(null);
      setPreview(null);
      setNotes("");
      onSaved();
    } catch {
      toast.error("Failed to upload photo");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      {preview ? (
        <div className="relative">
          <img
            src={preview}
            alt="Preview"
            className="h-48 w-full rounded-lg object-cover"
          />
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-2 right-2"
            onClick={() => {
              setFile(null);
              setPreview(null);
            }}
          >
            Change
          </Button>
        </div>
      ) : (
        <button
          onClick={() => fileRef.current?.click()}
          className="flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors"
        >
          <div className="text-center">
            <Camera className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-1 text-sm text-muted-foreground">
              Click to upload a photo
            </p>
          </div>
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {file && (
        <>
          <Input
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button onClick={handleUpload} disabled={saving} className="w-full">
            <Upload className="mr-2 h-4 w-4" />
            {saving ? "Uploading..." : "Save Photo"}
          </Button>
        </>
      )}
    </div>
  );
}
