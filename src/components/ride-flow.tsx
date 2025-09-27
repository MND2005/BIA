'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle,
  ChevronLeft,
  Loader2,
  MapPin,
  Star,
  Clock,
  Milestone,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getGeocode, getLatLng } from 'use-places-autocomplete';
import { useJsApiLoader, DirectionsService } from '@react-google-maps/api';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/icons';
import { calculateTip } from '@/ai/flows/payment-tip-calculation';
import type { CalculateTipOutput } from '@/ai/flows/payment-tip-calculation';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { GoogleMapView } from './google-map-view';
import { LocationAutocompleteInput } from './location-autocomplete-input';

type RideState =
  | 'INITIAL'
  | 'SEARCHING'
  | 'DRIVER_ASSIGNED'
  | 'IN_PROGRESS'
  | 'PAYMENT'
  | 'COMPLETE';

type LatLng = { lat: number; lng: number };

type SelectionMode = 'pickup' | 'dropoff';

const tipFormSchema = z.object({
  rideFare: z.coerce.number().min(1, { message: 'Fare must be at least 1.' }),
  location: z.string().min(2, { message: 'Location is required.' }),
});

const driver = {
  name: 'John D.',
  rating: 4.9,
  car: {
    model: 'Toyota Prius',
    licensePlate: 'BIA-123',
  },
  eta: 5,
};

function Header() {
  return (
    <header className="absolute top-0 left-0 right-0 z-10 p-4 md:p-6 bg-gradient-to-b from-black/60 to-transparent">
      <div className="flex items-center gap-3 text-white">
        <Logo className="h-10 w-10 text-primary" />
        <h1 className="text-3xl font-headline font-bold">BIA TaxiGo</h1>
      </div>
    </header>
  );
}

function RideRequestForm({
  onRideRequest,
  pickupAddress,
  dropoffAddress,
  selectionMode,
  setSelectionMode,
  pickup,
  dropoff,
  onPickupSelect,
  onDropoffSelect,
  tripDistance,
  tripDuration,
}: {
  onRideRequest: () => void;
  pickupAddress: string;
  dropoffAddress: string;
  selectionMode: SelectionMode;
  setSelectionMode: (mode: SelectionMode) => void;
  pickup: LatLng | null;
  dropoff: LatLng | null;
  onPickupSelect: (address: string, coordinates: LatLng | null) => void;
  onDropoffSelect: (address: string, coordinates: LatLng | null) => void;
  tripDistance: string | null;
  tripDuration: string | null;
}) {
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Where to?</CardTitle>
        <CardDescription>
          Enter your pickup and drop-off locations.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <LocationAutocompleteInput
          value={pickupAddress}
          onValueChange={(address) => onPickupSelect(address, null)}
          onSelect={(address, latLng) => onPickupSelect(address, latLng)}
          onFocus={() => setSelectionMode('pickup')}
          className={cn(selectionMode === 'pickup' && 'ring-2 ring-primary')}
          placeholder="Enter pickup location"
          isPickup={true}
        />
        <LocationAutocompleteInput
          value={dropoffAddress}
          onValueChange={(address) => onDropoffSelect(address, null)}
          onSelect={(address, latLng) => onDropoffSelect(address, latLng)}
          onFocus={() => setSelectionMode('dropoff')}
          className={cn(selectionMode === 'dropoff' && 'ring-2 ring-primary')}
          placeholder="Enter destination"
          isPickup={false}
        />
        {tripDistance && tripDuration && (
            <div className="flex justify-around p-2 bg-secondary rounded-lg">
                <div className="flex items-center gap-2 text-sm font-medium">
                    <Milestone className="w-4 h-4 text-muted-foreground" />
                    <span>{tripDistance}</span>
                </div>
                 <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{tripDuration}</span>
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={onRideRequest}
          className="w-full"
          size="lg"
          disabled={!pickup || !dropoff}
        >
          Request Ride
          <ArrowRight className="ml-2" />
        </Button>
      </CardFooter>
    </>
  );
}

function SearchingForDriver() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 10));
    }, 300);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <CardHeader className="items-center text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <CardTitle className="font-headline text-2xl pt-4">
          Searching for Driver
        </CardTitle>
        <CardDescription>
          Connecting you with a nearby driver...
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Progress value={progress} />
      </CardContent>
    </>
  );
}

function DriverDetails() {
  const driverAvatar = PlaceHolderImages.find((p) => p.id === 'driver-avatar');
  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">
          Driver on the way
        </CardTitle>
        <CardDescription>{driver.eta} min ETA</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary">
            {driverAvatar && (
              <AvatarImage
                src={driverAvatar.imageUrl}
                alt={driver.name}
                data-ai-hint={driverAvatar.imageHint}
              />
            )}
            <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="font-bold text-lg">{driver.name}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{driver.rating}</span>
            </div>
          </div>
        </div>
        <Separator className="my-4" />
        <div className="flex justify-between items-center text-sm">
          <div className="grid gap-1">
            <span className="text-muted-foreground">Car</span>
            <span className="font-medium">{driver.car.model}</span>
          </div>
          <div className="grid gap-1 text-right">
            <span className="text-muted-foreground">License Plate</span>
            <span className="font-medium font-mono tracking-widest bg-muted px-2 py-1 rounded-md">
              {driver.car.licensePlate}
            </span>
          </div>
        </div>
      </CardContent>
    </>
  );
}

function InProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 1.25));
    }, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">On your way</CardTitle>
        <CardDescription>Estimated arrival in 8 minutes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-4 w-4 text-primary" />
          <p className="truncate text-sm">{/* TODO: Dropoff address */}</p>
        </div>
        <Progress value={progress} />
      </CardContent>
    </>
  );
}

function PaymentForm({ onPaymentComplete }: { onPaymentComplete: () => void }) {
  const { toast } = useToast();
  const [tipResult, setTipResult] = useState<CalculateTipOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const totalFare = 55;

  const form = useForm<z.infer<typeof tipFormSchema>>({
    resolver: zodResolver(tipFormSchema),
    defaultValues: {
      rideFare: totalFare,
      location: 'New York, USA',
    },
  });

  async function onSubmit(values: z.infer<typeof tipFormSchema>) {
    setIsCalculating(true);
    setTipResult(null);
    try {
      const result = await calculateTip(values);
      setTipResult(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error calculating tip',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsCalculating(false);
    }
  }

  const finalAmount = totalFare + (tipResult?.suggestedTipAmount || 0);

  return (
    <>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Trip Complete!</CardTitle>
        <CardDescription>Please complete your payment.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-baseline">
          <span className="text-muted-foreground">Ride Fare</span>
          <span className="font-bold text-2xl font-headline">
            ${totalFare.toFixed(2)}
          </span>
        </div>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ride Location</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., New York, USA" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isCalculating} className="w-full">
              {isCalculating && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Calculate Tip
            </Button>
          </form>
        </Form>
        {tipResult && (
          <div className="p-4 bg-accent/10 rounded-lg text-center animate-in fade-in duration-300">
            {tipResult.isTippingCustomary ? (
              <>
                <p className="text-sm">
                  Tipping is customary in {form.getValues('location')}.
                </p>
                <p className="font-bold text-accent-foreground text-lg">
                  Suggested tip: ${tipResult.suggestedTipAmount.toFixed(2)} (
                  {tipResult.suggestedTipPercentage}%)
                </p>
              </>
            ) : (
              <p>Tipping is not customary in {form.getValues('location')}.</p>
            )}
          </div>
        )}
        <Separator />
        <div className="flex justify-between items-baseline text-primary">
          <span className="text-lg">Total</span>
          <span className="font-bold text-3xl font-headline">
            ${finalAmount.toFixed(2)}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onPaymentComplete} className="w-full" size="lg">
          Pay ${finalAmount.toFixed(2)}
        </Button>
      </CardFooter>
    </>
  );
}

function RatingForm({ onComplete }: { onComplete: () => void }) {
  const [rating, setRating] = useState(0);
  return (
    <>
      <CardHeader className="items-center text-center">
        <CheckCircle className="h-12 w-12 text-green-500" />
        <CardTitle className="font-headline text-2xl pt-4">
          Payment Successful
        </CardTitle>
        <CardDescription>Thank you for riding with us!</CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-sm font-medium mb-2">Rate your driver</p>
        <div className="flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setRating(star)}>
              <Star
                className={cn(
                  'h-8 w-8 transition-colors',
                  rating >= star
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-muted-foreground/50'
                )}
              />
            </button>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onComplete} className="w-full">
          Done
        </Button>
      </CardFooter>
    </>
  );
}

