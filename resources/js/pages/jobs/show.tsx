import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import {
    MapPin,
    Clock,
    DollarSign,
    Calendar,
    User,
    Star,
    Eye,
    MessageSquare,
    Phone,
    Mail,
    CheckCircle,
    XCircle,
    AlertCircle,
    ChevronLeft,
    Image as ImageIcon,
    Users,
    Briefcase,
    Award
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import AlertMessage from '@/components/AlertMessage';

interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    latitude: number;
    longitude: number;
    urgency: string;
    budget_min: number;
    budget_max: number;
    budget_type: string;
    preferred_date: string;
    preferred_time: string;
    required_skills: string[];
    photos: string[];
    status: string;
    created_at: string;
    customer: {
        id: number;
        name: string;
        email: string;
        phone: string;
        avatar?: string;
    };
    bids: Array<{
        id: number;
        amount: number;
        amount_type: string;
        proposal: string;
        available_from: string;
        available_until: string;
        status: string;
        created_at: string;
        laborer: {
            id: number;
            name: string;
            email: string;
            avatar?: string;
            laborerProfile?: {
                experience_years: number;
                skills: string[];
                hourly_rate: number;
                rating: number;
                total_reviews: number;
            };
        };
    }>;
    bids_count: number;
}

interface User {
    id: number;
    name: string;
    email: string;
    role: {
        name: string;
    };
    laborerProfile?: {
        experience_years: number;
        skills: string[];
        hourly_rate: number;
        rating: number;
        total_reviews: number;
    };
}

interface PageProps {
    job: Job;
    auth: {
        user: User;
    };
    canBid?: boolean;
    bidError?: string | null;
    userType?: string;
    flash?: {
        success?: string;
        warning?: string;
        error?: string;
    };
}

