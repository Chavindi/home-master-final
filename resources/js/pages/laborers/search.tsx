import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { 
    Search, 
    MapPin, 
    Star, 
    Clock, 
    DollarSign, 
    Navigation,
    Filter,
    User,
    Award,
    MessageSquare,
    Phone,
    Mail
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import ChatbotMessage from '@/components/ChatbotMessage';
import Chatbot from '@/components/Chatbot';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Find Laborers', href: '/laborers/search' },
];

interface LaborerProfile {
    experience_years: number;
    skills: string[];
    hourly_rate: number;
    bio?: string;
}

interface ServiceArea {
    id: number;
    name: string;
    coordinates: [number, number][];
    radius: number;
}

interface Laborer {
    id: number;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    status: string;
    laborerProfile?: LaborerProfile;
    serviceAreas?: ServiceArea[];
    reviews_received_avg_rating?: number;
    reviews_received_count?: number;
}

interface PageProps extends Record<string, unknown> {
    laborers: {
        data: Laborer[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        latitude?: number;
        longitude?: number;
        radius?: number;
        skills?: string;
        min_rating?: number;
        min_experience?: number;
    };
}

export default function LaborersSearch() {
    const { laborers, filters } = usePage<PageProps>().props;
    const [searchFilters, setSearchFilters] = useState({
        skills: filters.skills || 'all',
        min_rating: filters.min_rating?.toString() || 'any',
        min_experience: filters.min_experience?.toString() || 'any',
        radius: filters.radius?.toString() || '10',
        max_budget: undefined as number | undefined,
        budget_friendly: false,
        available_now: false,
    });
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);

    // Initialize filters from chatbot data or URL parameters
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Check for chatbot-provided filters
        const skills = urlParams.get('skills');
        const location = urlParams.get('location');
        const maxBudget = urlParams.get('max_budget') || urlParams.get('budget_max');
        const minRating = urlParams.get('min_rating');
        const budgetType = urlParams.get('budget_type');
        const urgency = urlParams.get('urgency');
        const availableNow = urlParams.get('available_now');
        
        // Update search filters based on chatbot data
        const newFilters = { ...searchFilters };
        let hasChanges = false;
        
        if (skills && skills !== 'all') {
            // Handle comma-separated skills
            const skillArray = skills.split(',').map(s => s.trim());
            if (skillArray.length > 0) {
                newFilters.skills = skillArray[0]; // Use first skill for dropdown
                hasChanges = true;
            }
        }
        
        if (minRating && minRating !== 'any') {
            newFilters.min_rating = minRating;
            hasChanges = true;
        }
        
        if (maxBudget) {
            // You could add a budget filter to your UI if needed
            newFilters.max_budget = parseInt(maxBudget);
            hasChanges = true;
        }
        
        // Handle budget type preferences
        if (budgetType === 'premium') {
            newFilters.min_rating = '4.5';
            hasChanges = true;
        } else if (budgetType === 'low') {
            // Could set a max budget filter
            newFilters.budget_friendly = true;
            hasChanges = true;
        }
        
        // Handle urgency
        if (urgency === 'high' || availableNow === 'true') {
            newFilters.available_now = true;
            hasChanges = true;
        }
        
        if (hasChanges) {
            setSearchFilters(newFilters);
            
            // Optionally auto-search with the new filters
            // You could uncomment this to auto-search when arriving from chatbot
            // setTimeout(() => handleSearch(), 500);
        }
        
