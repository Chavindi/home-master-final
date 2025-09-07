import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Search,
    MapPin,
    DollarSign,
    Calendar,
    Clock,
    Eye,
    Plus,
    X,
    Navigation,
    AlertTriangle
} from 'lucide-react';
import Select from 'react-select';
import VelzonLayout from '@/layouts/velzon-layout';

// Available skills for selection
const AVAILABLE_SKILLS = [
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'electrical', label: 'Electrical Work' },
    { value: 'carpentry', label: 'Carpentry' },
    { value: 'painting', label: 'Painting' },
    { value: 'cleaning', label: 'Cleaning' },
    { value: 'gardening', label: 'Gardening' },
    { value: 'moving', label: 'Moving & Packing' },
    { value: 'handyman', label: 'General Handyman' },
    { value: 'appliance_repair', label: 'Appliance Repair' },
    { value: 'hvac', label: 'HVAC' },
    { value: 'roofing', label: 'Roofing' },
    { value: 'flooring', label: 'Flooring' },
    { value: 'tiling', label: 'Tiling' },
    { value: 'drywall', label: 'Drywall' },
    { value: 'landscaping', label: 'Landscaping' }
];

const URGENCY_OPTIONS = [
    { value: 'all', label: 'All Urgency' },
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' },
    { value: 'urgent', label: 'Urgent' }
];

const RADIUS_OPTIONS = [
    { value: '5', label: '5 km' },
    { value: '10', label: '10 km' },
    { value: '25', label: '25 km' },
    { value: '50', label: '50 km' },
    { value: '100', label: '100 km' }
];

interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    budget_min: number;
    budget_max: number;
    budget_type: string;
    urgency: string;
    preferred_date: string;
    preferred_time: string;
    required_skills: string[];
    bids_count: number;
    created_at: string;
}

interface JobsResponse {
    data: Job[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface SearchFilters {
    search: string;
    skills: string;
    selectedSkills: { value: string; label: string }[];
    budget_min: string;
    budget_max: string;
    urgency: string;
    radius: string;
    job_type?: string;
}

interface JobsPageProps {
    jobs: JobsResponse;
    filters: any;
}

export default function JobsPage({ jobs, filters }: JobsPageProps) {
    const [searchFilters, setSearchFilters] = useState<SearchFilters>({
        search: '',
        skills: '',
        selectedSkills: [],
        budget_min: '',
        budget_max: '',
        urgency: 'all',
        radius: '10',
        job_type: undefined,
    });

    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);

    // Velzon-themed React-Select styles
    const velzonSelectStyles = {
        control: (provided: any, state: any) => ({
            ...provided,
            minHeight: '38px',
            border: '1px solid #004477',
            borderRadius: '0.375rem',
            boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(64, 81, 137, 0.25)' : 'none',
            '&:hover': {
                border: '1px solid #004477'
            }
        }),
        valueContainer: (provided: any) => ({
            ...provided,
            padding: '2px 8px'
        }),
        input: (provided: any) => ({
            ...provided,
            margin: '0px'
        }),
        indicatorSeparator: () => ({
            display: 'none'
        }),
        indicatorsContainer: (provided: any) => ({
            ...provided,
            height: '36px'
        }),
        multiValue: (provided: any) => ({
            ...provided,
            backgroundColor: '#405189',
            borderRadius: '0.25rem'
        }),
        multiValueLabel: (provided: any) => ({
            ...provided,
            color: '#fff',
            fontSize: '0.875rem'
        }),
        multiValueRemove: (provided: any) => ({
            ...provided,
            color: '#fff',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#fff'
            }
        }),
        option: (provided: any, state: any) => ({
            ...provided,
            backgroundColor: state.isSelected
                ? '#405189'
                : state.isFocused
                    ? '#f8f9fa'
                    : '#fff',
            color: state.isSelected ? '#fff' : '#495057',
            '&:hover': {
                backgroundColor: state.isSelected ? '#405189' : '#f8f9fa'
            }
        }),
        placeholder: (provided: any) => ({
            ...provided,
            color: '#6c757d'
        })
    };

