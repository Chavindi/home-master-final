import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import {
    Search, Map, Filter, X, Star, User, CheckCircle,
    Clock, DollarSign, Navigation, ChevronDown, ChevronUp, ArrowRight
} from 'lucide-react';

import GuestLayout from '@/layouts/guest-layout';

// Mock data for service providers
const mockProviders = [
    {
        id: 1,
        name: "John Plumbing Services",
        rating: 4.8,
        reviews: 142,
        category: "Plumbing",
        services: ["Leak Repair", "Pipe Installation", "Drain Cleaning"],
        distance: 1.2,
        priceRange: "$50 - $120",
        availability: "Available Today",
        description: "Licensed plumber with 10+ years of experience. Specialized in residential plumbing repairs and installations.",
        verified: true,
        featured: true,
        coordinates: { lat: 6.9271, lng: 79.8612 }
    },
    {
        id: 2,
        name: "Safe Electrical Solutions",
        rating: 4.9,
        reviews: 89,
        category: "Electrical",
        services: ["Wiring", "Lighting Installation", "Circuit Breaker"],
        distance: 2.5,
        priceRange: "$60 - $150",
        availability: "Available Tomorrow",
        description: "Certified electrician providing safe and reliable electrical services for homes and businesses.",
        verified: true,
        featured: true,
        coordinates: { lat: 6.9200, lng: 79.8600 }
    },
    {
        id: 3,
        name: "CleanHome Services",
        rating: 4.7,
        reviews: 210,
        category: "Cleaning",
        services: ["Deep Cleaning", "Move-in/Move-out", "Office Cleaning"],
        distance: 0.8,
        priceRange: "$30 - $80",
        availability: "Available Now",
        description: "Professional cleaning team using eco-friendly products for a spotless home environment.",
        verified: true,
        featured: false,
        coordinates: { lat: 6.9250, lng: 79.8650 }
    },
    {
        id: 4,
        name: "Master Carpentry",
        rating: 4.6,
        reviews: 76,
        category: "Carpentry",
        services: ["Furniture Repair", "Custom Cabinets", "Installation"],
        distance: 3.1,
        priceRange: "$45 - $200",
        availability: "Available in 2 days",
        description: "Skilled carpenter with expertise in custom woodworking and furniture restoration.",
        verified: true,
        featured: false,
        coordinates: { lat: 6.9180, lng: 79.8620 }
    },
    {
        id: 5,
        name: "Cool Air AC Repair",
        rating: 4.5,
        reviews: 98,
        category: "AC Repair",
        services: ["AC Installation", "Maintenance", "Repair"],
        distance: 1.9,
        priceRange: "$70 - $250",
        availability: "Available Today",
        description: "Specialized in all types of air conditioning systems with quick response times.",
        verified: true,
        featured: false,
        coordinates: { lat: 6.9220, lng: 79.8580 }
    },
    {
        id: 6,
        name: "Green Thumb Landscaping",
        rating: 4.4,
        reviews: 54,
        category: "Gardening",
        services: ["Lawn Care", "Landscape Design", "Tree Trimming"],
        distance: 4.2,
        priceRange: "$40 - $180",
        availability: "Available Tomorrow",
        description: "Professional gardening and landscaping services to transform your outdoor space.",
        verified: true,
        featured: false,
        coordinates: { lat: 6.9150, lng: 79.8640 }
    }
];

const serviceCategories = [
    "All Services", "Plumbing", "Electrical", "Cleaning", "Carpentry", 
    "AC Repair", "Gardening", "Painting", "Moving", "Appliance Repair"
];

