import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polygon, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MousePointer, X, Check, AlertCircle, CheckCircle, Info } from 'lucide-react';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface SimpleMapDrawingProps {
    center: [number, number];
    onAreaDrawn: (coordinates: [number, number][]) => void;
    initialRadius?: number;
    showRadiusSlider?: boolean;
}

// Custom marker icon for drawing points
const createCustomIcon = (color: string) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="
            width: 20px; 
            height: 20px; 
            background-color: ${color}; 
            border: 3px solid white; 
            border-radius: 50%; 
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
};

// Map event handler component
const MapEventHandler: React.FC<{
    isDrawing: boolean;
    onPointAdded: (lat: number, lng: number) => void;
}> = ({ isDrawing, onPointAdded }) => {
    useMapEvents({
        click: (e) => {
            if (isDrawing) {
                onPointAdded(e.latlng.lat, e.latlng.lng);
            }
        },
    });
    return null;
};

export default function SimpleMapDrawing({ center, onAreaDrawn, initialRadius = 10, showRadiusSlider = false }: SimpleMapDrawingProps) {
    const [isDrawing, setIsDrawing] = useState(false);
    const [points, setPoints] = useState<[number, number][]>([]);
    const [mapKey, setMapKey] = useState(0); // Force map re-render
    const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

    const startDrawing = () => {
        setIsDrawing(true);
        setPoints([]);
        setMapKey(prev => prev + 1);
        setMessage({ type: 'info', text: 'Click anywhere on the map to start adding points. You need at least 3 points to create a service area.' });
    };

    const handlePointAdded = (lat: number, lng: number) => {
        setPoints(prev => [...prev, [lat, lng]]);
        setMessage(null); // Clear any previous messages
    };

    const finishDrawing = () => {
        if (points.length < 3) {
            // Show better error feedback instead of alert
            setMessage({ type: 'error', text: 'Please add at least 3 points to create a service area' });
            return;
        }
        onAreaDrawn(points);
    };

    const cancelDrawing = () => {
        setIsDrawing(false);
        setPoints([]);
        setMessage(null);
        // Since onCancel is not provided, we'll just close the drawing mode
    };

    const removeLastPoint = () => {
        setPoints(prev => prev.slice(0, -1));
    };

    return (
        <div className="space-y-4">
            {/* Status Message */}
            {message && (
                <div className={`p-3 rounded-lg border ${
                    message.type === 'error' 
                        ? 'bg-red-50 border-red-200 text-red-700' 
                        : message.type === 'success'
                        ? 'bg-green-50 border-green-200 text-green-700'
                        : 'bg-blue-50 border-blue-200 text-blue-700'
                }`}>
                    <div className="flex items-center gap-2">
                        {message.type === 'error' ? (
                            <AlertCircle className="h-4 w-4" />
                        ) : message.type === 'success' ? (
                            <CheckCircle className="h-4 w-4" />
                        ) : (
                            <Info className="h-4 w-4" />
                        )}
                        <span className="text-sm font-medium">{message.text}</span>
                    </div>
                </div>
            )}

            {/* Drawing Controls */}
            <div className="bg-gradient-to-r from-[#008ACC]/5 to-[#00BBAA]/5 p-4 rounded-lg border border-[#008ACC]/20">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {!isDrawing ? (
                            <Button 
                                onClick={startDrawing} 
                                className="flex items-center gap-2 bg-[#008ACC] hover:bg-[#005C99] text-white"
                                size="lg"
                            >
                                <MousePointer className="h-5 w-5" />
                                Start Drawing Service Area
                            </Button>
                        ) : (
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 px-3 py-2 bg-[#008ACC]/10 rounded-lg">
                                    <MousePointer className="h-5 w-5 text-[#008ACC]" />
                                    <span className="text-sm font-medium text-[#002C54]">
                                        Click to add points ({points.length})
                                    </span>
                                </div>
                                <div className="text-sm text-[#004477]/70">
                                    {points.length < 3 ? `Need ${3 - points.length} more points` : 'Ready to finish!'}
                                </div>
                            </div>
                        )}
                    </div>
                    
                    {isDrawing && (
                        <div className="flex items-center gap-2">
                            <Button
                                onClick={removeLastPoint}
                                disabled={points.length === 0}
                                variant="outline"
                                size="sm"
                                className="border-[#FF8000]/30 text-[#FF8000] hover:bg-[#FF8000]/5"
                            >
                                <X className="h-4 w-4 mr-1" />
                                Undo Last
                            </Button>
                            <Button
                                onClick={finishDrawing}
                                disabled={points.length < 3}
                                size="sm"
                                className="bg-[#33CC88] hover:bg-[#2BA876] text-white"
                            >
                                <Check className="h-4 w-4 mr-1" />
                                Finish Area ({points.length}/3)
                            </Button>
                            <Button
                                onClick={cancelDrawing}
                                variant="outline"
                                size="sm"
                                className="border-[#004477]/30 text-[#004477] hover:bg-[#004477]/5"
                            >
                                <X className="h-4 w-4 mr-1" />
                                Cancel
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Instructions */}
            {isDrawing && (
                <div className="bg-[#008ACC]/5 border border-[#008ACC]/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-[#008ACC] mt-0.5" />
                        <div>
                            <h4 className="font-semibold text-[#002C54] mb-2">How to Draw Your Service Area:</h4>
                            <ul className="text-sm text-[#004477]/70 space-y-1">
                                <li>• <strong>Click anywhere on the map</strong> to add points</li>
                                <li>• <strong>Add at least 3 points</strong> to create a service area</li>
                                <li>• <strong>Click "Undo Last"</strong> to remove the most recent point</li>
                                <li>• <strong>Click "Finish Area"</strong> when you're satisfied with the shape</li>
                                <li>• The area will be automatically created from your points</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* Map Container */}
            <div className="h-96 rounded-lg overflow-hidden border-2 border-[#008ACC]/20 shadow-lg">
                <MapContainer
                    key={mapKey}
                    center={center}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={true}
                    scrollWheelZoom={true}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    
                    <MapEventHandler 
                        isDrawing={isDrawing} 
                        onPointAdded={handlePointAdded} 
                    />

                    {/* Draw existing points */}
                    {points.map((point, index) => (
                        <Marker
                            key={index}
                            position={point}
                            icon={createCustomIcon('#008ACC')}
                        />
                    ))}

                    {/* Draw polygon if we have enough points */}
                    {points.length >= 3 && (
                        <Polygon
                            positions={points}
                            pathOptions={{
                                color: '#008ACC',
                                fillColor: '#008ACC',
                                fillOpacity: 0.3,
                                weight: 2
                            }}
                        />
                    )}
                </MapContainer>
            </div>

            {/* Points List */}
            {points.length > 0 && (
                <div className="bg-[#008ACC]/5 border border-[#008ACC]/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-[#002C54] mb-3 flex items-center gap-2">
                        <div className="w-2 h-2 bg-[#008ACC] rounded-full"></div>
                        Points Added ({points.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                        {points.map((point, index) => (
                            <div key={index} className="flex items-center gap-2 bg-white p-3 rounded-lg border border-[#008ACC]/10 shadow-sm">
                                <div className="w-3 h-3 bg-[#008ACC] rounded-full"></div>
                                <span className="text-[#004477]/70">
                                    Point {index + 1}: {Number(point[0]).toFixed(4)}, {Number(point[1]).toFixed(4)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tips */}
            <div className="bg-[#FFCC00]/5 border border-[#FFCC00]/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-[#FFCC00] rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-[#002C54] text-xs font-bold">💡</span>
                    </div>
                    <div>
                        <h4 className="font-semibold text-[#002C54] mb-2">Pro Tips:</h4>
                        <ul className="text-sm text-[#004477]/70 space-y-1">
                            <li>• <strong>Draw a simple shape</strong> around the area where you want to work</li>
                            <li>• <strong>Add more points</strong> for better accuracy and coverage</li>
                            <li>• <strong>Use "Undo Last"</strong> to fix mistakes without starting over</li>
                            <li>• <strong>Consider your travel time</strong> - don't make areas too large</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
