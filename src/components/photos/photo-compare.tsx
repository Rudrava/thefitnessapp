"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Photo {
  id: string;
  imagePath: string;
  date: string;
  notes: string | null;
}

export function PhotoCompare({ photos }: { photos: Photo[] }) {
  const [leftId, setLeftId] = useState<string>(photos[1]?.id ?? "");
  const [rightId, setRightId] = useState<string>(photos[0]?.id ?? "");

  const leftPhoto = photos.find((p) => p.id === leftId);
  const rightPhoto = photos.find((p) => p.id === rightId);

  if (photos.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Upload at least 2 photos to compare progress.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Select value={leftId} onValueChange={setLeftId}>
            <SelectTrigger>
              <SelectValue placeholder="Select photo" />
            </SelectTrigger>
            <SelectContent>
              {photos.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {new Date(p.date).toLocaleDateString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {leftPhoto && (
            <div>
              <img
                src={leftPhoto.imagePath}
                alt={`Progress ${leftPhoto.date}`}
                className="w-full rounded-lg object-cover aspect-[3/4]"
              />
              <p className="mt-1 text-sm text-center text-muted-foreground">
                {new Date(leftPhoto.date).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Select value={rightId} onValueChange={setRightId}>
            <SelectTrigger>
              <SelectValue placeholder="Select photo" />
            </SelectTrigger>
            <SelectContent>
              {photos.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {new Date(p.date).toLocaleDateString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {rightPhoto && (
            <div>
              <img
                src={rightPhoto.imagePath}
                alt={`Progress ${rightPhoto.date}`}
                className="w-full rounded-lg object-cover aspect-[3/4]"
              />
              <p className="mt-1 text-sm text-center text-muted-foreground">
                {new Date(rightPhoto.date).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
