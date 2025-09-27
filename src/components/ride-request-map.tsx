'use client';

import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MapPlaceholder } from './map-placeholder';

export function RideRequestMap() {
  const handleRequestRide = () => {
    // Placeholder for ride request logic
    console.log('Ride requested');
  };

  return (
    <div className="relative h-[400px] md:h-[500px] w-full rounded-lg overflow-hidden shadow-lg">
      <MapPlaceholder />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              Where to?
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Enter pickup location"
                className="pl-10"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Enter destination"
                className="pl-10"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleRequestRide} className="w-full" size="lg">
              Find a Ride
              <ArrowRight className="ml-2" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
