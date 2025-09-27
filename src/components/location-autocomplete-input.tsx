"use client";

import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { MapPin } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type LocationAutocompleteInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSelect: (address: string, coordinates: { lat: number; lng: number } | null) => void;
  onFocus?: () => void;
  className?: string;
  placeholder?: string;
  isPickup?: boolean;
};

export function LocationAutocompleteInput({
  value,
  onValueChange,
  onSelect,
  onFocus,
  className,
  placeholder,
  isPickup = false,
}: LocationAutocompleteInputProps) {
  const {
    ready,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: "lk" }, // Restrict to Sri Lanka
    },
    debounce: 300,
  });

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onValueChange(e.target.value);
  };

  const handleSelect = ({ description }: { description: string }) => {
    setValue(description, false);
    clearSuggestions();

    getGeocode({ address: description }).then((results) => {
      const { lat, lng } = getLatLng(results[0]);
      onSelect(description, { lat, lng });
    }).catch(error => {
      console.error("Error getting coordinates: ", error);
      onSelect(description, null);
    });
  };

  return (
    <div className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        value={value}
        onChange={handleInput}
        onFocus={onFocus}
        disabled={!ready}
        placeholder={placeholder}
        className={cn("pl-10", className)}
        autoComplete="off"
      />
      {status === "OK" && (
        <div className="absolute z-10 w-full mt-1 bg-card border rounded-md shadow-lg">
          {data.map((suggestion) => {
            const {
              place_id,
              structured_formatting: { main_text, secondary_text },
            } = suggestion;
            return (
              <div
                key={place_id}
                onClick={() => handleSelect(suggestion)}
                className="p-2 hover:bg-accent cursor-pointer"
              >
                <p className="font-medium">{main_text}</p>
                <p className="text-sm text-muted-foreground">{secondary_text}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
