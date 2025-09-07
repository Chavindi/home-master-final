import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { 
    MapPin, 
    Save, 
    AlertCircle, 
    CheckCircle,
    Plus,
    Trash2,
    ArrowRight,
    ArrowLeft,
    Home,
    Building,
    Car,
    Clock,
    DollarSign,
    Map,
    Info,
    HelpCircle,
    Target,
    Users,
    X
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import SimpleMapDrawing from '@/components/SimpleMapDrawing';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Service Areas', href: '/service-areas' }
];

interface ServiceArea {
    id?: number;
    name: string;
    description?: string;
    coordinates: [number, number][];
    radius?: number;
    hourly_rate?: number;
    working_hours?: {
        start: string;
        end: string;
        days: string[];
    };
    is_active: boolean;
}

const AREA_TEMPLATES = [
    {
        id: 'home',
        name: 'My Home Area',
        description: '5km radius around your home',
        radius: 5,
        icon: Home
    },
    {
        id: 'neighborhood',
        name: 'My Neighborhood',
        description: '10km radius around your home',
        radius: 10,
        icon: Building
    },
    {
        id: 'city',
        name: 'My City',
        description: '20km radius around your home',
        radius: 20,
        icon: Car
    }
];

const WORKING_HOURS = [
    { label: 'Morning (6 AM - 12 PM)', start: '06:00', end: '12:00' },
    { label: 'Afternoon (12 PM - 6 PM)', start: '12:00', end: '18:00' },
    { label: 'Evening (6 PM - 10 PM)', start: '18:00', end: '22:00' },
    { label: 'Full Day (8 AM - 6 PM)', start: '08:00', end: '18:00' }
];