    // Initialize filters from URL parameters
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const skillsParam = urlParams.get('skills');
        const urgencyParam = urlParams.get('urgency');
        const radiusParam = urlParams.get('radius');
        const budgetMinParam = urlParams.get('budget_min');
        const budgetMaxParam = urlParams.get('budget_max');
        const searchParam = urlParams.get('search');

        if (skillsParam) {
            const skillsArray = skillsParam.split(',').map(skill => {
                const found = AVAILABLE_SKILLS.find(s => s.value === skill.trim());
                return found || { value: skill.trim(), label: skill.trim() };
            });
            setSearchFilters(prev => ({
                ...prev,
                skills: skillsParam,
                selectedSkills: skillsArray
            }));
        }

        if (urgencyParam) {
            setSearchFilters(prev => ({ ...prev, urgency: urgencyParam }));
        }

        if (radiusParam) {
            setSearchFilters(prev => ({ ...prev, radius: radiusParam }));
        }

        if (budgetMinParam) {
            setSearchFilters(prev => ({ ...prev, budget_min: budgetMinParam }));
        }

        if (budgetMaxParam) {
            setSearchFilters(prev => ({ ...prev, budget_max: budgetMaxParam }));
        }

        if (searchParam) {
            setSearchFilters(prev => ({ ...prev, search: searchParam }));
        }
    }, []);

    const handleSkillsChange = (selectedOptions: any) => {
        const skillsArray = selectedOptions || [];
        const skillsString = skillsArray.map((option: any) => option.value).join(',');

        setSearchFilters(prev => ({
            ...prev,
            selectedSkills: skillsArray,
            skills: skillsString
        }));
    };

    const handleUrgencyChange = (selectedOption: any) => {
        setSearchFilters(prev => ({
            ...prev,
            urgency: selectedOption ? selectedOption.value : 'all'
        }));
    };

    const handleRadiusChange = (selectedOption: any) => {
        setSearchFilters(prev => ({
            ...prev,
            radius: selectedOption ? selectedOption.value : '10'
        }));
    };

    const handleSearch = () => {
        const params = new URLSearchParams();

        if (searchFilters.search) params.append('search', searchFilters.search);
        if (searchFilters.skills) params.append('skills', searchFilters.skills);
        if (searchFilters.urgency && searchFilters.urgency !== 'all') params.append('urgency', searchFilters.urgency);
        if (searchFilters.radius && searchFilters.radius !== '10') params.append('radius', searchFilters.radius);
        if (searchFilters.budget_min) params.append('budget_min', searchFilters.budget_min);
        if (searchFilters.budget_max) params.append('budget_max', searchFilters.budget_max);
        if (userLocation) {
            params.append('lat', userLocation.lat.toString());
            params.append('lng', userLocation.lng.toString());
        }

        router.get('/jobs', Object.fromEntries(params), {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setSearchFilters({
            search: '',
            skills: '',
            selectedSkills: [],
            budget_min: '',
            budget_max: '',
            urgency: 'all',
            radius: '10',
            job_type: undefined,
        });
        setUserLocation(null);
        router.get('/jobs', {}, { preserveState: true, replace: true });
    };

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by this browser.');
            return;
        }

        setIsLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setIsLoadingLocation(false);
            },
            (error) => {
                console.error('Error getting location:', error);
                setIsLoadingLocation(false);
                alert('Unable to retrieve your location. Please try again.');
            }
        );
    };

    const formatBudget = (min: number, max: number, type: string) => {
        if (type === 'hourly') {
            return `$${min}-${max}/hour`;
        } else if (type === 'fixed') {
            return `$${min}-${max}`;
        } else {
            return `$${min}-${max}`;
        }
    };

    const urgencyColors = {
        low: 'bg-[#E6F7E6] text-[#33CC88]',
        medium: 'bg-[#FFF9E6] text-[#FFB300]',
        high: 'bg-[#FFE6E6] text-[#FF8000]',
        urgent: 'bg-[#FFE6E6] text-[#E67300]'
    };

    const urgencyLabels = {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
        urgent: 'Urgent'
    };

    const isLaborer = window.location.pathname.includes('/jobs') &&
        (window as any).userData?.role?.name === 'laborer';

    const hasServiceAreas = (window as any).userData?.service_areas?.length > 0;

    return (
        <VelzonLayout>
            <Head title="Browse Jobs" />

            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#002C54]">Jobs</h4>
                <div className="flex items-center">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="flex items-center space-x-2">
                            <li>
                                <Link href="/dashboard" className="text-[#008ACC] hover:text-[#005C99] no-underline text-sm">Home Master</Link>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <span className="text-[#004477]/70 text-sm">Search Results</span>
                                </li>
                            </ol>
                    </nav>
                </div>
            </div>

            {/* Search Header */}
            <div className="mb-6">
                <div className="text-center mb-6">
                    <h4 className="font-semibold text-[#002C54] mb-2 text-xl">Search Results</h4>
                    <p className="text-[#004477]/70 mb-6">Showing results for "Available Jobs" - {jobs.total} jobs found</p>

                    <div className="flex justify-center">
                        <div className="w-full max-w-2xl">
                            <div className="relative">
                                    <input
                                        type="text"
                                    className="w-full pl-12 pr-24 py-3 border-0 bg-[#005C99]/5 rounded-full text-sm focus:outline-none focus:bg-[#FFCC00]/10 focus:ring-2 focus:ring-[#FFCC00] transition-all duration-300 text-[#002C54] placeholder-[#004477]/50"
                                        placeholder="Search jobs, skills, location..."
                                        value={searchFilters.search}
                                        onChange={(e) => setSearchFilters(prev => ({ ...prev, search: e.target.value }))}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                    />
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#004477]/50" />
                                    <button
                                        type="button"
                                    className="absolute right-1 top-1/2 transform -translate-y-1/2 inline-flex items-center px-5 py-2 bg-[#008ACC] text-white text-sm font-medium rounded-full border border-[#008ACC] cursor-pointer transition-all duration-300 no-underline hover:bg-[#005C99] hover:border-[#005C99]"
                                        onClick={handleSearch}
                                    >
                                        Search
                                    </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="mb-6">
                <div className="flex justify-center">
                    <div className="flex bg-[#005C99]/5 rounded-lg p-1" role="tablist">
                        <button className="px-4 py-2 text-sm font-medium rounded-md bg-[#008ACC] text-white transition-all duration-300" type="button" role="tab">
                                All Results ({jobs.total})
                            </button>
                        <button className="px-4 py-2 text-sm font-medium rounded-md text-[#008ACC] hover:bg-[#005C99]/10 transition-all duration-300" type="button" role="tab">
                                Urgent Jobs
                            </button>
                        <button className="px-4 py-2 text-sm font-medium rounded-md text-[#008ACC] hover:bg-[#005C99]/10 transition-all duration-300" type="button" role="tab">
                                High Budget
                            </button>
                        <button className="px-4 py-2 text-sm font-medium rounded-md text-[#008ACC] hover:bg-[#005C99]/10 transition-all duration-300" type="button" role="tab">
                                Nearby
                            </button>
                        <button className="px-4 py-2 text-sm font-medium rounded-md text-[#008ACC] hover:bg-[#005C99]/10 transition-all duration-300" type="button" role="tab">
                                Recent
                            </button>
                    </div>
                </div>
            </div>

            {/* Advanced Filters */}
            <div className="mb-6">
                <div className="flex justify-center mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                            <Select
                                isMulti
                                options={AVAILABLE_SKILLS}
                                value={searchFilters.selectedSkills}
                                onChange={handleSkillsChange}
                                placeholder="Skills"
                                styles={velzonSelectStyles}
                                isClearable
                                isSearchable
                                closeMenuOnSelect={false}
                            className="min-w-48"
                            />

                            <Select
                                options={URGENCY_OPTIONS}
                                value={URGENCY_OPTIONS.find(option => option.value === searchFilters.urgency)}
                                onChange={handleUrgencyChange}
                                placeholder="Urgency"
                                styles={velzonSelectStyles}
                                isClearable
                                isSearchable={false}
                            className="min-w-32"
                            />

                        <div className="flex">
                            <span className="inline-flex items-center px-3 py-2 bg-[#005C99]/5 border border-r-0 border-[#005C99]/20 rounded-l-lg text-sm text-[#004477]/70">$</span>
                                <input
                                    type="number"
                                className="w-24 px-3 py-2 border border-[#005C99]/20 rounded-r-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent text-[#002C54] placeholder-[#004477]/50"
                                    placeholder="Min"
                                    value={searchFilters.budget_min}
                                    onChange={(e) => setSearchFilters(prev => ({ ...prev, budget_min: e.target.value }))}
                                />
                            </div>

                        <div className="flex">
                            <span className="inline-flex items-center px-3 py-2 bg-[#005C99]/5 border border-r-0 border-[#005C99]/20 rounded-l-lg text-sm text-[#004477]/70">$</span>
                                <input
                                    type="number"
                                className="w-24 px-3 py-2 border border-[#005C99]/20 rounded-r-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent text-[#002C54] placeholder-[#004477]/50"
                                    placeholder="Max"
                                    value={searchFilters.budget_max}
                                    onChange={(e) => setSearchFilters(prev => ({ ...prev, budget_max: e.target.value }))}
                                />
                            </div>

                            <Select
                                options={RADIUS_OPTIONS}
                                value={RADIUS_OPTIONS.find(option => option.value === searchFilters.radius)}
                                onChange={handleRadiusChange}
                                placeholder="Radius"
                                styles={velzonSelectStyles}
                                isSearchable={false}
                            className="min-w-24"
                            />

                            <button
                                type="button"
                            className="inline-flex items-center px-3 py-2 bg-[#005C99]/5 text-[#008ACC] text-sm font-medium rounded-lg border border-[#005C99]/20 cursor-pointer transition-all duration-300 hover:bg-[#005C99]/10"
                                onClick={getCurrentLocation}
                                disabled={isLoadingLocation}
                                title="Use current location"
                            >
                                <Navigation className="h-4 w-4" />
                            </button>

                            <button
                                type="button"
                            className="inline-flex items-center px-3 py-2 text-[#004477]/70 text-sm font-medium rounded-lg border border-[#005C99]/20 cursor-pointer transition-all duration-300 hover:bg-[#005C99]/5"
                                onClick={clearFilters}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Location Status */}
                    {userLocation && (
                        <div className="text-center mb-3">
                        <div className="inline-flex items-center px-4 py-3 bg-[#33CC88]/10 border border-[#33CC88]/20 rounded-lg" role="alert">
                            <MapPin className="h-4 w-4 mr-2 text-[#33CC88]" />
                            <div className="text-sm">
                                <strong className="text-[#002C54]">Location set!</strong> 
                                <span className="text-[#004477]/70 ml-1">Searching within {searchFilters.radius}km of your location.</span>
                                </div>
                            </div>
                        </div>
                    )}
            </div>

            {/* Service Area Notice for Laborers */}
            {isLaborer && !hasServiceAreas && (
                <div className="mb-6">
                    <div className="flex items-start p-4 bg-[#E6CC00]/10 border border-[#E6CC00]/20 rounded-lg">
                        <div className="flex-shrink-0">
                            <AlertTriangle className="h-5 w-5 text-[#E6CC00]" />
                        </div>
                        <div className="flex-grow ml-3">
                            <h5 className="text-sm font-semibold text-[#002C54] mb-1">No Service Areas Defined</h5>
                            <p className="text-sm text-[#004477]/70 mb-0">
                                You haven't defined any service areas yet. This means you won't see any jobs in your job feed.
                                <a href="/service-areas" className="text-[#008ACC] hover:text-[#005C99] underline ml-1">
                                    Set up your service areas
                                </a> to start receiving job notifications.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Search Results */}
            <div>
                    {jobs.data.length === 0 ? (
                    <div className="border border-[#E6CC00]/10 rounded-2xl bg-white shadow-sm">
                        <div className="p-8 text-center">
                            <div className="w-16 h-16 mx-auto mb-4">
                                <div className="w-full h-full flex items-center justify-center bg-[#005C99]/5 text-[#008ACC] rounded-full text-2xl">
                                        <Search className="h-6 w-6" />
                                    </div>
                                </div>
                            <h5 className="font-semibold text-[#002C54] mb-2">No Jobs Found</h5>
                            <p className="text-[#004477]/70 mb-4">Try adjusting your search criteria or filters to find more jobs.</p>
                            <Link href="/jobs/jobs/create" className="inline-flex items-center px-4 py-2 bg-[#008ACC] text-white text-sm font-medium rounded-xl border border-[#008ACC] cursor-pointer transition-all duration-300 no-underline hover:bg-[#005C99] hover:border-[#005C99]">
                                <Plus className="h-4 w-4 mr-1" />
                                    Post a New Job
                                </Link>
                            </div>
                        </div>
                    ) : (
                    <div className="space-y-3">
                            {jobs.data.map((job) => (
                            <div key={job.id} className="border border-[#E6CC00]/10 rounded-2xl bg-white shadow-sm transition-all duration-300 hover:shadow-lg">
                                <div className="p-4">
                                    <div className="flex items-start">
                                        <div className="flex-shrink-0 mr-3">
                                            <div className="w-10 h-10">
                                                <div className="w-full h-full flex items-center justify-center bg-[#005C99]/5 text-[#008ACC] rounded-lg">
                                                    <i className="ri-briefcase-line text-lg"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                        <div className="flex-grow">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex-grow">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h6 className="mb-0 font-semibold text-[#002C54]">
                                                            <Link href={`/jobs/${job.id}`} className="text-[#002C54] no-underline hover:text-[#005C99]">
                                                                        {job.title}
                                                                    </Link>
                                                                </h6>
                                                        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                                            job.urgency === 'urgent' ? 'bg-[#FF8000]/10 text-[#FF8000] border border-[#FF8000]/20' :
                                                            job.urgency === 'high' ? 'bg-[#FFB300]/10 text-[#FFB300] border border-[#FFB300]/20' :
                                                            job.urgency === 'medium' ? 'bg-[#E6CC00]/10 text-[#E6CC00] border border-[#E6CC00]/20' :
                                                            'bg-[#004477]/10 text-[#004477] border border-[#004477]/20'
                                                        }`}>
                                                                    {urgencyLabels[job.urgency as keyof typeof urgencyLabels]}
                                                                </span>
                                                            </div>
                                                    <p className="text-[#004477]/70 mb-2 text-sm">
                                                                {job.description.length > 100
                                                                    ? `${job.description.substring(0, 100)}...`
                                                                    : job.description
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>

                                            <div className="grid grid-cols-2 gap-2 mb-3">
                                                <div className="flex items-center text-[#004477]/70 text-sm">
                                                    <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                                                    <span className="truncate">{job.location}</span>
                                                            </div>
                                                <div className="flex items-center text-[#33CC88] text-sm">
                                                    <DollarSign className="h-3 w-3 mr-1 flex-shrink-0" />
                                                    <span className="font-medium">
                                                                    {formatBudget(job.budget_min, job.budget_max, job.budget_type)}
                                                                </span>
                                                            </div>
                                                <div className="flex items-center text-[#004477]/70 text-sm">
                                                    <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                <span>{job.preferred_date}</span>
                                                            </div>
                                                <div className="flex items-center text-[#004477]/70 text-sm">
                                                    <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
                                                                <span>{job.preferred_time}</span>
                                                        </div>
                                                    </div>

                                            <div className="flex items-center justify-between">
                                                <div className="flex flex-wrap gap-1">
                                                            {job.required_skills.slice(0, 3).map((skill) => (
                                                        <span key={skill} className="inline-flex items-center px-2 py-1 bg-[#005C99]/5 text-[#004477] border border-[#005C99]/20 text-xs font-medium rounded-full">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                            {job.required_skills.length > 3 && (
                                                        <span className="inline-flex items-center px-2 py-1 bg-[#005C99]/5 text-[#004477]/70 border border-[#005C99]/20 text-xs font-medium rounded-full">
                                                                    +{job.required_skills.length - 3}
                                                                </span>
                                                            )}
                                                        </div>
                                                <div className="flex items-center gap-3">
                                                            <div className="text-center">
                                                        <div className="font-semibold text-[#008ACC] text-sm">{job.bids_count}</div>
                                                        <small className="text-[#004477]/70 text-xs">bids</small>
                                                            </div>
                                                            <Link href={`/jobs/${job.id}`}>
                                                        <button className="inline-flex items-center px-3 py-1.5 bg-[#008ACC] text-white text-sm font-medium rounded-xl border border-[#008ACC] cursor-pointer transition-all duration-300 hover:bg-[#005C99] hover:border-[#005C99]">
                                                            <Eye className="h-3 w-3 mr-1" />
                                                                    View
                                                                </button>
                                                            </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
            </div>

            {/* Pagination */}
            {jobs.last_page > 1 && (
                <div className="mt-6">
                    <div className="flex justify-between items-center">
                        <div className="text-[#004477]/70 text-sm">
                                Showing {jobs.from} to {jobs.to} of {jobs.total} results
                            </div>
                            <nav aria-label="Jobs pagination">
                            <ul className="flex items-center space-x-1">
                                    {jobs.current_page > 1 && (
                                    <li>
                                            <button
                                            className="inline-flex items-center px-3 py-2 text-sm font-medium text-[#004477]/70 bg-[#E6CC00]/10 border border-[#005C99]/20 rounded-lg cursor-pointer transition-all duration-300 hover:bg-[#008ACC]/10 hover:text-[#008ACC]"
                                                onClick={() => {
                                                    const params = new URLSearchParams(window.location.search);
                                                    params.set('page', (jobs.current_page - 1).toString());
                                                    router.get('/jobs', Object.fromEntries(params), { preserveState: true });
                                                }}
                                            >
                                                <i className="mdi mdi-chevron-left"></i>
                                            </button>
                                        </li>
                                    )}

                                    {Array.from({ length: Math.min(5, jobs.last_page) }, (_, i) => {
                                        const startPage = Math.max(1, jobs.current_page - 2);
                                        const page = startPage + i;
                                        if (page > jobs.last_page) return null;

                                        return (
                                        <li key={page}>
                                                <button
                                                className={`inline-flex items-center px-3 py-2 text-sm font-medium border rounded-lg cursor-pointer transition-all duration-300 ${
                                                    page === jobs.current_page
                                                        ? 'bg-[#008ACC] text-white border-[#008ACC]'
                                                        : 'text-[#004477]/70 bg-[#E6CC00]/10 border-[#005C99]/20 hover:bg-[#008ACC]/10 hover:text-[#008ACC]'
                                                }`}
                                                    onClick={() => {
                                                        const params = new URLSearchParams(window.location.search);
                                                        params.set('page', page.toString());
                                                        router.get('/jobs', Object.fromEntries(params), { preserveState: true });
                                                    }}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        );
                                    })}

                                    {jobs.current_page < jobs.last_page && (
                                    <li>
                                            <button
                                            className="inline-flex items-center px-3 py-2 text-sm font-medium text-[#004477]/70 bg-[#E6CC00]/10 border border-[#005C99]/20 rounded-lg cursor-pointer transition-all duration-300 hover:bg-[#008ACC]/10 hover:text-[#008ACC]"
                                                onClick={() => {
                                                    const params = new URLSearchParams(window.location.search);
                                                    params.set('page', (jobs.current_page + 1).toString());
                                                    router.get('/jobs', Object.fromEntries(params), { preserveState: true });
                                                }}
                                            >
                                                <i className="mdi mdi-chevron-right"></i>
                                            </button>
                                        </li>
                                    )}
                                </ul>
                            </nav>
                    </div>
                </div>
            )}
        </VelzonLayout>
    );
}
