import VelzonLayout from '@/layouts/velzon-layout';
import { Head, usePage, Link } from '@inertiajs/react';
import { 
    Calendar, 
    DollarSign, 
    MapPin, 
    Clock, 
    User,
    Eye,
    CheckCircle,
    XCircle,
    Clock as ClockIcon,
    AlertCircle,
    CalendarDays,
    Building2
} from 'lucide-react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';

const getBreadcrumbs = (userRole: string) => [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'My Bookings',
        href: userRole === 'customer' ? route('bookings.customer.my-bookings') : route('bookings.laborer.my-bookings'),
    },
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
    customer?: {
        id: number;
        name: string;
        email: string;
    };
}

interface LaborerProfile {
    id: number;
    hourly_rate: number;
    experience_years: number;
    specialties: string[];
}

interface Laborer {
    id: number;
    name: string;
    email: string;
    laborerProfile: LaborerProfile;
}

interface Bid {
    id: number;
    amount: number;
    amount_type: string;
    proposal: string;
    status: string;
}

interface Booking {
    id: number;
    job_id: number;
    customer_id: number;
    laborer_id: number;
    bid_id: number;
    scheduled_at: string;
    estimated_duration: string;
    agreed_amount: number;
    payment_status: string;
    status: string;
    notes: string;
    created_at: string;
    updated_at: string;
    job: Job;
    customer?: User;
    laborer?: Laborer;
    bid: Bid;
}

interface PageProps extends InertiaPageProps {
    auth: {
        user: User;
    };
    bookings: {
        data: Booking[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'pending':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]"><ClockIcon className="h-3 w-3 mr-1" /> Pending</span>;
        case 'confirmed':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#008ACC]/10 text-[#008ACC]"><CheckCircle className="h-3 w-3 mr-1" /> Confirmed</span>;
        case 'in_progress':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#008ACC]/10 text-[#008ACC]"><Clock className="h-3 w-3 mr-1" /> In Progress</span>;
        case 'completed':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#33CC88]/10 text-[#33CC88]"><CheckCircle className="h-3 w-3 mr-1" /> Completed</span>;
        case 'cancelled':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FF8000]/10 text-[#FF8000]"><XCircle className="h-3 w-3 mr-1" /> Cancelled</span>;
        default:
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#005C99]/5 text-[#004477]/70">{status}</span>;
    }
};

const getPaymentStatusBadge = (status: string) => {
    switch (status) {
        case 'pending':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#FFF9E6', color: '#FFB300', border: '1px solid #FFE6B3' }}>Pending</span>;
        case 'paid':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E6F7E6', color: '#33CC88' }}>Paid</span>;
        case 'failed':
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#FFE6E6', color: '#FF8000' }}>Failed</span>;
        default:
            return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#F0F8FF', color: '#004477' }}>{status}</span>;
    }
};