export default function Services() {
    const { auth } = usePage<SharedData>().props;
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Services');
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState('rating');
    const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Featured providers slider
    const featuredProviders = mockProviders.filter(provider => provider.featured);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);

    // Auto-play slider
    useEffect(() => {
        if (isAutoPlaying && featuredProviders.length > 0) {
            const interval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % featuredProviders.length);
            }, 4000);
            return () => clearInterval(interval);
        }
    }, [isAutoPlaying, featuredProviders.length]);

    // Filter and sort providers
    const filteredProviders = mockProviders
        .filter(provider => {
            const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                provider.description.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = selectedCategory === 'All Services' || provider.category === selectedCategory;
            return matchesSearch && matchesCategory;
        })
        .sort((a, b) => {
            switch (sortBy) {
                case 'rating':
                    return b.rating - a.rating;
                case 'distance':
                    return a.distance - b.distance;
                case 'price':
                    return parseFloat(a.priceRange.split('$')[1]) - parseFloat(b.priceRange.split('$')[1]);
                default:
                    return 0;
            }
        });

    const getCurrentLocation = () => {
        setIsLoadingLocation(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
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

    return (
        <GuestLayout>
            <Head title="Services | HOME MASTER" />

            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#4169E1]/5 via-white to-[#0080FF]/5">
                <div className="absolute inset-0 bg-gradient-to-r from-[#4169E1]/10 to-[#0080FF]/10"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-bold text-[#36454F] mb-6">
                            Find Professional
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#4169E1] to-[#0080FF]">
                                Services
                            </span>
                    </h1>
                        <p className="text-xl md:text-2xl text-[#36454F]/70 max-w-3xl mx-auto mb-10">
                            Connect with verified professionals in your area for all your home service needs. 
                            From plumbing to cleaning, find the right expert for every job.
                        </p>
                        
                        <div className="flex items-center justify-center gap-8 text-sm text-[#36454F]/70">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-[#00BBAA]" />
                                <span>Verified professionals</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Star className="h-5 w-5 text-[#FFCC00]" />
                                <span>Top-rated services</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-[#008ACC]" />
                                <span>Quick response</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-16">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                    <div className="flex flex-col lg:flex-row gap-4 items-center">
                        {/* Search Bar */}
                        <div className="flex-1 w-full">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#004477]" />
                                <input
                                    type="text"
                                    placeholder="Search for services or professionals..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 border border-[#005C99]/20 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 focus:border-[#008ACC] text-lg"
                                />
                            </div>
                        </div>

                        {/* Location Button */}
                        <button
                            onClick={getCurrentLocation}
                            disabled={isLoadingLocation}
                            className="flex items-center px-6 py-4 border-2 border-[#005C99]/20 rounded-xl hover:border-[#008ACC] hover:text-[#008ACC] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 font-semibold"
                        >
                            <Navigation className="mr-3 text-[#008ACC]" />
                            {isLoadingLocation ? 'Getting Location...' : 'Use My Location'}
                        </button>

                        {/* Filter Button */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center px-6 py-4 border-2 border-[#005C99]/20 rounded-xl hover:border-[#33CC88] hover:text-[#33CC88] focus:outline-none focus:ring-4 focus:ring-[#33CC88]/50 transition-all duration-300 font-semibold"
                        >
                            <Filter className="mr-2" />
                            Filters
                        </button>

                        {/* View Toggle */}
                        <div className="flex border-2 border-[#005C99]/20 rounded-xl overflow-hidden">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-6 py-4 transition-all duration-300 font-semibold ${
                                    viewMode === 'list'
                                        ? "bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white shadow-lg"
                                        : "bg-white text-[#002C54] hover:bg-[#005C99]/5"
                                }`}
                            >
                                List
                            </button>
                            <button
                                onClick={() => setViewMode('map')}
                                className={`px-6 py-4 transition-all duration-300 font-semibold ${
                                    viewMode === 'map'
                                        ? "bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white shadow-lg"
                                        : "bg-white text-[#002C54] hover:bg-[#005C99]/5"
                                }`}
                            >
                                Map
                            </button>
                        </div>
                    </div>

                    {/* Filter Panel */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-8 pt-8 border-t border-[#005C99]/20"
                            >
                                <h3 className="text-2xl font-bold text-[#002C54] mb-6">Filter Options</h3>
                                
                                {/* Categories */}
                                <div className="mb-8">
                                    <h4 className="font-bold text-lg text-[#002C54] mb-4">Service Categories</h4>
                                    <div className="flex flex-wrap gap-3">
                                        {serviceCategories.map((category) => (
                                            <button
                                                key={category}
                                                onClick={() => setSelectedCategory(category)}
                                                className={`px-6 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-300 ${
                                                    selectedCategory === category
                                                        ? "bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white border-[#008ACC] shadow-lg"
                                                        : "bg-white text-[#002C54] border-[#005C99]/20 hover:border-[#008ACC] hover:text-[#008ACC]"
                                                }`}
                                            >
                                                {category}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Sort Options */}
                                <div className="mb-8">
                                    <h4 className="font-bold text-lg text-[#002C54] mb-4">Sort By</h4>
                                    <div className="flex flex-wrap gap-3">
                                        {[
                                            { value: 'rating', label: 'Highest Rated' },
                                            { value: 'distance', label: 'Nearest' },
                                            { value: 'price', label: 'Price' }
                                        ].map((option) => (
                                            <button
                                                key={option.value}
                                                onClick={() => setSortBy(option.value)}
                                                className={`px-6 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-300 ${
                                                    sortBy === option.value
                                                        ? "bg-gradient-to-r from-[#33CC88] to-[#66CC66] text-white border-[#33CC88] shadow-lg"
                                                        : "bg-white text-[#002C54] border-[#005C99]/20 hover:border-[#33CC88] hover:text-[#33CC88]"
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Active Filters */}
                                <div>
                                    <h3 className="text-xl font-bold text-[#002C54] mb-4">Active Filters</h3>
                                    <div className="flex flex-wrap gap-3">
                                        {selectedCategory !== 'All Services' && (
                                            <span className="bg-[#008ACC]/10 text-[#008ACC] px-4 py-2 rounded-xl text-sm font-semibold flex items-center">
                                                Category: {selectedCategory}
                                                <button
                                                    onClick={() => setSelectedCategory('All Services')}
                                                    className="ml-2 hover:text-[#008ACC] transition-colors"
                                                >
                                                    <X />
                                                </button>
                                            </span>
                                        )}
                                        {searchTerm && (
                                            <span className="bg-[#33CC88]/10 text-[#33CC88] px-4 py-2 rounded-xl text-sm font-semibold flex items-center">
                                                Search: "{searchTerm}"
                                                <button
                                                    onClick={() => setSearchTerm('')}
                                                    className="ml-2 hover:text-[#33CC88] transition-colors"
                                                >
                                                    <X />
                                                </button>
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Featured Providers Slider */}
            {featuredProviders.length > 0 && (
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-[#36454F] mb-4">Featured Service Providers</h2>
                        <p className="text-[#36454F]/70">Top-rated professionals in your area</p>
                    </div>
                    
                    <div className="relative overflow-hidden rounded-2xl">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentSlide}
                                initial={{ opacity: 0, x: 300 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -300 }}
                                transition={{ duration: 0.8, ease: "easeInOut" }}
                                className="bg-gradient-to-r from-[#008ACC] to-[#005C99] p-8 text-white"
                            >
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <Star className="h-6 w-6 text-[#FFCC00] fill-current" />
                                            <span className="text-lg font-semibold">Featured Provider</span>
                                        </div>
                                        <h3 className="text-3xl font-bold mb-4">{featuredProviders[currentSlide].name}</h3>
                                        <p className="text-white/90 mb-6 text-lg">{featuredProviders[currentSlide].description}</p>
                                        
                                        <div className="flex items-center gap-6 mb-6">
                                            <div className="flex items-center gap-2">
                                                <Star className="h-5 w-5 text-[#FFCC00] fill-current" />
                                                <span className="font-semibold">{featuredProviders[currentSlide].rating}</span>
                                                <span className="text-white/80">({featuredProviders[currentSlide].reviews} reviews)</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <DollarSign className="h-5 w-5" />
                                                <span>{featuredProviders[currentSlide].priceRange}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex flex-wrap gap-2 mb-6">
                                            {featuredProviders[currentSlide].services.map((service, index) => (
                                                <span key={index} className="px-3 py-1 bg-white/20 rounded-full text-sm">
                                                    {service}
                                                </span>
                                            ))}
                                        </div>
                                        
                                        <button className="px-8 py-4 bg-white text-[#008ACC] rounded-xl hover:bg-[#005C99]/5 focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center text-lg font-semibold">
                                            View Profile
                                            <ArrowRight className="ml-2 h-5 w-5" />
                                        </button>
                                    </div>
                                    
                                    <div className="text-center">
                                        <img 
                                            src={`/images/provider-${featuredProviders[currentSlide].id}.jpg`}
                                            alt={featuredProviders[currentSlide].name}
                                            className="w-64 h-64 rounded-2xl object-cover mx-auto border-4 border-white/30"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                        
                        {/* Slider Controls */}
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                            <button
                                onClick={() => setCurrentSlide((prev) => (prev - 1 + featuredProviders.length) % featuredProviders.length)}
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                            >
                                <ChevronDown className="h-5 w-5 rotate-90" />
                            </button>
                            
                            <div className="flex gap-2">
                                {featuredProviders.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentSlide(index)}
                                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                                            index === currentSlide 
                                                ? 'bg-white scale-125' 
                                                : 'bg-white/50 hover:bg-white/70'
                                        }`}
                                    />
                                ))}
                            </div>
                            
                            <button
                                onClick={() => setCurrentSlide((prev) => (prev + 1) % featuredProviders.length)}
                                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all duration-300 text-white"
                            >
                                <ChevronDown className="h-5 w-5 -rotate-90" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Results Section */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                {viewMode === 'list' ? (
                    <div>
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-[#002C54] mb-4">
                                {filteredProviders.length} Professional{filteredProviders.length !== 1 ? 's' : ''} Found
                            </h2>
                            <p className="text-xl text-[#004477]/70">
                                Showing results for {selectedCategory === 'All Services' ? 'all services' : selectedCategory}
                            </p>
                        </div>

                        {filteredProviders.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-12 max-w-md mx-auto">
                                    <div className="w-16 h-16 bg-gradient-to-br from-[#004477] to-[#002C54] rounded-2xl flex items-center justify-center mx-auto mb-6">
                                        <Search className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-[#002C54] mb-4">No professionals found</h3>
                                    <p className="text-[#004477]/70 mb-8">Try adjusting your search criteria or filters</p>
                                    <button
                                        onClick={() => {
                                            setSearchTerm('');
                                            setSelectedCategory('All Services');
                                        }}
                                        className="px-8 py-4 bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white rounded-xl hover:from-[#005C99] hover:to-[#002C54] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredProviders.map((provider) => (
                                    <div key={provider.id} className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300">
                                        <div className="p-8">
                                            <div className="flex justify-between items-start mb-6">
                                                <h3 className="text-xl font-bold text-[#002C54]">
                                                    {provider.name}
                                                </h3>
                                                <div className="flex items-center gap-2">
                                                    {provider.verified && (
                                                        <span className="bg-[#33CC88]/10 text-[#33CC88] text-xs px-3 py-1 rounded-full font-semibold">
                                                            Verified
                                                        </span>
                                                    )}
                                                    {provider.featured && (
                                                        <span className="bg-[#008ACC]/10 text-[#008ACC] text-xs px-3 py-1 rounded-full font-semibold">
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center mb-4">
                                                <Star className="text-[#FFCC00] fill-current mr-2" />
                                                <span className="font-bold text-[#002C54]">{provider.rating}</span>
                                                <span className="text-[#004477]/70 ml-2">({provider.reviews} reviews)</span>
                                            </div>

                                            <p className="text-[#004477]/70 mb-6 leading-relaxed">{provider.description}</p>

                                            <div className="space-y-3 mb-6">
                                                <div className="flex items-center text-sm">
                                                    <Clock className="text-[#008ACC] mr-3" />
                                                    <span className="text-[#002C54]">{provider.availability}</span>
                                                </div>
                                                <div className="flex items-center text-sm">
                                                    <DollarSign className="text-[#33CC88] mr-3" />
                                                    <span className="text-[#002C54]">{provider.priceRange}</span>
                                                </div>
                                                <div className="flex items-center text-sm">
                                                    <Navigation className="text-[#00BBAA] mr-3" />
                                                    <span className="text-[#002C54]">{provider.distance} km away</span>
                                                </div>
                                            </div>

                                            <button
                                                className="w-full px-6 py-4 bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white rounded-xl hover:from-[#005C99] hover:to-[#002C54] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg"
                                            >
                                                View Profile
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-12">
                            <div className="text-center">
                            <div className="w-24 h-24 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mx-auto mb-8">
                                <Map className="h-12 w-12 text-white" />
                            </div>
                            <h3 className="text-3xl font-bold text-[#002C54] mb-4">Interactive Map</h3>
                            <p className="text-xl text-[#004477]/70 mb-8">Map view coming soon! For now, use the list view to browse professionals.</p>
                            <button
                                onClick={() => setViewMode('list')}
                                className="px-8 py-4 bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white rounded-xl hover:from-[#005C99] hover:to-[#002C54] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg"
                            >
                                Switch to List View
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Map Legend (for future use) */}
            {viewMode === 'map' && (
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
                        <h3 className="text-2xl font-bold text-[#002C54] mb-6">Map Legend</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-gradient-to-r from-[#FFCC00] to-[#FFB300] rounded-full mr-4"></div>
                                <span className="text-[#002C54] font-semibold">Featured Providers</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-gradient-to-r from-[#008ACC] to-[#005C99] rounded-full mr-4"></div>
                                <span className="text-[#002C54] font-semibold">Regular Providers</span>
                        </div>
                            <div className="flex items-center">
                                <div className="w-6 h-6 bg-gradient-to-r from-[#33CC88] to-[#66CC66] rounded-full mr-4"></div>
                                <span className="text-[#002C54] font-semibold">Verified Providers</span>
                        </div>
                        </div>
                    </div>
                </div>
            )}
        </GuestLayout>
    );
}
