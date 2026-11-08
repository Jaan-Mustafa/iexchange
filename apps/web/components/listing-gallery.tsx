"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ListingImage } from "@/lib/types";

export function ListingGallery({
  images,
  title,
  children,
}: {
  images: ListingImage[];
  title: string;
  children?: React.ReactNode;
}) {
  const [selected, setSelected] = useState(0);
  const current = images[Math.min(selected, images.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={`${title} – photo ${selected + 1}`}
          width={1600}
          height={1200}
          className="h-full w-full object-contain"
        />
        {children}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`View photo ${index + 1}`}
              aria-pressed={index === selected}
              className={cn(
                "h-16 w-20 shrink-0 overflow-hidden rounded-[12px] bg-surface transition-opacity",
                index === selected
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.thumbUrl}
                alt=""
                width={160}
                height={120}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
