import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Search, X } from 'lucide-react';
import LocationInput from './LocationInput';

interface LocationSearchProps {
    onSearch: (params: {
        latitude?: number;
        longitude?: number;
        radius: number;
        location?: string;
    }) => void;
    initialRadius?: number;
    showRadiusSlider?: boolean;
    className?: string;
}

export default function LocationSearch({
    onSearch,
    initialRadius = 10,
    showRadiusSlider = true,
    className = ""
}: LocationSearchProps) {
    const [searchLocation, setSearchLocation] = useState('');
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [radius, setRadius] = useState(initialRadius);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);

    const getCurrentLocation = () => {
        setIsLoadingLocation(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserLocation({ lat: latitude, lng: longitude });
                    setLatitude(latitude);
                    setLongitude(longitude);
                    setIsLoadingLocation(false);
                },
                (error) => {
                    console.error('Error getting location:', error);
                    setIsLoadingLocation(false);
                }
            );
        } else {
            setIsLoadingLocation(false);
        }
    };

    const handleLocationChange = (location: string, lat?: number, lng?: number) => {
        setSearchLocation(location);
        setLatitude(lat || null);
        setLongitude(lng || null);
    };

    const handleSearch = () => {
        onSearch({
            latitude: latitude || undefined,
            longitude: longitude || undefined,
            radius,
            location: searchLocation || undefined,
        });
    };

    const clearSearch = () => {
        setSearchLocation('');
        setLatitude(null);
        setLongitude(null);
        setRadius(initialRadius);
        setUserLocation(null);
    };

    const useCurrentLocation = () => {
        if (userLocation) {
            setLatitude(userLocation.lat);
            setLongitude(userLocation.lng);
            setSearchLocation('Current Location');
        }
    };

    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Location Search
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Search Location</Label>
                    <LocationInput
                        value={searchLocation}
                        latitude={latitude}
                        longitude={longitude}
                        onChange={handleLocationChange}
                        placeholder="Enter location or address"
                        error=""
                    />
                </div>

                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={getCurrentLocation}
                        disabled={isLoadingLocation}
                        className="flex items-center gap-2"
                    >
                        <Navigation className="h-4 w-4" />
                        {isLoadingLocation ? 'Getting Location...' : 'Get Current Location'}
                    </Button>

                    {userLocation && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={useCurrentLocation}
                            className="flex items-center gap-2"
                        >
                            <MapPin className="h-4 w-4" />
                            Use Current
                        </Button>
                    )}
                </div>

                {showRadiusSlider && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label>Search Radius</Label>
                            <Badge variant="secondary">{radius} km</Badge>
                        </div>
                        <Slider
                            value={[radius]}
                            onValueChange={(value) => setRadius(value[0])}
                            max={50}
                            min={1}
                            step={1}
                            className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>1 km</span>
                            <span>25 km</span>
                            <span>50 km</span>
                        </div>
                    </div>
                )}

                <div className="flex gap-2">
                    <Button
                        onClick={handleSearch}
                        disabled={!searchLocation && !latitude}
                        className="flex-1"
                    >
                        <Search className="h-4 w-4 mr-2" />
                        Search
                    </Button>
                    
                    {(searchLocation || latitude) && (
                        <Button
                            variant="outline"
                            onClick={clearSearch}
                            className="flex items-center gap-2"
                        >
                            <X className="h-4 w-4" />
                            Clear
                        </Button>
                    )}
                </div>

                {latitude && longitude && typeof latitude === 'number' && typeof longitude === 'number' && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-blue-800">
                            <MapPin className="h-4 w-4" />
                            <span>
                                Selected: {Number(latitude).toFixed(6)}, {Number(longitude).toFixed(6)}
                            </span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
