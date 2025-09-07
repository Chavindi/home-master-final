import React from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface LocationDisplayProps {
    location: string;
    latitude?: number | null;
    longitude?: number | null;
    distance?: number | null;
    showDistance?: boolean;
    showCoordinates?: boolean;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

export default function LocationDisplay({
    location,
    latitude,
    longitude,
    distance,
    showDistance = true,
    showCoordinates = false,
    className = "",
    size = 'md'
}: LocationDisplayProps) {
    const formatDistance = (dist: number): string => {
        const numDist = Number(dist);
        if (isNaN(numDist)) return 'N/A';
        if (numDist < 1) {
            return `${Math.round(numDist * 1000)}m`;
        }
        return `${numDist.toFixed(1)}km`;
    };

    const formatCoordinates = (lat: number, lng: number): string => {
        const numLat = Number(lat);
        const numLng = Number(lng);
        if (isNaN(numLat) || isNaN(numLng)) return 'Invalid coordinates';
        return `${numLat.toFixed(6)}, ${numLng.toFixed(6)}`;
    };

    const getSizeClasses = () => {
        switch (size) {
            case 'sm':
                return 'text-xs';
            case 'lg':
                return 'text-base';
            default:
                return 'text-sm';
        }
    };

    const getIconSize = () => {
        switch (size) {
            case 'sm':
                return 'h-3 w-3';
            case 'lg':
                return 'h-5 w-5';
            default:
                return 'h-4 w-4';
        }
    };

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <MapPin className={`${getIconSize()} text-gray-500 flex-shrink-0`} />
            
            <div className="flex-1 min-w-0">
                <div className={`${getSizeClasses()} text-gray-900 truncate`}>
                    {location}
                </div>
                
                {showCoordinates && latitude && longitude && typeof latitude === 'number' && typeof longitude === 'number' && (
                    <div className={`${getSizeClasses()} text-gray-500 font-mono`}>
                        {formatCoordinates(latitude, longitude)}
                    </div>
                )}
            </div>

            {showDistance && distance !== null && distance !== undefined && (
                <Badge variant="secondary" className="flex items-center gap-1 flex-shrink-0">
                    <Navigation className="h-3 w-3" />
                    {formatDistance(distance)}
                </Badge>
            )}
        </div>
    );
}
