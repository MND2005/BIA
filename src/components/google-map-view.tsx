'use client';

import { DirectionsRenderer, GoogleMap, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%',
};

// Centered on Sri Lanka
const center = {
  lat: 7.8731,
  lng: 80.7718,
};

const mapOptions = {
    // enable controls
    disableDefaultUI: false,
    zoomControl: true,
    // Restrict map to Sri Lanka
    restriction: {
      latLngBounds: {
        north: 9.835,
        south: 5.92,
        west: 79.65,
        east: 81.88,
      },
      strictBounds: false,
    },
    styles: [
        {
          "featureType": "all",
          "elementType": "labels.text.fill",
          "stylers": [
            { "color": "#7c93a3" },
            { "lightness": "-10" }
          ]
        },
        {
          "featureType": "all",
          "elementType": "labels.text.stroke",
          "stylers": [
            { "color": "#ffffff" },
            { "lightness": "100" }
          ]
        },
        {
          "featureType": "all",
          "elementType": "labels.icon",
          "stylers": [
            { "visibility": "off" }
          ]
        },
        {
          "featureType": "administrative",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#f2f2f2" }
          ]
        },
        {
          "featureType": "administrative",
          "elementType": "geometry.stroke",
          "stylers": [
            { "color": "#dcdcdc" }
          ]
        },
        {
          "featureType": "administrative.land_parcel",
          "elementType": "geometry",
          "stylers": [
            { "visibility": "off" }
          ]
        },
        {
          "featureType": "administrative.neighborhood",
          "elementType": "geometry",
          "stylers": [
            { "visibility": "off" }
          ]
        },
        {
          "featureType": "landscape",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#ffffff" }
          ]
        },
        {
          "featureType": "poi",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#dcecf5" }
          ]
        },
        {
          "featureType": "poi",
          "elementType": "labels",
          "stylers": [
            { "visibility": "off" }
          ]
        },
        {
          "featureType": "road",
          "elementType": "geometry.stroke",
          "stylers": [
            { "color": "#dcdcdc" }
          ]
        },
        {
          "featureType": "road.arterial",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#ffffff" }
          ]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#eeeeee" }
          ]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry.stroke",
          "stylers": [
            { "color": "#dcdcdc" }
          ]
        },
        {
          "featureType": "road.local",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#ffffff" }
          ]
        },
        {
          "featureType": "transit",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#e5e5e5" }
          ]
        },
        {
          "featureType": "water",
          "elementType": "geometry.fill",
          "stylers": [
            { "color": "#c1e1f1" }
          ]
        }
      ]
};

type LatLng = { lat: number; lng: number };

export function GoogleMapView({
    onMapClick,
    pickup,
    dropoff,
    directions,
  }: {
    onMapClick?: (e: google.maps.MapMouseEvent) => void;
    pickup?: LatLng | null;
    dropoff?: LatLng | null;
    directions?: google.maps.DirectionsResult | null;
  }) {

  return (
    <div className="absolute inset-0">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={8}
        options={mapOptions}
        onClick={onMapClick}
      >
        {!directions && pickup && <Marker position={pickup} label="P" />}
        {!directions && dropoff && <Marker position={dropoff} label="D" />}
        {directions && <DirectionsRenderer directions={directions} />}
      </GoogleMap>
       <div className="absolute inset-0 bg-black/10 pointer-events-none" />
    </div>
  );
}