export default function ServiceAreas() {
    const [areas, setAreas] = useState<ServiceArea[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedTemplate, setSelectedTemplate] = useState<string>('');
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [showMapDrawing, setShowMapDrawing] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number]>([6.9271, 79.8612]); // Default: Colombo
    const [showHelp, setShowHelp] = useState(false);
    const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);
    const [showEditForm, setShowEditForm] = useState(false);

    useEffect(() => {
        loadServiceAreas();
        getCurrentLocation();
    }, []);

    const loadServiceAreas = async () => {
        try {
            const response = await fetch('/api/service-areas', {
                headers: { 'Accept': 'application/json' },
                credentials: 'same-origin',
            });
            
            if (response.ok) {
                const data = await response.json();
                setAreas(data.areas || []);
            }
        } catch (error) {
            console.error('Error loading service areas:', error);
            setMessage({ type: 'error', text: 'Unable to load your service areas. Please try again.' });
        }
    };

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserLocation({ lat: latitude, lng: longitude });
                    setMapCenter([latitude, longitude]);
                },
                () => {
                    setUserLocation({ lat: 6.9271, lng: 79.8612 });
                    setMessage({ type: 'error', text: 'Unable to get your location. Please set your location manually.' });
                }
            );
        } else {
            setUserLocation({ lat: 6.9271, lng: 79.8612 });
            setMessage({ type: 'error', text: 'Location services not available. Please set your location manually.' });
        }
    };

    const handleSaveAreas = async () => {
        if (areas.length === 0) {
            setMessage({ type: 'error', text: 'Please add at least one service area before saving.' });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const response = await fetch('/api/service-areas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ areas }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: data.message || 'Service areas saved successfully!' });
                setAreas(data.areas || areas);
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to save service areas. Please try again.' });
            }
        } catch (error) {
            console.error('Error saving service areas:', error);
            setMessage({ type: 'error', text: 'Unable to save service areas. Please check your connection and try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const createAreaFromTemplate = (templateId: string) => {
        const template = AREA_TEMPLATES.find(t => t.id === templateId);
        if (!template || !userLocation) return;

        const coordinates = createCircleCoordinates(userLocation.lat, userLocation.lng, template.radius);

        const newArea: ServiceArea = {
            name: template.name,
            description: template.description,
            coordinates,
            radius: template.radius,
            hourly_rate: 0,
            working_hours: {
                start: '08:00',
                end: '18:00',
                days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
            },
            is_active: true
        };

        setAreas(prev => [...prev, newArea]);
        setSelectedTemplate('');
        setMessage({ type: 'success', text: `${template.name} added successfully!` });
    };

    const createCircleCoordinates = (lat: number, lng: number, radiusKm: number): [number, number][] => {
        const coordinates: [number, number][] = [];
        const points = 16;
        
        for (let i = 0; i < points; i++) {
            const angle = (i * 360) / points;
            const radian = (angle * Math.PI) / 180;
            const latOffset = (radiusKm / 111.32) * Math.cos(radian);
            const lngOffset = (radiusKm / (111.32 * Math.cos(lat * Math.PI / 180))) * Math.sin(radian);
            coordinates.push([lat + latOffset, lng + lngOffset]);
        }
        
        return coordinates;
    };

    const deleteArea = (areaId: number | undefined) => {
        if (areaId === undefined) return;
        setAreas(prev => prev.filter(area => area.id !== areaId));
        setMessage({ type: 'success', text: 'Service area removed successfully!' });
    };

    const startDrawing = () => {
        setShowMapDrawing(true);
    };

    const renderStep1 = () => (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="border border-[#008ACC]/20 bg-[#008ACC]/5 rounded-lg">
                <div className="p-6">
                    <h2 className="flex items-center gap-2 text-[#008ACC] text-lg font-semibold mb-2">
                        <Target className="h-5 w-5" />
                        Welcome to Service Area Setup
                    </h2>
                    <p className="text-[#004477]/70 mb-4">
                        Define the areas where you want to provide services. This helps customers find you and ensures you only see relevant job requests.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg">
                            <Users className="h-8 w-8 mx-auto mb-2 text-[#008ACC]" />
                            <h3 className="font-semibold text-[#002C54]">Find Customers</h3>
                            <p className="text-sm text-[#004477]/70">Customers in your areas will see your profile</p>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <Map className="h-8 w-8 mx-auto mb-2 text-[#008ACC]" />
                            <h3 className="font-semibold text-[#002C54]">Get Job Requests</h3>
                            <p className="text-sm text-[#004477]/70">Only see jobs within your service areas</p>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg">
                            <DollarSign className="h-8 w-8 mx-auto mb-2 text-[#008ACC]" />
                            <h3 className="font-semibold text-[#002C54]">Set Your Rates</h3>
                            <p className="text-sm text-[#004477]/70">Different rates for different areas</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Setup Templates */}
            <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                <div className="p-6">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-[#002C54] mb-2">
                        <Plus className="h-5 w-5" />
                        Quick Setup
                    </h2>
                    <p className="text-[#004477]/70 mb-4">
                        Choose a template to quickly set up your service area around your current location.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {AREA_TEMPLATES.map((template) => {
                            const Icon = template.icon;
                            return (
                                <div 
                                    key={template.id}
                                    className={`cursor-pointer transition-all hover:shadow-md border rounded-lg p-4 text-center ${
                                        selectedTemplate === template.id ? 'ring-2 ring-[#008ACC] border-[#008ACC]' : 'border-[#005C99]/20'
                                    }`}
                                    onClick={() => setSelectedTemplate(template.id)}
                                >
                                    <Icon className="h-8 w-8 mx-auto mb-2 text-[#008ACC]" />
                                    <h3 className="font-semibold text-[#002C54]">{template.name}</h3>
                                    <p className="text-sm text-[#004477]/70">{template.description}</p>
                                </div>
                            );
                        })}
                    </div>
                    
                    {selectedTemplate && (
                        <div className="mt-4 text-center">
                            <button 
                                onClick={() => createAreaFromTemplate(selectedTemplate)}
                                disabled={!userLocation}
                                className="inline-flex items-center px-4 py-2 bg-[#008ACC] text-white rounded-lg hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add {AREA_TEMPLATES.find(t => t.id === selectedTemplate)?.name}
                            </button>
                            {!userLocation && (
                                <p className="text-sm text-[#004477]/70 mt-2">
                                    Please allow location access to use templates
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Manual Setup */}
            <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                <div className="p-6">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-[#002C54] mb-2">
                        <Map className="h-5 w-5" />
                        Draw Custom Area
                    </h2>
                    <p className="text-[#004477]/70 mb-4">
                        Draw your own custom service area on the map for more precise control.
                    </p>
                    <button 
                        onClick={startDrawing}
                        className="inline-flex items-center px-4 py-2 border border-[#005C99]/30 rounded-lg text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors w-full"
                    >
                        <Map className="h-4 w-4 mr-2" />
                        Open Map Drawing Tool
                    </button>
                </div>
            </div>

            {/* Current Service Areas */}
            {areas.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="p-6">
                        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#002C54] mb-4">
                            <CheckCircle className="h-5 w-5 text-[#33CC88]" />
                            Your Service Areas ({areas.length})
                        </h2>
                        <div className="space-y-3">
                            {areas.map((area, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-[#005C99]/5 rounded-lg">
                                    <div>
                                        <h4 className="font-semibold text-[#002C54]">{area.name}</h4>
                                        <p className="text-sm text-[#004477]/70">
                                            {area.description || `${area.coordinates.length} points`}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => deleteArea(area.id)}
                                        className="text-[#FF8000] hover:text-[#E67300] p-1 rounded hover:bg-red-50 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
                <button 
                    disabled
                    className="inline-flex items-center px-4 py-2 border border-[#005C99]/30 rounded-lg text-[#004477]/50 bg-[#005C99]/5 cursor-not-allowed"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                </button>
                <button 
                    onClick={() => setCurrentStep(2)}
                    disabled={areas.length === 0}
                    className="inline-flex items-center px-4 py-2 bg-[#008ACC] text-white rounded-lg hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                >
                    Next: Set Rates & Hours
                    <ArrowRight className="h-4 w-4 ml-2" />
                </button>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                <div className="p-6">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-[#002C54] mb-2">
                        <DollarSign className="h-5 w-5" />
                        Set Rates & Working Hours
                    </h2>
                    <p className="text-[#004477]/70 mb-4">
                        Configure your hourly rates and working hours for each service area.
                    </p>
                    <div className="space-y-4">
                        {areas.map((area, index) => (
                            <div key={index} className="border-2 border-[#008ACC]/20 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-[#002C54] mb-4">{area.name}</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor={`rate-${index}`} className="block text-sm font-medium text-[#002C54] mb-1">Hourly Rate ($)</label>
                                        <input
                                            id={`rate-${index}`}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={area.hourly_rate || 0}
                                            onChange={(e) => {
                                                const newAreas = [...areas];
                                                newAreas[index].hourly_rate = parseFloat(e.target.value) || 0;
                                                setAreas(newAreas);
                                            }}
                                            placeholder="Enter your hourly rate"
                                            className="w-full px-3 py-2 border border-[#005C99]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-[#002C54] mb-1">Working Hours</label>
                                        <select
                                            value={`${area.working_hours?.start || '08:00'}-${area.working_hours?.end || '18:00'}`}
                                            onChange={(e) => {
                                                const [start, end] = e.target.value.split('-');
                                                const newAreas = [...areas];
                                                newAreas[index].working_hours = {
                                                    start,
                                                    end,
                                                    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
                                                };
                                                setAreas(newAreas);
                                            }}
                                            className="w-full px-3 py-2 border border-[#005C99]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                        >
                                                {WORKING_HOURS.map((hours) => (
                                                <option key={`${hours.start}-${hours.end}`} value={`${hours.start}-${hours.end}`}>
                                                        {hours.label}
                                                </option>
                                                ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
                <button 
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center px-4 py-2 border border-[#005C99]/30 rounded-lg text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Areas
                </button>
                <button 
                    onClick={handleSaveAreas}
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-[#008ACC] text-white rounded-lg hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                >
                    {isLoading ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4 mr-2" />
                            Save All Settings
                        </>
                    )}
                </button>
            </div>
        </div>
    );

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="Service Areas" />
            
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-[#002C54]">Service Areas</h1>
                            <p className="text-[#004477]/70 mt-2">
                                Define where you want to provide services and set your rates
                            </p>
                        </div>
                        <button
                            onClick={() => setShowHelp(!showHelp)}
                            className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-lg text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:ring-offset-2 transition-colors"
                        >
                            <HelpCircle className="h-4 w-4 mr-2" />
                            Help
                        </button>
                    </div>
                </div>

                {/* Help Section */}
                {showHelp && (
                    <div className="mb-6 p-4 bg-[#008ACC]/5 border border-[#008ACC]/20 rounded-lg">
                        <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-[#008ACC] mt-0.5" />
                            <div className="text-sm text-[#002C54]">
                            <strong>How Service Areas Work:</strong><br />
                            • Service areas define where you're willing to work<br />
                            • Customers in these areas will see your profile<br />
                            • You'll only receive job requests from these areas<br />
                            • You can set different rates for different areas<br />
                            • Larger areas mean more potential customers but more travel time
                            </div>
                        </div>
                    </div>
                )}

                {/* Status Messages */}
                {message && (
                    <div className={`mb-6 p-4 border rounded-lg ${
                        message.type === 'error' 
                            ? 'bg-red-50 border-red-200 text-[#FF8000]700' 
                            : 'bg-[#33CC88]50 border-green-200 text-green-700'
                    }`}>
                        <div className="flex items-start gap-3">
                        {message.type === 'error' ? (
                                <AlertCircle className="h-5 w-5 mt-0.5" />
                        ) : (
                                <CheckCircle className="h-5 w-5 mt-0.5" />
                        )}
                            <div className="text-sm">{message.text}</div>
                        </div>
                    </div>
                )}

                {/* Step Indicator */}
                <div className="mb-6">
                    <div className="flex items-center justify-center space-x-4">
                        <div className={`flex items-center ${currentStep >= 1 ? 'text-[#008ACC]' : 'text-[#004477]/50'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                                currentStep >= 1 ? 'bg-[#008ACC] text-white border-blue-600' : 'border-[#005C99]/20400'
                            }`}>
                                1
                            </div>
                            <span className="ml-2 font-medium">Define Areas</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#004477]/50" />
                        <div className={`flex items-center ${currentStep >= 2 ? 'text-[#008ACC]' : 'text-[#004477]/50'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                                currentStep >= 2 ? 'bg-[#008ACC] text-white border-blue-600' : 'border-[#005C99]/20400'
                            }`}>
                                2
                            </div>
                            <span className="ml-2 font-medium">Set Rates</span>
                        </div>
                    </div>
                </div>

                {/* Step Content */}
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
            </div>

            {/* Map Drawing Modal */}
            {showMapDrawing && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl">
                        <div className="p-6 border-b border-[#008ACC]/20 flex items-center justify-between bg-gradient-to-r from-[#008ACC]/5 to-[#00BBAA]/5">
                            <div>
                                <h2 className="text-xl font-semibold text-[#002C54] flex items-center gap-2">
                                    <Map className="h-6 w-6 text-[#008ACC]" />
                                    Draw Your Service Area
                                </h2>
                                <p className="text-sm text-[#004477]/70 mt-1">
                                    Click on the map to create a custom service area where you want to work
                                </p>
                            </div>
                            <button
                                onClick={() => setShowMapDrawing(false)}
                                className="p-2 rounded-lg hover:bg-[#008ACC]/10 transition-colors group"
                            >
                                <X className="h-5 w-5 text-[#004477]/70 group-hover:text-[#002C54]" />
                            </button>
                        </div>
                        <div className="flex-1 p-6 overflow-y-auto">
                            <SimpleMapDrawing
                                center={mapCenter}
                                onAreaDrawn={(coordinates) => {
                                    const newArea: ServiceArea = {
                                        name: `Custom Area ${areas.length + 1}`,
                                        description: 'Custom drawn area',
                                        coordinates,
                                        radius: 0,
                                        hourly_rate: 0,
                                        working_hours: {
                                            start: '08:00',
                                            end: '18:00',
                                            days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
                                        },
                                        is_active: true
                                    };
                                    setAreas(prev => [...prev, newArea]);
                                    setShowMapDrawing(false);
                                    setMessage({ type: 'success', text: 'Custom service area added successfully!' });
                                }}
                                initialRadius={10}
                                showRadiusSlider={true}
                            />
                        </div>
                    </div>
                </div>
            )}
        </VelzonLayout>
    );
}
