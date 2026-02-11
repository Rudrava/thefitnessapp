"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PhotoUpload } from "@/components/photos/photo-upload";
import { PhotoCompare } from "@/components/photos/photo-compare";

interface Photo {
  id: string;
  imagePath: string;
  date: string;
  notes: string | null;
}

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);

  const fetchPhotos = useCallback(() => {
    fetch("/api/photos")
      .then((r) => r.json())
      .then(setPhotos);
  }, []);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Progress Photos</h1>
        <p className="text-muted-foreground">
          Track your body transformation over time
        </p>
      </div>

      <Tabs defaultValue="upload">
        <TabsList>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="compare">Compare</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle>New Progress Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <PhotoUpload onSaved={fetchPhotos} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compare">
          <Card>
            <CardHeader>
              <CardTitle>Compare Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <PhotoCompare photos={photos} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gallery">
          {photos.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No photos yet. Upload your first progress photo!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <Card key={photo.id}>
                  <CardContent className="p-2">
                    <img
                      src={photo.imagePath}
                      alt={`Progress ${photo.date}`}
                      className="w-full rounded-lg object-cover aspect-[3/4]"
                    />
                    <div className="mt-2 px-2 pb-2">
                      <p className="text-sm font-medium">
                        {new Date(photo.date).toLocaleDateString()}
                      </p>
                      {photo.notes && (
                        <p className="text-xs text-muted-foreground">
                          {photo.notes}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
