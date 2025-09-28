'use client';
import { useState } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import { Loader2 } from 'lucide-react';
import { RideRequestMap } from '@/components/ride-request-map';

const libraries: ('places' | 'directions' | 'geocoding' | 'marker')[] = ['places', 'directions'];

export default function MapPage() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-screen">
        Error loading map. Please check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return <RideRequestMap />;
}