export default function MyBookings() {
    const { auth, bookings } = usePage<PageProps>().props;
    const user = auth.user;

    // Handle case where bookings might be undefined
    const bookingsData = bookings || { data: [], total: 0, current_page: 1, last_page: 1, per_page: 20 };

    const isCustomer = user.role.name === 'customer';
    const isLaborer = user.role.name === 'laborer';

    const breadcrumbs = getBreadcrumbs(user.role.name);
    
    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="My Bookings" />
            
                <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight" style={{ color: '#002C54' }}>My Bookings</h1>
                        <p style={{ color: '#004477' }}>
                            {isCustomer 
                                ? 'Track all your job bookings and their progress'
                                : 'Track all your work assignments and their status'
                            }
                        </p>
                    </div>
                    {isCustomer && (
                        <Link 
                            href="/jobs"
                            className="inline-flex items-center px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 no-underline"
                            style={{ 
                                backgroundColor: '#FFCC00', 
                                color: '#002C54'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.backgroundColor = '#FFB300';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = '#FFCC00';
                            }}
                        >
                                <Building2 className="h-4 w-4 mr-2" />
                                Post New Job
                            </Link>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#F0F8FF', borderColor: '#E6F2FA' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Total Bookings</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>{bookingsData.total}</p>
                            </div>
                            <Calendar className="h-8 w-8" style={{ color: '#0073B3' }} />
                        </div>
                    </div>

                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#FFF9E6', borderColor: '#FFE6B3' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Active</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>
                                {bookingsData.data.filter(booking => 
                                    ['pending', 'confirmed', 'in_progress'].includes(booking.status)
                                ).length}
                                </p>
                            </div>
                            <Clock className="h-8 w-8" style={{ color: '#FFB300' }} />
                        </div>
                    </div>

                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#E6F7E6', borderColor: '#B3E6B3' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Completed</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>
                                {bookingsData.data.filter(booking => booking.status === 'completed').length}
                                </p>
                            </div>
                            <CheckCircle className="h-8 w-8" style={{ color: '#33CC88' }} />
                        </div>
                    </div>

                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#E6F2FA', borderColor: '#B3D9E6' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Total Value</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>
                                ${bookingsData.data.reduce((sum, booking) => sum + booking.agreed_amount, 0).toLocaleString()}
                                </p>
                            </div>
                            <DollarSign className="h-8 w-8" style={{ color: '#0073B3' }} />
                        </div>
                    </div>
                </div>

                {/* Bookings List */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="px-6 py-4 border-b border-[#005C99]/20">
                        <h3 className="text-lg font-semibold text-[#002C54]">Recent Bookings</h3>
                        <p className="text-sm text-[#004477]/70">
                            {isCustomer 
                                ? 'Your latest job bookings and their current status'
                                : 'Your latest work assignments and their current status'
                            }
                        </p>
                    </div>
                    <div className="p-6">
                        {bookingsData.data.length === 0 ? (
                            <div className="text-center py-12">
                                <Calendar className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                                <p className="text-[#004477]/70 mb-4">
                                    {isCustomer 
                                        ? 'Start posting jobs to see bookings appear here'
                                        : 'Start bidding on jobs to see bookings appear here'
                                    }
                                </p>
                                <Link 
                                    href={isCustomer ? "/jobs/create" : "/jobs"}
                                    className="inline-flex items-center px-4 py-2 bg-[#008ACC] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00] no-underline"
                                >
                                        {isCustomer ? "Post a Job" : "Browse Available Jobs"}
                                    </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bookingsData.data.map((booking) => (
                                    <div key={booking.id} className="border rounded-lg p-4 hover:bg-[#005C99]/5 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h3 className="font-semibold text-lg">
                                                        <Link 
                                                            href={`/jobs/${booking.job.id}`}
                                                            className="hover:text-[#008ACC] transition-colors no-underline"
                                                        >
                                                            {booking.job.title}
                                                        </Link>
                                                    </h3>
                                                    {getStatusBadge(booking.status)}
                                                    {getPaymentStatusBadge(booking.payment_status)}
                                                </div>
                                                
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                    <div className="flex items-center gap-2 text-sm text-[#004477]/70">
                                                        <User className="h-4 w-4" />
                                                        <span>
                                                            {isCustomer 
                                                                ? `Laborer: ${booking.laborer?.name || 'N/A'}`
                                                                : `Customer: ${booking.customer?.name || 'N/A'}`
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-[#004477]/70">
                                                        <MapPin className="h-4 w-4" />
                                                        <span>{booking.job.location}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-[#004477]/70">
                                                        <DollarSign className="h-4 w-4" />
                                                        <span>Amount: ${booking.agreed_amount.toLocaleString()}</span>
                                                    </div>
                                                </div>

                                                {booking.scheduled_at && (
                                                    <div className="mb-3">
                                                        <div className="flex items-center gap-2 text-sm text-[#004477]/70">
                                                            <CalendarDays className="h-4 w-4" />
                                                            <span>Scheduled: {new Date(booking.scheduled_at).toLocaleDateString()}</span>
                                                        </div>
                                                    </div>
                                                )}

                                                {booking.notes && (
                                                    <div className="mb-3">
                                                        <p className="text-sm text-[#004477]/70">
                                                            <strong>Notes:</strong> {booking.notes}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-4 text-xs text-[#004477]/70">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        <span>Created: {new Date(booking.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                    {booking.status === 'pending' && (
                                                        <div className="flex items-center gap-1">
                                                            <AlertCircle className="h-3 w-3" />
                                                            <span>Awaiting confirmation</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 ml-4">
                                                <Link 
                                                    href={`/jobs/${booking.job.id}`}
                                                    className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00] no-underline"
                                                >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View Job
                                                    </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {bookingsData.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-[#004477]/70">
                                    Showing {((bookingsData.current_page - 1) * bookingsData.per_page) + 1} to {Math.min(bookingsData.current_page * bookingsData.per_page, bookingsData.total)} of {bookingsData.total} bookings
                                </div>
                                <div className="flex items-center gap-2">
                                    {bookingsData.current_page > 1 && (
                                        <Link 
                                            href={`${user.role.name === 'customer' ? route('bookings.customer.my-bookings') : route('bookings.laborer.my-bookings')}?page=${bookingsData.current_page - 1}`}
                                            className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00] no-underline"
                                        >
                                                Previous
                                            </Link>
                                    )}
                                    {bookingsData.current_page < bookingsData.last_page && (
                                        <Link 
                                            href={`${user.role.name === 'customer' ? route('bookings.customer.my-bookings') : route('bookings.laborer.my-bookings')}?page=${bookingsData.current_page + 1}`}
                                            className="inline-flex items-center px-3 py-2 border border-[#005C99]/30 rounded-md shadow-sm text-sm font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCC00] no-underline"
                                        >
                                                Next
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
