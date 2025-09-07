import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { X, Upload, Calendar, DollarSign, HelpCircle, CheckCircle, AlertCircle, Home, Wrench, Clock, MapPin, Camera, Star, Sparkles, Crown, Gem, Award } from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import LocationInput from '@/components/LocationInput';
import AlertMessage from '@/components/AlertMessage';
import { route } from 'ziggy-js';

interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    latitude: number | null;
    longitude: number | null;
    urgency: string;
    budget_min: number | null;
    budget_max: number | null;
    budget_type: string;
    preferred_date: string | null;
    preferred_time: string | null;
    required_skills: string[];
    photos: string[];
    status: string;
}

interface PageProps {
    job: Job;
    flash?: { success?: string; warning?: string; error?: string };
}

export default function EditJob({ job }: PageProps) {
    const [selectedSkills, setSelectedSkills] = useState<string[]>(job.required_skills || []);
    const [newSkill, setNewSkill] = useState('');
    const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
    const [existingPhotos, setExistingPhotos] = useState<string[]>(job.photos || []);
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [showWarningMessage, setShowWarningMessage] = useState(false);
    const [warningMessage, setWarningMessage] = useState('');

    // Get flash messages from the backend
    const { props } = usePage<{ flash?: { success?: string; warning?: string; error?: string } }>();

    // Debug logging to see what data we're working with
    console.log('Job data received:', job);
    console.log('Job title:', job.title);
    console.log('Job description:', job.description);
    console.log('Job urgency:', job.urgency);
    console.log('Job budget_type:', job.budget_type);

    const { data, setData, post, processing, errors } = useForm({
        title: job.title || '',
        description: job.description || '',
        location: job.location || '',
        latitude: job.latitude || null,
        longitude: job.longitude || null,
        urgency: job.urgency || '',
        budget_min: job.budget_min?.toString() || '',
        budget_max: job.budget_max?.toString() || '',
        budget_type: job.budget_type || '',
        preferred_date: job.preferred_date || '',
        preferred_time: job.preferred_time || '',
        required_skills: job.required_skills || [],
        photos: [] as File[],
    });

    // Debug logging to see what form data is initialized with
    console.log('Form data initialized:', data);
    console.log('Form errors:', errors);

    // Handle flash messages from backend
    useEffect(() => {
        console.log('Flash messages received on edit page:', props.flash);

        if (props.flash?.success && props.flash.success.trim() !== '') {
            setShowSuccessMessage(true);
            setShowWarningMessage(false);
            setClientErrors({});
        }
        if (props.flash?.warning && props.flash.warning.trim() !== '') {
            setShowWarningMessage(true);
            setWarningMessage(props.flash.warning);
            setShowSuccessMessage(false);
        }
        if (props.flash?.error && props.flash.error.trim() !== '') {
            setClientErrors({ general: props.flash.error });
            setShowSuccessMessage(false);
            setShowWarningMessage(false);
        }
    }, [props.flash]);

    // Clear client errors when user starts typing
    const clearClientError = (field: string) => {
        if (clientErrors[field]) {
            setClientErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    // Add effect to monitor form data changes
    useEffect(() => {
        console.log('Form data changed:', data);
    }, [data]);

    const availableSkills = [
        'Plumbing', 'Electrical', 'Cleaning', 'Gardening', 'Painting',
        'Carpentry', 'Roofing', 'Masonry', 'HVAC', 'Landscaping',
        'Moving', 'Pet Care', 'Child Care', 'Elder Care', 'Cooking',
        'Laundry', 'Ironing', 'Housekeeping', 'Maintenance', 'Repairs'
    ];

    const addSkill = () => {
        if (newSkill && !selectedSkills.includes(newSkill)) {
            const updatedSkills = [...selectedSkills, newSkill];
            setSelectedSkills(updatedSkills);
            setData('required_skills', updatedSkills);
            setNewSkill('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        const updatedSkills = selectedSkills.filter(skill => skill !== skillToRemove);
        setSelectedSkills(updatedSkills);
        setData('required_skills', updatedSkills);
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        console.log('Photo upload triggered:', e.target.files);
        const files = Array.from(e.target.files || []);
        console.log('Files selected:', files.length);

        const validFiles = files.filter(file => {
            if (!file.type.startsWith('image/')) {
                console.log('Invalid file type:', file.type);
                setClientErrors(prev => ({ ...prev, photos: 'Please select only image files' }));
                return false;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                console.log('File too large:', file.size);
                setClientErrors(prev => ({ ...prev, photos: 'File size must be less than 5MB' }));
                return false;
            }
            return true;
        });

        console.log('Valid files:', validFiles.length);

        if (existingPhotos.length + uploadedPhotos.length + validFiles.length <= 5) {
            const newPhotos = [...uploadedPhotos, ...validFiles];
            setUploadedPhotos(newPhotos);
            setData('photos', newPhotos);
            clearClientError('photos');
            console.log('Photos updated:', newPhotos.length);
        } else {
            setClientErrors(prev => ({ ...prev, photos: 'You can upload a maximum of 5 photos total' }));
        }
    };

    const removeExistingPhoto = (photoIndex: number) => {
        const updatedPhotos = existingPhotos.filter((_, index) => index !== photoIndex);
        setExistingPhotos(updatedPhotos);
        // Note: We'll need to handle photo deletion on the backend
    };

    const removeUploadedPhoto = (photoIndex: number) => {
        const updatedPhotos = uploadedPhotos.filter((_, index) => index !== photoIndex);
        setUploadedPhotos(updatedPhotos);
        setData('photos', updatedPhotos);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.currentTarget.classList.add('border-[#008ACC]', 'bg-[#008ACC]/10');
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-[#008ACC]', 'bg-[#008ACC]/10');
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-[#008ACC]', 'bg-[#008ACC]/10');

        const files = Array.from(e.dataTransfer.files);
        const validFiles = files.filter(file => {
            if (!file.type.startsWith('image/')) {
                setClientErrors(prev => ({ ...prev, photos: 'Please select only image files' }));
                return false;
            }
            if (file.size > 5 * 1024 * 1024) {
                setClientErrors(prev => ({ ...prev, photos: 'File size must be less than 5MB' }));
                return false;
            }
            return true;
        });

        if (existingPhotos.length + uploadedPhotos.length + validFiles.length <= 5) {
            const newPhotos = [...uploadedPhotos, ...validFiles];
            setUploadedPhotos(newPhotos);
            setData('photos', newPhotos);
            clearClientError('photos');
        } else {
            setClientErrors(prev => ({ ...prev, photos: 'You can upload a maximum of 5 photos total' }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Clear previous errors
        setClientErrors({});
        setShowSuccessMessage(false);
        setShowWarningMessage(false);

        // Client-side validation
        const newErrors: Record<string, string> = {};

        if (!data.title.trim()) {
            newErrors.title = 'Please enter a project title';
        }

        if (!data.description.trim()) {
            newErrors.description = 'Please enter a project description';
        } else if (data.description.trim().length < 10) {
            newErrors.description = 'Description must be at least 10 characters long';
        }

        if (!data.location.trim()) {
            newErrors.location = 'Please enter a project location';
        }

        if (data.budget_min && data.budget_max) {
            const minBudget = parseFloat(data.budget_min);
            const maxBudget = parseFloat(data.budget_max);

            if (isNaN(minBudget) || isNaN(maxBudget)) {
                newErrors.budget = 'Please enter valid budget amounts';
            } else if (minBudget > maxBudget) {
                newErrors.budget = 'Minimum budget cannot be greater than maximum budget';
            }
        }

        if (data.budget_min && parseFloat(data.budget_min) < 0) {
            newErrors.budget_min = 'Budget cannot be negative';
        }

        if (data.budget_max && parseFloat(data.budget_max) < 0) {
            newErrors.budget_max = 'Budget cannot be negative';
        }

        // If there are client-side errors, show them and don't submit
        if (Object.keys(newErrors).length > 0) {
            setClientErrors(newErrors);
            return;
        }

        // Prepare form data for submission
        const formData = {
            ...data,
            budget_min: data.budget_min ? parseFloat(data.budget_min) : null,
            budget_max: data.budget_max ? parseFloat(data.budget_max) : null,
        };

        console.log('Form data being submitted:', formData);
        post(route('jobs.update', job.id), formData, {
            onSuccess: (page) => {
                console.log('Job updated successfully:', page);
                console.log('Page props:', page.props);
                console.log('Flash messages:', page.props.flash);
                setShowSuccessMessage(true);
                setClientErrors({});
            },
            onError: (errors) => {
                console.error('Form submission errors:', errors);
                // Inertia will automatically populate the errors object
                // We don't need to manually set them here
            },
            onFinish: () => {
                console.log('Form submission finished');
            }
        });
    };

    return (
        <VelzonLayout>
            <Head title="Edit Job" />

            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#002C54]">Edit Job</h4>
                <div className="flex items-center">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="flex items-center space-x-2">
                            <li>
                                <a href="/dashboard" className="text-[#008ACC] hover:text-[#005C99] no-underline text-sm">Dashboard</a>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <a href="/my-jobs" className="text-[#008ACC] hover:text-[#005C99] no-underline text-sm">My Jobs</a>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <span className="text-[#004477]/70 text-sm">Edit Job</span>
                            </li>
                        </ol>
                    </nav>
                </div>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Alert Messages */}
                {showSuccessMessage && (
                    <AlertMessage
                        type="success"
                        title="Job Updated Successfully!"
                        message="Your project has been updated and is now visible to skilled professionals in your area."
                        onClose={() => setShowSuccessMessage(false)}
                    />
                )}

                {showWarningMessage && (
                    <AlertMessage
                        type="warning"
                        title="Limited Laborer Availability"
                        message={warningMessage}
                        onClose={() => setShowWarningMessage(false)}
                    />
                )}

                {clientErrors.general && (
                    <AlertMessage
                        type="error"
                        title="Error"
                        message={clientErrors.general}
                        onClose={() => setClientErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors.general;
                            return newErrors;
                        })}
                    />
                )}

                {/* Simple Header */}
                <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white p-6">
                    <div className="text-center">
                        <h1 className="text-2xl font-semibold text-[#002C54] mb-2">
                            Edit Job
                        </h1>
                        <p className="text-[#004477]/70">
                            Update your project and connect with skilled professionals
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                    {/* Project Details */}
                    <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white">
                        <div className="bg-[#005C99]/5 px-6 py-4 border-b border-[#005C99]/10">
                            <h3 className="text-lg font-semibold text-[#002C54]">Project Details</h3>
                            <p className="text-sm text-[#004477]/70">Tell us about your project</p>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="title" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Project Title
                                    </label>
                                    <input
                                        id="title"
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => {
                                            setData('title', e.target.value);
                                            clearClientError('title');
                                        }}
                                        placeholder="e.g., Kitchen Renovation"
                                        className={`block w-full rounded-xl border bg-white px-3 py-2 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition ${
                                            errors.title || clientErrors.title
                                                ? 'border-[#FF8000]'
                                                : 'border-[#005C99]/20'
                                        }`}
                                    />
                                    {(errors.title || clientErrors.title) && (
                                        <p className="text-[#FF8000] text-sm mt-1">
                                            {errors.title || clientErrors.title}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Project Description
                                    </label>
                                    <textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => {
                                            setData('description', e.target.value);
                                            clearClientError('description');
                                        }}
                                        placeholder="Describe your project in detail..."
                                        rows={4}
                                        className={`block w-full rounded-xl border bg-white px-3 py-2 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent resize-none transition ${
                                            errors.description || clientErrors.description
                                                ? 'border-[#FF8000]'
                                                : 'border-[#005C99]/20'
                                        }`}
                                    />
                                    {(errors.description || clientErrors.description) && (
                                        <p className="text-[#FF8000] text-sm mt-1">
                                            {errors.description || clientErrors.description}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#002C54] mb-2">
                                        Project Location
                                    </label>
                                    <LocationInput
                                        value={data.location}
                                        latitude={data.latitude}
                                        longitude={data.longitude}
                                        onChange={(location, lat, lng) => {
                                            setData('location', location);
                                            setData('latitude', lat || null);
                                            setData('longitude', lng || null);
                                            clearClientError('location');
                                        }}
                                        placeholder="Enter your complete address..."
                                        label=""
                                        required={true}
                                        error={errors.location || clientErrors.location}
                                    />
                                    {(errors.location || clientErrors.location) && (
                                        <p className="text-[#FF8000] text-sm mt-1">
                                            {errors.location || clientErrors.location}
                                        </p>
                                    )}
                                </div>
                                    </div>
                                    </div>
                                </div>

                    {/* Budget & Timeline */}
                    <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white">
                        <div className="bg-[#005C99]/5 px-6 py-4 border-b border-[#005C99]/10">
                            <h3 className="text-lg font-semibold text-[#002C54]">Budget & Timeline</h3>
                            <p className="text-sm text-[#004477]/70">Set your budget and project timeline</p>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                    <label htmlFor="budget_min" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Minimum Budget ($)
                                    </label>
                                    <input
                                                id="budget_min"
                                                type="number"
                                                value={data.budget_min}
                                        onChange={(e) => {
                                            setData('budget_min', e.target.value);
                                            clearClientError('budget_min');
                                            clearClientError('budget');
                                        }}
                                        placeholder="e.g., 500"
                                        className={`block w-full rounded-xl border bg-white px-3 py-2 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition ${
                                            errors.budget_min || clientErrors.budget_min
                                                ? 'border-[#FF8000]'
                                                : 'border-[#005C99]/20'
                                        }`}
                                    />
                                    {(errors.budget_min || clientErrors.budget_min) && (
                                        <p className="text-[#FF8000] text-sm mt-1">
                                            {errors.budget_min || clientErrors.budget_min}
                                        </p>
                                        )}
                                    </div>

                                    <div>
                                    <label htmlFor="budget_max" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Maximum Budget ($)
                                    </label>
                                    <input
                                                id="budget_max"
                                                type="number"
                                                value={data.budget_max}
                                        onChange={(e) => {
                                            setData('budget_max', e.target.value);
                                            clearClientError('budget_max');
                                            clearClientError('budget');
                                        }}
                                        placeholder="e.g., 2000"
                                        className={`block w-full rounded-xl border bg-white px-3 py-2 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition ${
                                            errors.budget_max || clientErrors.budget_max
                                                ? 'border-[#FF8000]'
                                                : 'border-[#005C99]/20'
                                        }`}
                                    />
                                    {(errors.budget_max || clientErrors.budget_max) && (
                                        <p className="text-[#FF8000] text-sm mt-1">
                                            {errors.budget_max || clientErrors.budget_max}
                                        </p>
                                    )}
                                </div>
                                        </div>

                            <div>
                                <label htmlFor="budget_type" className="block text-sm font-medium text-[#002C54] mb-2">
                                    Payment Structure
                                </label>
                                <select
                                    value={data.budget_type}
                                    onChange={(e) => {
                                        setData('budget_type', e.target.value);
                                        clearClientError('budget_type');
                                    }}
                                    className={`block w-full rounded-xl border bg-white px-3 py-2 text-sm text-[#002C54] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition ${
                                        errors.budget_type || clientErrors.budget_type
                                            ? 'border-[#FF8000]'
                                            : 'border-[#005C99]/20'
                                    }`}
                                >
                                    <option value="">Select payment structure</option>
                                    <option value="fixed">Fixed Price - One total cost</option>
                                    <option value="hourly">Hourly Rate - Pay by the hour</option>
                                    <option value="negotiable">Negotiable - Let's discuss</option>
                                </select>
                                {(errors.budget_type || clientErrors.budget_type) && (
                                    <p className="text-[#FF8000] text-sm mt-1">
                                        {errors.budget_type || clientErrors.budget_type}
                                    </p>
                                        )}
                                    </div>

                            {/* General budget validation error */}
                            {clientErrors.budget && (
                                <div className="mt-2">
                                    <p className="text-[#FF8000] text-sm">{clientErrors.budget}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="urgency" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Project Priority
                                    </label>
                                    <select
                                        value={data.urgency}
                                        onChange={(e) => setData('urgency', e.target.value)}
                                        className="block w-full rounded-xl border border-[#005C99]/20 bg-white px-3 py-2 text-sm text-[#002C54] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                    >
                                        <option value="">Select priority level</option>
                                        <option value="low">Low Priority - Can wait a few days</option>
                                        <option value="medium">Medium Priority - Need it soon</option>
                                        <option value="high">High Priority - Need it ASAP</option>
                                        <option value="urgent">Urgent - Emergency!</option>
                                    </select>
                                </div>

                                    <div>
                                    <label htmlFor="preferred_date" className="block text-sm font-medium text-[#002C54] mb-2">
                                        Preferred Completion Date
                                    </label>
                                    <input
                                                id="preferred_date"
                                                type="date"
                                                value={data.preferred_date}
                                                onChange={(e) => setData('preferred_date', e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="block w-full rounded-xl border border-[#005C99]/20 bg-white px-3 py-2 text-sm text-[#002C54] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                            />
                                        </div>
                                    </div>
                                    </div>
                                </div>

                        {/* Required Skills */}
                    <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white">
                        <div className="bg-[#005C99]/5 px-6 py-4 border-b border-[#005C99]/10">
                            <h3 className="text-lg font-semibold text-[#002C54]">Required Skills</h3>
                            <p className="text-sm text-[#004477]/70">Specify the expertise needed for your project</p>
                                </div>
                        <div className="p-6 space-y-6">
                                {selectedSkills.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-[#002C54] mb-2">
                                        Selected Skills:
                                    </label>
                                    <div className="flex gap-2 flex-wrap">
                                        {selectedSkills.map((skill) => (
                                            <span key={skill} className="flex items-center gap-2 bg-[#008ACC]/10 text-[#008ACC] border border-[#008ACC]/20 px-3 py-1 text-sm font-medium rounded-full">
                                                {skill}
                                                <button
                                                    type="button"
                                                    onClick={() => removeSkill(skill)}
                                                    className="ml-1 hover:text-[#FF8000] transition-colors"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    </div>
                                )}

                            <div>
                                <label className="block text-sm font-medium text-[#002C54] mb-2">
                                    Add Required Skills
                                </label>
                                <div className="flex gap-3">
                                    <select
                                        value={newSkill}
                                        onChange={(e) => setNewSkill(e.target.value)}
                                        className="flex-1 px-3 py-2 border border-[#005C99]/20 rounded-xl bg-white text-[#002C54] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                    >
                                        <option value="">Choose a skill (optional)</option>
                                        {availableSkills
                                            .filter(skill => !selectedSkills.includes(skill))
                                            .map(skill => (
                                                <option key={skill} value={skill}>
                                                    {skill}
                                                </option>
                                            ))
                                        }
                                    </select>
                                    <button
                                        type="button"
                                        onClick={addSkill}
                                        className="px-4 py-2 bg-[#008ACC] text-white rounded-xl hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] disabled:opacity-50 disabled:cursor-not-allowed transition"
                                        disabled={!newSkill}
                                    >
                                        Add Skill
                                    </button>
                                </div>
                                <p className="text-sm text-[#004477]/70 mt-3">
                                    Skills are optional but help professionals understand if they can assist with your project.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Project Photos */}
                    <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white">
                        <div className="bg-[#005C99]/5 px-6 py-4 border-b border-[#005C99]/10">
                            <h3 className="text-lg font-semibold text-[#002C54]">Project Photos</h3>
                            <p className="text-sm text-[#004477]/70">Visual references help professionals understand your project better</p>
                        </div>
                        <div className="p-6 space-y-6">
                            {/* Existing Photos */}
                            {existingPhotos.length > 0 && (
                                <div>
                                    <h4 className="text-lg font-medium text-[#002C54] mb-3">
                                        Current Photos ({existingPhotos.length})
                                    </h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                        {existingPhotos.map((photo, index) => (
                                            <div key={index} className="relative group">
                                                <img
                                                    src={`/file-storage/${photo}`}
                                                    alt={`Photo ${index + 1}`}
                                                    className="w-full h-24 object-cover rounded-xl border border-[#005C99]/20"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeExistingPhoto(index)}
                                                    className="absolute -top-1 -right-1 bg-[#FF8000] text-white rounded-full p-1 hover:bg-[#FF6600] transition-colors"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div
                                className="border-2 border-dashed border-[#005C99]/20 rounded-xl p-8 text-center bg-[#005C99]/5 hover:bg-[#005C99]/10 transition-colors cursor-pointer"
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => {
                                    console.log('Drag area clicked');
                                    if (!processing) {
                                        document.getElementById('photo-upload')?.click();
                                    }
                                }}
                            >
                                <div className="flex justify-center mb-4">
                                    <Upload className="h-8 w-8 text-[#004477]/50" />
                                </div>
                                <h3 className="text-lg font-medium text-[#002C54] mb-2">
                                    Upload Project Photos
                                </h3>
                                <p className="text-[#004477]/70 mb-4">
                                    Drag and drop photos here, or click the button below to select files
                                </p>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                    id="photo-upload"
                                />
                                <label htmlFor="photo-upload">
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => {
                                            console.log('Choose Photos button clicked, processing:', processing);
                                            if (!processing) {
                                                document.getElementById('photo-upload')?.click();
                                            }
                                        }}
                                        className="cursor-pointer px-4 py-2 bg-[#008ACC] text-white rounded-xl hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Camera className="h-4 w-4 mr-2 inline" />
                                        Choose Photos
                                    </button>
                                </label>
                                <p className="text-sm text-[#004477]/70 mt-3">
                                    Up to 5 photos total, max 5MB each • JPG, PNG, GIF supported
                                </p>
                                {(errors.photos || clientErrors.photos) && (
                                    <p className="text-[#FF8000] text-sm mt-2">
                                        {errors.photos || clientErrors.photos}
                                    </p>
                                )}
                            </div>

                            {uploadedPhotos.length > 0 && (
                                <div>
                                    <h4 className="text-lg font-medium text-[#002C54] mb-3">
                                        New Photos to Upload ({uploadedPhotos.length})
                                    </h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                        {uploadedPhotos.map((photo, index) => (
                                            <div key={index} className="relative group">
                                                <img
                                                    src={URL.createObjectURL(photo)}
                                                    alt={`Photo ${index + 1}`}
                                                    className="w-full h-24 object-cover rounded-xl border border-[#005C99]/20"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeUploadedPhoto(index)}
                                                    className="absolute -top-1 -right-1 bg-[#FF8000] text-white rounded-full p-1 hover:bg-[#FF6600] transition-colors"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Submit Section */}
                    <div className="rounded-2xl shadow-sm border border-[#E6CC00]/10 bg-white p-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-semibold text-[#002C54] mb-4">Ready to Update Your Project?</h2>
                            <p className="text-[#004477]/70 mb-6">
                                Your updated project will be visible to skilled professionals. Click below to save your changes.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                                <button
                                    type="button"
                                    disabled={processing}
                                    className="px-6 py-2 border border-[#005C99]/20 text-[#002C54] rounded-xl hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={() => window.history.back()}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-8 py-2 bg-gradient-to-r from-[#FFCC00] to-[#FFB300] text-[#002C54] rounded-xl hover:from-[#FFB300] hover:to-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {processing ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#002C54] mr-2 inline"></div>
                                            Updating Project...
                                        </>
                                    ) : (
                                        'Update Project'
                                    )}
                                </button>
                            </div>

                            <p className="text-sm text-[#004477]/70 mt-4">
                                Your changes will be saved immediately!
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </VelzonLayout>
    );
}
