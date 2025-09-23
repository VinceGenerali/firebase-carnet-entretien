'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader } from 'google-maps';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Search, Navigation } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '60vh',
  borderRadius: '0.5rem',
};

const NearbyGaragesPage: React.FC = () => {
  const { toast } = useToast();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const [currentLocation, setCurrentLocation] = useState<google.maps.LatLng | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.PlaceResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!apiKey) {
      toast({
        variant: 'destructive',
        title: 'Erreur de configuration',
        description: "La clé API Google Maps n'est pas configurée. Veuillez l'ajouter à vos variables d'environnement.",
      });
      return;
    }

    const loader = new Loader(apiKey, {
      version: 'weekly',
      libraries: ['places'],
    });

    loader.load().then(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const pos = new google.maps.LatLng(
              position.coords.latitude,
              position.coords.longitude
            );
            setCurrentLocation(pos);
            initializeMap(pos);
          },
          () => {
            handleLocationError(true);
            const defaultPos = new google.maps.LatLng(48.8566, 2.3522); // Paris
            setCurrentLocation(defaultPos);
            initializeMap(defaultPos);
          }
        );
      } else {
        // Browser doesn't support Geolocation
        handleLocationError(false);
        const defaultPos = new google.maps.LatLng(48.8566, 2.3522); // Paris
        setCurrentLocation(defaultPos);
        initializeMap(defaultPos);
      }
    });
  }, [apiKey]);

  const handleLocationError = (browserHasGeolocation: boolean) => {
    toast({
      variant: 'destructive',
      title: 'Erreur de géolocalisation',
      description: browserHasGeolocation
        ? "Le service de géolocalisation a échoué. La carte sera centrée sur Paris."
        : "Votre navigateur ne supporte pas la géolocalisation. La carte sera centrée sur Paris.",
    });
  };

  const initializeMap = (center: google.maps.LatLng) => {
    if (mapRef.current) {
      const map = new google.maps.Map(mapRef.current, {
        center,
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
      });
      mapInstance.current = map;
      placesService.current = new google.maps.places.PlacesService(map);
      
      // Add marker for user's location
      new google.maps.Marker({
        position: center,
        map: map,
        title: 'Votre position',
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: '#4285F4',
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: 2,
        },
      });
      
      searchNearbyGarages(center);
    }
  };

  const searchNearbyGarages = (location: google.maps.LatLng) => {
    if (!placesService.current) return;
    const request: google.maps.places.PlaceSearchRequest = {
      location,
      radius: 5000, // 5 km
      type: 'car_repair',
    };

    placesService.current.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        clearMarkers();
        const newMarkers = results.map(place => createMarker(place));
        setMarkers(newMarkers);
      }
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !placesService.current || !mapInstance.current) return;
    
    const request = {
        query: searchQuery,
        fields: ['name', 'geometry', 'formatted_address', 'place_id'],
    };

    placesService.current.findPlaceFromQuery(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results && results[0].geometry) {
            clearMarkers();
            mapInstance.current?.setCenter(results[0].geometry.location!);
            searchNearbyGarages(results[0].geometry.location!);
        } else {
             toast({
                variant: 'destructive',
                title: 'Aucun résultat',
                description: `Aucun garage trouvé pour "${searchQuery}".`
            });
        }
    });
  };

  const createMarker = (place: google.maps.places.PlaceResult) => {
    if (!place.geometry || !place.geometry.location) return null;

    const marker = new google.maps.Marker({
      map: mapInstance.current,
      position: place.geometry.location,
      title: place.name,
    });

    marker.addListener('click', () => {
      getPlaceDetails(place.place_id!);
    });
    return marker;
  };

  const getPlaceDetails = (placeId: string) => {
    if (!placesService.current) return;
    const request = {
        placeId,
        fields: ['name', 'formatted_address', 'rating', 'formatted_phone_number', 'geometry', 'website', 'opening_hours'],
    };
    placesService.current.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && place) {
            setSelectedPlace(place);
            mapInstance.current?.setCenter(place.geometry!.location!);
            mapInstance.current?.setZoom(15);
        }
    });
  };

  const clearMarkers = () => {
    markers.forEach(marker => marker?.setMap(null));
    setMarkers([]);
    setSelectedPlace(null);
  };
  
  const handleGetDirections = () => {
    if (!selectedPlace || !currentLocation) return;
    const destination = selectedPlace.geometry!.location;
    const origin = currentLocation;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat()},${origin.lng()}&destination=${destination!.lat()},${destination!.lng()}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-4">Garages à proximité</h1>
      
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <Input 
          placeholder="Rechercher un garage ou une adresse..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <Button type="submit"><Search className="mr-2 h-4 w-4" /> Rechercher</Button>
      </form>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
            {!apiKey ? (
                <div style={MAP_CONTAINER_STYLE} className="bg-muted flex items-center justify-center text-center p-4">
                    <p className="text-destructive-foreground bg-destructive p-4 rounded-md">
                        La clé API Google Maps est manquante. Veuillez configurer la variable d'environnement `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
                    </p>
                </div>
            ) : (
                <div ref={mapRef} style={MAP_CONTAINER_STYLE} />
            )}
        </div>
        <div className="md:col-span-1">
            {selectedPlace ? (
                <Card>
                    <CardContent className="p-4">
                        <h3 className="font-bold text-lg mb-2">{selectedPlace.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-start gap-2 mb-2">
                           <MapPin className="w-4 h-4 mt-1 shrink-0" /> 
                           <span>{selectedPlace.formatted_address}</span>
                        </p>
                         {selectedPlace.rating && (
                            <p className="text-sm text-muted-foreground mb-2">
                                Note : {selectedPlace.rating} / 5
                            </p>
                        )}
                        {selectedPlace.formatted_phone_number && (
                            <p className="text-sm text-muted-foreground mb-3">
                                Tél : {selectedPlace.formatted_phone_number}
                            </p>
                        )}
                        
                        <Button onClick={handleGetDirections} className="w-full">
                           <Navigation className="mr-2 h-4 w-4" /> Itinéraire
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                 <Card className="flex items-center justify-center h-full">
                    <CardContent className="p-4 text-center">
                       <MapPin className="mx-auto h-12 w-12 text-muted-foreground" />
                       <p className="mt-4 text-muted-foreground">Sélectionnez un garage sur la carte pour voir ses détails.</p>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
};

export default NearbyGaragesPage;