        // If location is provided, you might want to geocode it
        if (location && !filters.latitude) {
            console.log('Location from chatbot:', location);
            // You could add geocoding here to convert location name to coordinates
            // or show a message to the user about the location filter
        }
    }, []);

    const availableSkills = [
        'Plumbing', 'Electrical', 'Cleaning', 'Gardening', 'Painting',
        'Carpentry', 'Roofing', 'Masonry', 'HVAC', 'Landscaping',
        'Moving', 'Pet Care', 'Child Care', 'Elder Care', 'Cooking',
        'Laundry', 'Ironing', 'Housekeeping', 'Maintenance', 'Repairs'
    ];

    const handleFilterChange = (key: string, value: string) => {
        setSearchFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const getCurrentLocation = () => {
        setIsLoadingLocation(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserLocation({ lat: latitude, lng: longitude });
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

    const handleSearch = () => {
        const params = new URLSearchParams();
        Object.entries(searchFilters).forEach(([key, value]) => {
            if (value && value !== 'all' && value !== 'any') {
                params.append(key, value.toString());
            }
        });
        if (userLocation) {
            params.append('latitude', userLocation.lat.toString());
            params.append('longitude', userLocation.lng.toString());
        }
        window.location.href = `/laborers/search?${params.toString()}`;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="Find Laborers" />
            
            <div className="space-y-6">
                {/* Chatbot Message */}
                <ChatbotMessage />
                
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-[#002C54]">Find Laborers</h1>
                    <p className="mt-1 text-[#004477]/70">
                        Search for skilled professionals in your area
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="rounded-lg shadow-sm border bg-white border-[#FFCC00]/10">
                    <div className="px-6 py-4 border-b border-[#FFCC00]/10">
                        <h3 className="text-lg font-semibold flex items-center gap-2 text-[#002C54]">
                            <Search className="h-5 w-5 text-[#008ACC]" />
                            Search & Filters
                        </h3>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label htmlFor="skills" className="block text-sm font-medium text-[#002C54] mb-2">Skills</label>
                                <select 
                                    id="skills"
                                    value={searchFilters.skills} 
                                    onChange={(e) => handleFilterChange('skills', e.target.value)}
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                >
                                    <option value="all">All Skills</option>
                                    {availableSkills.map((skill) => (
                                        <option key={skill} value={skill}>
                                            {skill}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="min_rating" className="block text-sm font-medium text-[#002C54] mb-2">Minimum Rating</label>
                                <select 
                                    id="min_rating"
                                    value={searchFilters.min_rating} 
                                    onChange={(e) => handleFilterChange('min_rating', e.target.value)}
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                >
                                    <option value="any">Any Rating</option>
                                    <option value="4">4+ Stars</option>
                                    <option value="4.5">4.5+ Stars</option>
                                    <option value="5">5 Stars</option>
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="min_experience" className="block text-sm font-medium text-[#002C54] mb-2">Min Experience (Years)</label>
                                <select 
                                    id="min_experience"
                                    value={searchFilters.min_experience} 
                                    onChange={(e) => handleFilterChange('min_experience', e.target.value)}
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                >
                                    <option value="any">Any Experience</option>
                                    <option value="1">1+ Years</option>
                                    <option value="3">3+ Years</option>
                                    <option value="5">5+ Years</option>
                                    <option value="10">10+ Years</option>
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="radius" className="block text-sm font-medium text-[#002C54] mb-2">Search Radius (km)</label>
                                <select 
                                    id="radius"
                                    value={searchFilters.radius} 
                                    onChange={(e) => handleFilterChange('radius', e.target.value)}
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                >
                                    <option value="5">5 km</option>
                                    <option value="10">10 km</option>
                                    <option value="25">25 km</option>
                                    <option value="50">50 km</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-4 mt-4">
                            <button 
                                onClick={handleSearch} 
                                className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-[#008ACC] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                            >
                                <Search className="h-4 w-4 mr-2" />
                                Search Laborers
                            </button>
                            <button 
                                onClick={getCurrentLocation} 
                                disabled={isLoadingLocation}
                                className="inline-flex items-center justify-center px-4 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Navigation className="h-4 w-4 mr-2" />
                                {isLoadingLocation ? 'Getting Location...' : 'Use My Location'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results Summary */}
                <div className="flex items-center justify-between">
                    <p className="text-[#004477]/70">
                        Found {laborers.total} laborers
                    </p>
                </div>

                {/* Laborers List */}
                <div className="space-y-4">
                    {laborers.data.map((laborer) => (
                        <div key={laborer.id} className="bg-white rounded-lg shadow-sm border border-[#005C99]/20 p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-col lg:flex-row justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-start gap-4">
                                        {/* Avatar */}
                                        <div className="h-16 w-16 bg-[#005C99]/5 rounded-full flex items-center justify-center flex-shrink-0">
                                            {laborer.avatar ? (
                                                <img
                                                    src={laborer.avatar}
                                                    alt={laborer.name}
                                                    className="h-16 w-16 rounded-full object-cover"
                                                />
                                            ) : (
                                                <User className="h-8 w-8 text-[#004477]/70" />
                                            )}
                                        </div>
                                        
                                        {/* Laborer Info */}
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <h3 className="text-xl font-semibold text-[#002C54]">{laborer.name}</h3>
                                                    <div className="flex items-center gap-4 text-sm text-[#004477]/70 mt-1">
                                                        {laborer.laborerProfile && (
                                                            <div className="flex items-center gap-1">
                                                                <Award className="h-4 w-4" />
                                                                <span>{laborer.laborerProfile?.experience_years || 0} years experience</span>
                                                            </div>
                                                        )}
                                                        {laborer.reviews_received_avg_rating && laborer.reviews_received_avg_rating > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                <Star className="h-4 w-4 text-yellow-500" />
                                                                <span>{Number(laborer.reviews_received_avg_rating).toFixed(1)}</span>
                                                                <span>({laborer.reviews_received_count || 0} reviews)</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                
                                                <div className="text-right">
                                                    {laborer.laborerProfile && (
                                                        <div className="text-lg font-bold text-green-600">
                                                            {formatCurrency(laborer.laborerProfile?.hourly_rate || 0)}/hr
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            {/* Bio */}
                                            {laborer.laborerProfile?.bio && (
                                                <p className="text-[#004477]/70 mb-3 line-clamp-2">
                                                    {laborer.laborerProfile?.bio}
                                                </p>
                                            )}
                                            
                                            {/* Skills */}
                                            {laborer.laborerProfile?.skills && laborer.laborerProfile?.skills.length > 0 && (
                                                <div className="flex flex-wrap gap-2 mb-3">
                                                    {laborer.laborerProfile?.skills.slice(0, 5).map((skill) => (
                                                        <span key={skill} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#005C99]/5 text-[#002C54]">
                                                            {skill}
                                                        </span>
                                                    ))}
                                                    {laborer.laborerProfile?.skills.length > 5 && (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#005C99]/5 text-[#002C54]">
                                                            +{laborer.laborerProfile?.skills.length - 5} more
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                            
                                            {/* Contact Info */}
                                            <div className="flex items-center gap-4 text-sm text-[#004477]/70">
                                                <div className="flex items-center gap-1">
                                                    <Mail className="h-4 w-4" />
                                                    <span>{laborer.email}</span>
                                                </div>
                                                {laborer.phone && (
                                                    <div className="flex items-center gap-1">
                                                        <Phone className="h-4 w-4" />
                                                        <span>{laborer.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col items-end gap-3">
                                    <div className="flex gap-2">
                                        <button className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]">
                                            <MessageSquare className="h-4 w-4 mr-2" />
                                            Message
                                        </button>
                                        <button className="inline-flex items-center px-3 py-2 bg-[#008ACC] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]">
                                            <User className="h-4 w-4 mr-2" />
                                            View Profile
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {laborers.data.length === 0 && (
                        <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20 p-12 text-center">
                            <div className="text-[#004477]/70">
                                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-medium mb-2">No laborers found</h3>
                                <p>Try adjusting your search criteria or check back later.</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {laborers.last_page > 1 && (
                    <div className="flex justify-center">
                        <div className="flex items-center gap-2">
                            {laborers.current_page > 1 && (
                                <button
                                    onClick={() => {
                                        const url = new URL(window.location.href);
                                        url.searchParams.set('page', (laborers.current_page - 1).toString());
                                        window.location.href = url.toString();
                                    }}
                                    className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                                >
                                    Previous
                                </button>
                            )}
                            
                            <span className="px-3 py-2 text-sm text-[#002C54]">
                                Page {laborers.current_page} of {laborers.last_page}
                            </span>
                            
                            {laborers.current_page < laborers.last_page && (
                                <button
                                    onClick={() => {
                                        const url = new URL(window.location.href);
                                        url.searchParams.set('page', (laborers.current_page + 1).toString());
                                        window.location.href = url.toString();
                                    }}
                                    className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                                >
                                    Next
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
            
            {/* Global Chatbot */}
            <Chatbot />
        </VelzonLayout>
    );
}
