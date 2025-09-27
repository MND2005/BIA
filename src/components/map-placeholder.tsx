'use client';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function MapPlaceholder() {
  const mapImage = PlaceHolderImages.find((p) => p.id === 'map');

  if (!mapImage) return null;

  return (
    <div className="absolute inset-0">
      <Image
        src={mapImage.imageUrl}
        alt={mapImage.description}
        fill
        className="object-cover"
        data-ai-hint={mapImage.imageHint}
        priority
      />
      <div className="absolute inset-0 bg-black/30" />
    </div>
  );
}