export default function JobShow() {
    const { job, auth, flash } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState('details');
    const [showBidDialog, setShowBidDialog] = useState(false);
    const [selectedBid, setSelectedBid] = useState<Job['bids'][0] | null>(null);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [showWarningMessage, setShowWarningMessage] = useState(false);
    const [warningMessage, setWarningMessage] = useState('');
    const [showErrorMessage, setShowErrorMessage] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [showContactDialog, setShowContactDialog] = useState(false);
    const [contactSuccess, setContactSuccess] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        amount: '',
        amount_type: 'fixed',
        proposal: '',
        available_from: '',
        available_until: '',
    });

    const { data: contactData, setData: setContactData, post: postContact, processing: contactProcessing, errors: contactErrors, reset: resetContact } = useForm({
        subject: '',
        message: '',
    });

    // Handle flash messages from backend
    useEffect(() => {
        console.log('Flash messages received:', flash);

        if (flash?.success && flash.success.trim() !== '') {
            console.log('Showing success message:', flash.success);
            setShowSuccessMessage(true);
            setShowWarningMessage(false);
            setShowErrorMessage(false);
        }
        if (flash?.warning && flash.warning.trim() !== '') {
            console.log('Showing warning message:', flash.warning);
            setShowWarningMessage(true);
            setWarningMessage(flash.warning);
            setShowSuccessMessage(false);
            setShowErrorMessage(false);
        }
        if (flash?.error && flash.error.trim() !== '') {
            console.log('Showing error message:', flash.error);
            setShowErrorMessage(true);
            setErrorMessage(flash.error);
            setShowSuccessMessage(false);
            setShowWarningMessage(false);
        }
    }, [flash]);

    const urgencyColors = {
        low: 'bg-[#33CC88]/10 text-[#33CC88]',
        medium: 'bg-[#FFCC00]/10 text-[#FFCC00]',
        high: 'bg-[#FF8000]/10 text-[#FF8000]',
        urgent: 'bg-[#E67300]/10 text-[#E67300]',
    };

    const urgencyLabels = {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
        urgent: 'Urgent',
    };

    const statusColors = {
        open: 'bg-[#008ACC]/10 text-[#008ACC]',
        in_progress: 'bg-[#FFCC00]/10 text-[#FFCC00]',
        completed: 'bg-[#33CC88]/10 text-[#33CC88]',
        cancelled: 'bg-[#FF8000]/10 text-[#FF8000]',
    };

    const statusLabels = {
        open: 'Open',
        in_progress: 'In Progress',
        completed: 'Completed',
        cancelled: 'Cancelled',
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Browse Jobs', href: '/jobs' },
        { title: job.title, href: `/jobs/${job.id}` },
    ];

    const handleSubmitBid = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('bids.store', job.id), {
            onSuccess: () => {
                setShowBidDialog(false);
                setData({
                    amount: '',
                    amount_type: 'fixed',
                    proposal: '',
                    available_from: '',
                    available_until: '',
                });
            },
        });
    };

    const handleAcceptBid = (bid: Job['bids'][0]) => {
        setSelectedBid(bid);
        // You would typically make an API call here to accept the bid
        console.log('Accepting bid:', bid);
    };

    const handleContactSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        postContact(route('messages.store'), {
            data: {
                ...contactData,
                recipient_id: job.customer.id,
                job_id: job.id,
            },
            onSuccess: () => {
                setShowContactDialog(false);
                setContactSuccess(true);
                resetContact();
                // Auto-hide success message after 3 seconds
                setTimeout(() => setContactSuccess(false), 3000);
            },
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const isJobOwner = auth.user.id === job.customer.id;
    const hasUserBid = job.bids.some(bid => bid.laborer.id === auth.user.id);

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title={job.title} />

            <div className="space-y-6">
                {/* Alert Messages */}
                {showSuccessMessage && (
                    <AlertMessage
                        type="success"
                        title="Job Posted Successfully!"
                        message="Your project has been posted and is now visible to skilled professionals in your area."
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

                {showErrorMessage && (
                    <AlertMessage
                        type="error"
                        title="Error"
                        message={errorMessage}
                        onClose={() => setShowErrorMessage(false)}
                    />
                )}

                {contactSuccess && (
                    <AlertMessage
                        type="success"
                        title="Message Sent!"
                        message="Your message has been sent to the customer successfully."
                        onClose={() => setContactSuccess(false)}
                    />
                )}

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/jobs"
                            className="inline-flex items-center px-3 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                        >
                                <ChevronLeft className="h-4 w-4 mr-2" />
                                Back to Jobs
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-[#002C54]">{job.title}</h1>
                            <p className="text-[#004477]/70 mt-1">
                                Posted by {job.customer.name} • {formatDate(job.created_at)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[job.urgency as keyof typeof urgencyColors]}`}>
                            {urgencyLabels[job.urgency as keyof typeof urgencyLabels]}
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColors[job.status as keyof typeof statusColors]}`}>
                            {statusLabels[job.status as keyof typeof statusLabels]}
                        </span>
                    </div>
                </div>

                {/* Job Photos */}
                {job.photos && job.photos.length > 0 && (
                    <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                        <h3 className="text-lg font-semibold text-[#002C54] mb-4">Project Photos</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {job.photos.map((photo, index) => {
                                const photoUrl = `/file-storage/${photo}`;

                                return (
                                    <div key={index} className="relative group">
                                        <img
                                            src={photoUrl}
                                            alt={`Job photo ${index + 1}`}
                                            className="w-full h-48 object-cover rounded-lg border border-gray-200"
                                            onError={(e) => {
                                                console.error('Image failed to load:', photoUrl);
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                                            <button className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center px-3 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]">
                                                <Eye className="h-4 w-4 mr-2" />
                                                View
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10">
                            <div className="border-b border-[#008ACC]/10">
                                <nav className="flex space-x-8 px-6" aria-label="Tabs">
                                    <button
                                        onClick={() => setActiveTab('details')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === 'details'
                                                ? 'border-[#008ACC] text-[#008ACC]'
                                                : 'border-transparent text-[#004477]/70 hover:text-[#002C54] hover:border-[#004477]/20'
                                        }`}
                                    >
                                        Job Details
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('bids')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === 'bids'
                                                ? 'border-[#008ACC] text-[#008ACC]'
                                                : 'border-transparent text-[#004477]/70 hover:text-[#002C54] hover:border-[#004477]/20'
                                        }`}
                                    >
                                    Bids ({job.bids_count})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('customer')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === 'customer'
                                                ? 'border-[#008ACC] text-[#008ACC]'
                                                : 'border-transparent text-[#004477]/70 hover:text-[#002C54] hover:border-[#004477]/20'
                                        }`}
                                    >
                                        Customer Info
                                    </button>
                                </nav>
                            </div>

                            <div className="p-6">
                                {activeTab === 'details' && (
                                    <div className="space-y-6">
                                {/* Job Description */}
                                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                                            <h3 className="text-lg font-semibold text-[#002C54] mb-4">Job Description</h3>
                                        <p className="text-[#004477]/70 whitespace-pre-wrap">{job.description}</p>
                                        </div>

                                {/* Job Details */}
                                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                                            <h3 className="text-lg font-semibold text-[#002C54] mb-4">Job Details</h3>
                                            <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-center gap-3">
                                                <MapPin className="h-5 w-5 text-[#008ACC]" />
                                                <div>
                                                    <p className="font-medium text-[#002C54]">Location</p>
                                                    <p className="text-[#004477]/70">{job.location}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <DollarSign className="h-5 w-5 text-[#FFCC00]" />
                                                <div>
                                                    <p className="font-medium text-[#002C54]">Budget</p>
                                                    <p className="text-[#004477]/70">
                                                        ${job.budget_min} - ${job.budget_max} ({job.budget_type})
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Calendar className="h-5 w-5 text-[#33CC88]" />
                                                <div>
                                                    <p className="font-medium text-[#002C54]">Preferred Date</p>
                                                    <p className="text-[#004477]/70">
                                                        {formatDate(job.preferred_date)}
                                                        {job.preferred_time && ` at ${formatTime(job.preferred_time)}`}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Clock className="h-5 w-5 text-[#004477]/70" />
                                                <div>
                                                    <p className="font-medium text-[#002C54]">Posted</p>
                                                    <p className="text-[#004477]/70">{formatDate(job.created_at)}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {job.required_skills && job.required_skills.length > 0 && (
                                            <div>
                                                <p className="font-medium mb-2 text-[#002C54]">Required Skills</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {job.required_skills.map((skill) => (
                                                                <span key={skill} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#008ACC]/10 text-[#005C99]">
                                                            {skill}
                                                                </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'bids' && (
                                    <div className="space-y-4">
                                {job.bids.length > 0 ? (
                                    job.bids.map((bid) => (
                                                <div key={bid.id} className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start gap-4">
                                                        <div className="h-12 w-12 bg-[#008ACC]/5 rounded-full flex items-center justify-center">
                                                            <User className="h-6 w-6 text-[#008ACC]" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                    <h4 className="font-semibold text-[#002C54]">{bid.laborer.name}</h4>
                                                                {bid.laborer.laborerProfile && (
                                                                    <div className="flex items-center gap-1">
                                                                        <Star className="h-4 w-4 text-[#FFCC00]" />
                                                                        <span className="text-sm text-[#002C54]">
                                                                            {(bid.laborer.laborerProfile?.rating || 0).toFixed(1)}
                                                                        </span>
                                                                        <span className="text-sm text-[#004477]/70">
                                                                            ({bid.laborer.laborerProfile?.total_reviews || 0} reviews)
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                                <div>
                                                                    <p className="text-sm font-medium text-[#002C54]">Bid Amount</p>
                                                                    <p className="text-lg font-bold text-[#33CC88]">
                                                                        {formatCurrency(bid.amount)} ({bid.amount_type})
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-medium text-[#002C54]">Available From</p>
                                                                    <p className="text-[#004477]/70">{formatDate(bid.available_from)}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-medium text-[#002C54]">Available Until</p>
                                                                    <p className="text-[#004477]/70">{formatDate(bid.available_until)}</p>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <p className="text-sm font-medium mb-1 text-[#002C54]">Proposal</p>
                                                                <p className="text-[#004477]/70">{bid.proposal}</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {isJobOwner && job.status === 'open' && (
                                                        <div className="flex flex-col gap-2">
                                                                <button
                                                                onClick={() => handleAcceptBid(bid)}
                                                                    className="inline-flex items-center px-3 py-2 bg-[#33CC88] text-white rounded-md hover:bg-[#2BB377] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#33CC88]"
                                                            >
                                                                <CheckCircle className="h-4 w-4 mr-2" />
                                                                Accept Bid
                                                                </button>
                                                                <button className="inline-flex items-center px-3 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]">
                                                                <MessageSquare className="h-4 w-4 mr-2" />
                                                                Message
                                                                </button>
                                                        </div>
                                                    )}
                                                    </div>
                                                </div>
                                    ))
                                ) : (
                                            <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-12 text-center">
                                            <Users className="h-12 w-12 mx-auto text-[#004477]/70 mb-4" />
                                            <h3 className="text-lg font-medium mb-2 text-[#002C54]">No bids yet</h3>
                                            <p className="text-[#004477]/70">
                                                Be the first to submit a bid for this job!
                                            </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'customer' && (
                                    <div className="space-y-4">
                                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                                            <h3 className="text-lg font-semibold text-[#002C54] mb-4">Customer Information</h3>
                                        <div className="flex items-start gap-4">
                                            <div className="h-16 w-16 bg-[#008ACC]/5 rounded-full flex items-center justify-center">
                                                <User className="h-8 w-8 text-[#008ACC]" />
                                            </div>
                                            <div className="flex-1">
                                                    <h4 className="font-semibold text-lg text-[#002C54]">{job.customer.name}</h4>
                                                <div className="space-y-2 mt-2">
                                                    <div className="flex items-center gap-2 text-[#004477]/70">
                                                        <Mail className="h-4 w-4" />
                                                        <span>{job.customer.email}</span>
                                                    </div>
                                                    {job.customer.phone && (
                                                        <div className="flex items-center gap-2 text-[#004477]/70">
                                                            <Phone className="h-4 w-4" />
                                                            <span>{job.customer.phone}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Action Buttons */}
                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                                {!isJobOwner && !hasUserBid && job.status === 'open' && (
                                <div>
                                    <button
                                        onClick={() => setShowBidDialog(true)}
                                        className="w-full mb-4 inline-flex items-center justify-center px-4 py-2 bg-[#0073B3] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0073B3]"
                                    >
                                                <Briefcase className="h-4 w-4 mr-2" />
                                                Submit Bid
                                    </button>

                                    {showBidDialog && (
                                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                                            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                                                <div className="mt-3">
                                                    <h3 className="text-lg font-medium text-[#002C54] mb-2">Submit Your Bid</h3>
                                                    <p className="text-sm text-[#004477]/70 mb-4">Provide your bid details for this job</p>

                                            <form onSubmit={handleSubmitBid} className="space-y-4">
                                                <div>
                                                            <label htmlFor="amount" className="block text-sm font-medium text-[#002C54] mb-2">Bid Amount ($)</label>
                                                            <input
                                                        id="amount"
                                                        type="number"
                                                        value={data.amount}
                                                        onChange={(e) => setData('amount', e.target.value)}
                                                        placeholder="Enter your bid amount"
                                                        required
                                                                className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                    />
                                                </div>
                                                <div>
                                                            <label htmlFor="amount_type" className="block text-sm font-medium text-[#002C54] mb-2">Amount Type</label>
                                                            <select
                                                                value={data.amount_type}
                                                                onChange={(e) => setData('amount_type', e.target.value)}
                                                                className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                            >
                                                                <option value="fixed">Fixed Price</option>
                                                                <option value="hourly">Hourly Rate</option>
                                                            </select>
                                                </div>
                                                <div>
                                                            <label htmlFor="proposal" className="block text-sm font-medium text-[#002C54] mb-2">Proposal</label>
                                                            <textarea
                                                        id="proposal"
                                                        value={data.proposal}
                                                        onChange={(e) => setData('proposal', e.target.value)}
                                                        placeholder="Describe your approach to this job..."
                                                        rows={4}
                                                        required
                                                                className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                                <label htmlFor="available_from" className="block text-sm font-medium text-[#002C54] mb-2">Available From</label>
                                                                <input
                                                            id="available_from"
                                                            type="date"
                                                            value={data.available_from}
                                                            onChange={(e) => setData('available_from', e.target.value)}
                                                            required
                                                                    className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                        />
                                                    </div>
                                                    <div>
                                                                <label htmlFor="available_until" className="block text-sm font-medium text-[#002C54] mb-2">Available Until</label>
                                                                <input
                                                            id="available_until"
                                                            type="date"
                                                            value={data.available_until}
                                                            onChange={(e) => setData('available_until', e.target.value)}
                                                            required
                                                                    className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowBidDialog(false)}
                                                                className="flex-1 px-4 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                                                            >
                                                        Cancel
                                                            </button>
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                className="flex-1 px-4 py-2 bg-[#0073B3] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0073B3] disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                        {processing ? 'Submitting...' : 'Submit Bid'}
                                                            </button>
                                                        </div>
                                                    </form>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                )}

                                {!isJobOwner && hasUserBid && (
                                <div className="text-center p-4 bg-[#008ACC]/10 rounded-lg mb-4">
                                        <CheckCircle className="h-8 w-8 text-[#008ACC] mx-auto mb-2" />
                                        <p className="font-medium text-[#002C54]">Bid Submitted</p>
                                        <p className="text-sm text-[#004477]/70">You've already submitted a bid for this job</p>
                                    </div>
                                )}

                            <button 
                                onClick={() => setShowContactDialog(true)}
                                className="w-full inline-flex items-center justify-center px-4 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                            >
                                    <MessageSquare className="h-4 w-4 mr-2" />
                                    Contact Customer
                            </button>

                            {/* Contact Customer Dialog */}
                            {showContactDialog && (
                                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                                        <div className="mt-3">
                                            <h3 className="text-lg font-medium text-[#002C54] mb-2">Contact Customer</h3>
                                            <p className="text-sm text-[#004477]/70 mb-4">Send a message to {job.customer.name}</p>

                                            <form onSubmit={handleContactSubmit} className="space-y-4">
                                                <div>
                                                    <label htmlFor="contact_subject" className="block text-sm font-medium text-[#002C54] mb-2">Subject</label>
                                                    <input
                                                        id="contact_subject"
                                                        type="text"
                                                        value={contactData.subject}
                                                        onChange={(e) => setContactData('subject', e.target.value)}
                                                        placeholder="Enter message subject"
                                                        required
                                                        className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                    />
                                                    {contactErrors.subject && (
                                                        <p className="text-[#FF8000] text-sm mt-1">{contactErrors.subject}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label htmlFor="contact_message" className="block text-sm font-medium text-[#002C54] mb-2">Message</label>
                                                    <textarea
                                                        id="contact_message"
                                                        value={contactData.message}
                                                        onChange={(e) => setContactData('message', e.target.value)}
                                                        placeholder="Type your message here..."
                                                        rows={4}
                                                        required
                                                        className="w-full px-3 py-2 border border-[#004477]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#FFCC00]"
                                                    />
                                                    {contactErrors.message && (
                                                        <p className="text-[#FF8000] text-sm mt-1">{contactErrors.message}</p>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowContactDialog(false)}
                                                        className="flex-1 px-4 py-2 border border-[#004477]/20 rounded-md shadow-sm text-sm font-medium text-[#004477]/70 bg-white hover:bg-[#008ACC]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00]"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={contactProcessing}
                                                        className="flex-1 px-4 py-2 bg-[#0073B3] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0073B3] disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {contactProcessing ? 'Sending...' : 'Send Message'}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Job Summary */}
                        <div className="bg-white rounded-lg shadow-sm border border-[#008ACC]/10 p-6">
                            <h3 className="text-lg font-semibold text-[#002C54] mb-4">Job Summary</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-[#004477]/70">Status</span>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColors[job.status as keyof typeof statusColors]}`}>
                                        {statusLabels[job.status as keyof typeof statusLabels]}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#004477]/70">Urgency</span>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[job.urgency as keyof typeof urgencyColors]}`}>
                                        {urgencyLabels[job.urgency as keyof typeof urgencyLabels]}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#004477]/70">Budget</span>
                                    <span className="font-medium text-[#002C54]">
                                        ${job.budget_min} - ${job.budget_max}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#004477]/70">Bids</span>
                                    <span className="font-medium text-[#002C54]">{job.bids_count}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-[#004477]/70">Posted</span>
                                    <span className="font-medium text-[#002C54]">{formatDate(job.created_at)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </VelzonLayout>
    );
}
