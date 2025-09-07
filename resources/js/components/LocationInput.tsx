import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Navigation, X, Check } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LocationInputProps {
    value: string;
    latitude?: number | null;
    longitude?: number | null;
    onChange?: (location: string, lat?: number, lng?: number) => void;
    onLocationSelect?: (location: string, lat?: number, lng?: number) => void;
    placeholder?: string;
    label?: string;
    required?: boolean;
    error?: string;
    className?: string;
}

interface LocationSuggestion {
    display_name: string;
    latitude: number;
    longitude: number;
    address: Record<string, string>;
}

// Map event handler component
const MapEventHandler: React.FC<{
    onLocationSelect: (lat: number, lng: number) => void;
}> = ({ onLocationSelect }) => {
    useMapEvents({
        click: (e) => {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
};

export default function LocationInput({
    value,
    latitude,
    longitude,
    onChange,
    onLocationSelect,
    placeholder = "Enter location or address",
    label = "Location",
    required = false,
    error,
    className = ""
}: LocationInputProps) {
    const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number]>([6.9271, 79.8612]); // Default: Colombo
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(
        latitude && longitude && typeof latitude === 'number' && typeof longitude === 'number' 
            ? { lat: Number(latitude), lng: Number(longitude) } 
            : null
    );
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);

    // Helper function to handle location changes
    const handleLocationChange = (location: string, lat?: number, lng?: number) => {
        if (onLocationSelect) {
            onLocationSelect(location, lat, lng);
        } else if (onChange) {
            onChange(location, lat, lng);
        }
    };

    useEffect(() => {
        // Update selected location when props change
        if (latitude && longitude && typeof latitude === 'number' && typeof longitude === 'number') {
            setSelectedLocation({ lat: latitude, lng: longitude });
            setMapCenter([latitude, longitude]);
        } else if (!latitude || !longitude) {
            setSelectedLocation(null);
        }
    }, [latitude, longitude]);

    useEffect(() => {
        // Close suggestions when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getLocationSuggestions = async (query: string) => {
        if (query.length < 3) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);
        try {
            const apiUrl = `/api/location/suggestions?query=${encodeURIComponent(query)}`;
            console.log('Calling suggestions API:', apiUrl);
            
            const response = await fetch(apiUrl);
            console.log('Suggestions API response status:', response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log('Suggestions API response data:', result);
                
                if (result.success && result.data) {
                    setSuggestions(result.data || []);
                } else {
                    console.warn('Suggestions API returned success: false');
                    setSuggestions([]);
                }
            } else {
                console.warn('Suggestions API request failed');
                setSuggestions([]);
            }
        } catch (error) {
            console.error('Error fetching location suggestions:', error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        if (onChange) {
            onChange(newValue);
        }
        
        if (newValue.length >= 3) {
            getLocationSuggestions(newValue);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSuggestionSelect = async (suggestion: LocationSuggestion) => {
        const lat = Number(suggestion.latitude);
        const lng = Number(suggestion.longitude);
        
        if (isNaN(lat) || isNaN(lng)) {
            console.error('Invalid coordinates from suggestion:', suggestion);
            return;
        }
        
        handleLocationChange(suggestion.display_name, lat, lng);
        setSelectedLocation({ lat, lng });
        setMapCenter([lat, lng]);
        setShowSuggestions(false);
        setSuggestions([]);
    };

    const handleMapLocationSelect = async (lat: number, lng: number) => {
        const numLat = Number(lat);
        const numLng = Number(lng);
        
        if (isNaN(numLat) || isNaN(numLng)) {
            console.error('Invalid coordinates from map:', { lat, lng });
            return;
        }
        
        setSelectedLocation({ lat: numLat, lng: numLng });
        setMapCenter([numLat, numLng]);
        
        try {
            // Reverse geocode to get address
            const apiUrl = `/api/location/reverse-geocode?latitude=${numLat}&longitude=${numLng}`;
            console.log('Calling reverse geocoding API:', apiUrl);
            
            const response = await fetch(apiUrl);
            console.log('API response status:', response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log('API response data:', result);
                
                if (result.success && result.data) {
                    handleLocationChange(result.data.display_name, numLat, numLng);
                } else {
                    console.warn('API returned success: false, falling back to coordinates');
                    // Fallback to coordinates if reverse geocoding fails
                    handleLocationChange(`${numLat.toFixed(6)}, ${numLng.toFixed(6)}`, numLat, numLng);
                }
            } else {
                console.warn('API request failed, falling back to coordinates');
                // Fallback to coordinates if reverse geocoding fails
                handleLocationChange(`${numLat.toFixed(6)}, ${numLng.toFixed(6)}`, numLat, numLng);
            }
        } catch (error) {
            console.error('Error reverse geocoding:', error);
            handleLocationChange(`${numLat.toFixed(6)}, ${numLng.toFixed(6)}`, numLat, numLng);
        }
    };

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    await handleMapLocationSelect(latitude, longitude);
                },
                (error) => {
                    console.error('Error getting current location:', error);
                }
            );
        }
    };

    const clearLocation = () => {
        handleLocationChange('', undefined, undefined);
        setSelectedLocation(null);
        setSuggestions([]);
        setShowSuggestions(false);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    return (
        <div className={`space-y-2 ${className}`}>
            <Label htmlFor="location-input">
                {label} {required && <span className="text-red-500">*</span>}
            </Label>
            
            <div className="relative">
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <Input
                            ref={inputRef}
                            id="location-input"
                            value={value}
                            onChange={handleInputChange}
                            placeholder={placeholder}
                            className={`pr-10 ${error ? 'border-red-500' : ''}`}
                            onFocus={() => {
                                if (suggestions.length > 0) {
                                    setShowSuggestions(true);
                                }
                            }}
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                            {selectedLocation && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearLocation}
                                    className="h-6 w-6 p-0"
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowMap(!showMap)}
                                className="h-6 w-6 p-0"
                            >
                                <MapPin className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={getCurrentLocation}
                        className="flex items-center gap-1"
                    >
                        <Navigation className="h-4 w-4" />
                        Current
                    </Button>
                </div>

                {/* Location Suggestions */}
                {showSuggestions && (
                    <div
                        ref={suggestionsRef}
                        className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto"
                    >
                        {isLoading ? (
                            <div className="px-4 py-3 text-sm text-gray-500">Loading...</div>
                        ) : suggestions.length > 0 ? (
                            suggestions.map((suggestion, index) => (
                                <div
                                    key={index}
                                    className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                    onClick={() => handleSuggestionSelect(suggestion)}
                                >
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                        <div className="flex-1">
                                            <div className="font-medium text-sm">
                                                {suggestion.address.house_number && `${suggestion.address.house_number} `}
                                                {suggestion.address.road || suggestion.address.street}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {suggestion.address.city || suggestion.address.town || suggestion.address.village}
                                                {suggestion.address.state && `, ${suggestion.address.state}`}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-3 text-sm text-gray-500">No locations found</div>
                        )}
                    </div>
                )}

                {/* Error Message */}
                {error && <p className="text-red-500 text-sm mt-1">{error}</p>}

                {/* Selected Location Info */}
                {selectedLocation && selectedLocation.lat && selectedLocation.lng && (
                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                            <Check className="h-4 w-4 text-green-600" />
                            <span className="text-green-800">
                                Location selected: {Number(selectedLocation.lat).toFixed(6)}, {Number(selectedLocation.lng).toFixed(6)}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Map for Location Selection */}
            {showMap && (
                <Card>
                    <CardContent className="p-4">
                        <div className="mb-4">
                            <h4 className="font-medium mb-2">Select Location on Map</h4>
                            <p className="text-sm text-gray-600">
                                Click anywhere on the map to set the location, or use the "Current" button above.
                            </p>
                        </div>
                        <div className="h-64 rounded-lg overflow-hidden border border-gray-200">
                            <MapContainer
                                center={mapCenter}
                                zoom={13}
                                style={{ height: '100%', width: '100%' }}
                                zoomControl={true}
                                scrollWheelZoom={true}
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                
                                <MapEventHandler onLocationSelect={handleMapLocationSelect} />

                                {selectedLocation && selectedLocation.lat && selectedLocation.lng && (
                                    <Marker
                                        position={[Number(selectedLocation.lat), Number(selectedLocation.lng)]}
                                        icon={L.divIcon({
                                            className: 'custom-marker',
                                            html: `<div style="
                                                width: 20px; 
                                                height: 20px; 
                                                background-color: #008ACC; 
                                                border: 3px solid white; 
                                                border-radius: 50%; 
                                                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                                            "></div>`,
                                            iconSize: [20, 20],
                                            iconAnchor: [10, 10]
                                        })}
                                    />
                                )}
                            </MapContainer>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
