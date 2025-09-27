'use client';

import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MapPlaceholder } from './map-placeholder';
import { useRouter } from 'next/navigation';

export function RideRequestMap() {
  const router = useRouter();
  const handleRequestRide = () => {
    router.push('/ride');
  };

  return (
    <div className="flex-1 relative w-full h-full">
      <MapPlaceholder />
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 flex justify-center">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="font-headline text-xl">
              Where to?
            </CardTitle>
            <CardDescription>
              Enter your pickup and drop-off locations to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter pickup location"
                className="pl-9"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter destination"
                className="pl-9"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleRequestRide} className="w-full">
              Find a Ride
              <ArrowRight className="ml-2" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