export function RideFlow() {
  const [rideState, setRideState] = useState<RideState>('INITIAL');
  const [pickup, setPickup] = useState<LatLng | null>(null);
  const [dropoff, setDropoff] = useState<LatLng | null>(null);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('pickup');
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);

  const [directions, setDirections] =
    useState<google.maps.DirectionsResult | null>(null);
  const [tripDistance, setTripDistance] = useState<string | null>(null);
  const [tripDuration, setTripDuration] = useState<string | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places', 'geocoding', 'directions'],
  });

  const getAddressFromLatLng = useCallback(
    async (latLng: google.maps.LatLng): Promise<string> => {
      if (!isLoaded || typeof window === 'undefined' || !window.google?.maps?.Geocoder) {
        return 'Geocoding not available';
      }
      const geocoder = new window.google.maps.Geocoder();
      return new Promise((resolve, reject) => {
        geocoder.geocode({ location: latLng }, (results, status) => {
          if (status === 'OK') {
            if (results && results[0]) {
              resolve(results[0].formatted_address);
            } else {
              reject('No results found');
            }
          } else {
            reject(status);
          }
        });
      });
    },
    [isLoaded]
  );

  const handleMapClick = useCallback(
    async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng || rideState !== 'INITIAL') return;

      setIsGeocoding(true);
      const clickedLatLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };

      try {
        const address = await getAddressFromLatLng(e.latLng);
        if (selectionMode === 'pickup') {
          setPickup(clickedLatLng);
          setPickupAddress(address);
          setSelectionMode('dropoff'); 
        } else {
          setDropoff(clickedLatLng);
          setDropoffAddress(address);
        }
      } catch (err) {
        console.error('Geocoding failed:', err);
      } finally {
        setIsGeocoding(false);
      }
    },
    [selectionMode, getAddressFromLatLng, rideState]
  );

  const handlePickupSelect = async (address: string, latLng: LatLng | null) => {
    setPickupAddress(address);
    setDirections(null);
    setTripDistance(null);
    setTripDuration(null);
    if (latLng) {
      setPickup(latLng);
    } else if (address) {
      try {
        const results = await getGeocode({ address });
        const { lat, lng } = await getLatLng(results[0]);
        setPickup({ lat, lng });
      } catch (error) {
        console.error('Error getting coordinates for pickup', error);
        setPickup(null);
      }
    } else {
      setPickup(null);
    }
  };

  const handleDropoffSelect = async (
    address: string,
    latLng: LatLng | null
  ) => {
    setDropoffAddress(address);
    setDirections(null);
    setTripDistance(null);
    setTripDuration(null);
    if (latLng) {
      setDropoff(latLng);
    } else if (address) {
      try {
        const results = await getGeocode({ address });
        const { lat, lng } = await getLatLng(results[0]);
        setDropoff({ lat, lng });
      } catch (error) {
        console.error('Error getting coordinates for dropoff', error);
        setDropoff(null);
      }
    } else {
      setDropoff(null);
    }
  };

  const handleRequestRide = () => {
    setRideState('SEARCHING');
    setTimeout(() => {
      setRideState('DRIVER_ASSIGNED');
      setTimeout(() => {
        setRideState('IN_PROGRESS');
        setTimeout(() => {
          setRideState('PAYMENT');
        }, 8000);
      }, 5000);
    }, 3000);
  };

  const onDirectionsResponse = (
    response: google.maps.DirectionsResult | null
  ) => {
    if (response !== null) {
      if (response.status === 'OK') {
        setDirections(response);
        const route = response.routes[0].legs[0];
        if (route) {
          setTripDistance(route.distance?.text || null);
          setTripDuration(route.duration?.text || null);
        }
      } else {
        console.error('Directions request failed due to ' + response.status);
      }
    }
  };

  const handlePaymentComplete = () => {
    setRideState('COMPLETE');
  };

  const handleRatingComplete = () => {
    resetRide();
  };

  const handleBackToInitial = () => {
    setRideState('INITIAL');
  };

  const resetRide = () => {
    setRideState('INITIAL');
    setPickup(null);
    setDropoff(null);
    setPickupAddress('');
    setDropoffAddress('');
    setSelectionMode('pickup');
    setDirections(null);
    setTripDistance(null);
    setTripDuration(null);
  };

  const renderContent = () => {
    switch (rideState) {
      case 'INITIAL':
        return (
          <RideRequestForm
            onRideRequest={handleRequestRide}
            pickupAddress={pickupAddress}
            dropoffAddress={dropoffAddress}
            selectionMode={selectionMode}
            setSelectionMode={setSelectionMode}
            pickup={pickup}
            dropoff={dropoff}
            onPickupSelect={handlePickupSelect}
            onDropoffSelect={handleDropoffSelect}
            tripDistance={tripDistance}
            tripDuration={tripDuration}
          />
        );
      case 'SEARCHING':
        return <SearchingForDriver />;
      case 'DRIVER_ASSIGNED':
        return <DriverDetails />;
      case 'IN_PROGRESS':
        return <InProgress />;
      case 'PAYMENT':
        return <PaymentForm onPaymentComplete={handlePaymentComplete} />;
      case 'COMPLETE':
        return <RatingForm onComplete={handleRatingComplete} />;
      default:
        return null;
    }
  };

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-full">
        Error loading map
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

  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      <GoogleMapView
        onMapClick={handleMapClick}
        pickup={pickup}
        dropoff={dropoff}
        directions={directions}
      />
      {pickup && dropoff && !directions && (
        <DirectionsService
          options={{
            destination: dropoff,
            origin: pickup,
            travelMode: google.maps.TravelMode.DRIVING,
          }}
          callback={onDirectionsResponse}
        />
      )}
      <Header />
      {isGeocoding && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 bg-background/80 text-foreground px-4 py-2 rounded-full shadow-lg">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Getting address...</span>
          </div>
        </div>
      )}
      <div className="absolute inset-0 flex items-end md:items-center justify-center md:justify-end p-4 md:p-8">
        <Card
          key={rideState}
          className="w-full max-w-md shadow-2xl animate-in fade-in-20 slide-in-from-bottom-10 md:slide-in-from-right-10 duration-500"
        >
          {rideState !== 'INITIAL' && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 left-3"
              onClick={
                rideState === 'SEARCHING' ? resetRide : handleBackToInitial
              }
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          {renderContent()}
        </Card>
      </div>
    </div>
  );
}
