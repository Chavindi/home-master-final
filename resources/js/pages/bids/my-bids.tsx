import VelzonLayout from '@/layouts/velzon-layout';
import { Head, usePage, Link } from '@inertiajs/react';
import { 
    Briefcase, 
    Calendar, 
    DollarSign, 
    MapPin, 
    Clock, 
    User,
    Eye,
    X,
    CheckCircle,
    XCircle,
    Clock as ClockIcon,
    AlertCircle,
    ArrowLeft,
    ArrowRight
} from 'lucide-react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'My Bids', href: '/my-bids' }
];

interface User {
    id: number;
    name: string;
    email: string;
    role: {
        name: string;
    };
}

interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    budget_min: number;
    budget_max: number;
    status: string;
    customer: {
        id: number;
        name: string;
        email: string;
    };
}

interface Bid {
    id: number;
    amount: number;
    message: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
    created_at: string;
    updated_at: string;
    job: Job;
}

interface PageProps extends InertiaPageProps {
    auth: {
        user: User;
    };
    bids: {
        data: Bid[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'pending':
            return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]"><ClockIcon className="h-3 w-3" /> Pending</span>;
        case 'accepted':
            return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[#33CC88]/10 text-[#33CC88]"><CheckCircle className="h-3 w-3" /> Accepted</span>;
        case 'rejected':
            return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-[#FF8000]800"><XCircle className="h-3 w-3" /> Rejected</span>;
        case 'withdrawn':
            return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[#005C99]/5100 text-[#002C54]800 border border-[#005C99]/20300"><X className="h-3 w-3" /> Withdrawn</span>;
        default:
            return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[#005C99]/5100 text-[#002C54]800">{status}</span>;
    }
};

const getStatusColor = (status: string) => {
    switch (status) {
        case 'pending':
            return 'text-yellow-600';
        case 'accepted':
            return 'text-green-600';
        case 'rejected':
            return 'text-[#FF8000]600';
        case 'withdrawn':
            return 'text-[#002C54]600';
        default:
            return 'text-[#002C54]600';
    }
};

export default function MyBids() {
    const { auth, bids } = usePage<PageProps>().props;
    const user = auth.user;

    // Handle case where bids might be undefined
    const bidsData = bids || { data: [], total: 0, current_page: 1, last_page: 1, per_page: 20 };

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="My Bids" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-[#002C54]900">My Bids</h1>
                        <p className="text-[#002C54]600 mt-1">
                            Track all your job bids and their current status
                        </p>
                    </div>
                    <Link href="/jobs">
                        <button className="inline-flex items-center px-4 py-2 bg-[#008ACC]600 text-white rounded-lg hover:bg-[#008ACC]700 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500 focus:ring-offset-2 transition-colors">
                            <Briefcase className="h-4 w-4 mr-2" />
                            Browse Jobs
                        </button>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#002C54]600">Total Bids</p>
                                <p className="text-2xl font-bold text-[#002C54]900">{bidsData.total}</p>
                            </div>
                            <Briefcase className="h-8 w-8 text-[#008ACC]600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#002C54]600">Pending</p>
                                <p className="text-2xl font-bold text-[#002C54]900">
                                    {bidsData.data.filter(bid => bid.status === 'pending').length}
                                </p>
                            </div>
                            <Clock className="h-8 w-8 text-yellow-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#002C54]600">Accepted</p>
                                <p className="text-2xl font-bold text-[#002C54]900">
                                    {bidsData.data.filter(bid => bid.status === 'accepted').length}
                                </p>
                            </div>
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#002C54]600">Total Value</p>
                                <p className="text-2xl font-bold text-[#002C54]900">
                                    ${bidsData.data.reduce((sum, bid) => sum + bid.amount, 0).toLocaleString()}
                                </p>
                            </div>
                            <DollarSign className="h-8 w-8 text-green-600" />
                        </div>
                    </div>
                </div>

                {/* Bids List */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20200">
                    <div className="px-6 py-4 border-b border-[#005C99]/20200">
                        <h2 className="text-lg font-semibold text-[#002C54]900">Recent Bids</h2>
                        <p className="text-sm text-[#002C54]600 mt-1">
                            Your latest job bids and their current status
                        </p>
                    </div>
                    <div className="p-6">
                        {bidsData.data.length === 0 ? (
                            <div className="text-center py-12">
                                <Briefcase className="h-12 w-12 text-[#002C54]400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-[#002C54]900 mb-2">No bids yet</h3>
                                <p className="text-[#002C54]600 mb-4">
                                    Start bidding on jobs to see them appear here
                                </p>
                                <Link href="/jobs">
                                    <button className="inline-flex items-center px-4 py-2 bg-[#008ACC]600 text-white rounded-lg hover:bg-[#008ACC]700 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500 focus:ring-offset-2 transition-colors">
                                        Browse Available Jobs
                                    </button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bidsData.data.map((bid) => (
                                    <div key={bid.id} className="border border-[#005C99]/20200 rounded-lg p-4 hover:bg-[#005C99]/550 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h3 className="font-semibold text-lg text-[#002C54]900">
                                                        <Link 
                                                            href={`/jobs/${bid.job.id}`}
                                                            className="hover:text-[#008ACC]600 transition-colors"
                                                        >
                                                            {bid.job.title}
                                                        </Link>
                                                    </h3>
                                                    {getStatusBadge(bid.status)}
                                                </div>
                                                
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                    <div className="flex items-center gap-2 text-sm text-[#002C54]600">
                                                        <User className="h-4 w-4" />
                                                        <span>Customer: {bid.job.customer.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-[#002C54]600">
                                                        <MapPin className="h-4 w-4" />
                                                        <span>{bid.job.location}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-[#002C54]600">
                                                        <DollarSign className="h-4 w-4" />
                                                        <span>Your Bid: ${bid.amount.toLocaleString()}</span>
                                                    </div>
                                                </div>

                                                {bid.message && (
                                                    <div className="mb-3">
                                                        <p className="text-sm text-[#002C54]600">
                                                            <strong>Your Message:</strong> {bid.message}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-4 text-xs text-[#002C54]500">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        <span>Bid placed: {new Date(bid.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                    {bid.status === 'pending' && (
                                                        <div className="flex items-center gap-1">
                                                            <AlertCircle className="h-3 w-3" />
                                                            <span>Waiting for customer response</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 ml-4">
                                                <Link href={`/jobs/${bid.job.id}`}>
                                                    <button className="inline-flex items-center px-3 py-2 border border-[#005C99]/20300 rounded-md text-sm font-medium text-[#002C54]700 bg-white hover:bg-[#005C99]/550 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500 focus:ring-offset-2 transition-colors">
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View Job
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {bidsData.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6 pt-6 border-t border-[#005C99]/20200">
                                <div className="text-sm text-[#002C54]600">
                                    Showing {((bidsData.current_page - 1) * bidsData.per_page) + 1} to {Math.min(bidsData.current_page * bidsData.per_page, bidsData.total)} of {bidsData.total} bids
                                </div>
                                <div className="flex items-center gap-2">
                                    {bidsData.current_page > 1 && (
                                        <Link href={`/my-bids?page=${bidsData.current_page - 1}`}>
                                            <button className="inline-flex items-center px-3 py-2 border border-[#005C99]/20300 rounded-md text-sm font-medium text-[#002C54]700 bg-white hover:bg-[#005C99]/550 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500 focus:ring-offset-2 transition-colors">
                                                <ArrowLeft className="h-4 w-4 mr-1" />
                                                Previous
                                            </button>
                                        </Link>
                                    )}
                                    {bidsData.current_page < bidsData.last_page && (
                                        <Link href={`/my-bids?page=${bidsData.current_page + 1}`}>
                                            <button className="inline-flex items-center px-3 py-2 border border-[#005C99]/20300 rounded-md text-sm font-medium text-[#002C54]700 bg-white hover:bg-[#005C99]/550 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500 focus:ring-offset-2 transition-colors">
                                                Next
                                                <ArrowRight className="h-4 w-4 ml-1" />
                                            </button>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </VelzonLayout>
    );
}
