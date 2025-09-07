import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, 
    Briefcase, 
    Calendar, 
    DollarSign, 
    Star, 
    TrendingUp,
    UserCheck,
    UserX,
    Clock,
    CheckCircle,
    AlertCircle,
    Shield,
    Activity,
    Eye,
    Settings,
    BarChart3,
    HelpCircle,
    Target,
    Zap,
    Award,
    XCircle,
    Lightbulb
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import { router } from '@inertiajs/react';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin/dashboard' }
];

interface Stats {
    total_users: number;
    total_customers: number;
    total_laborers: number;
    pending_laborers: number;
    total_jobs: number;
    active_jobs: number;
    total_bookings: number;
    completed_bookings: number;
    total_revenue: number;
    total_reviews: number;
}

interface RecentBooking {
    id: number;
    scheduled_at: string;
    status: string;
    agreed_amount: number;
    customer: {
        name: string;
    };
    laborer: {
        name: string;
    };
    job: {
        title: string;
    };
}

interface PendingLaborer {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: string;
    laborerProfile?: {
        skills: string[];
        experience_years: number;
        hourly_rate: number;
    };
}

interface PendingBooking {
    id: number;
    scheduled_at: string;
    status: string;
    agreed_amount: number;
    customer: {
        name: string;
    };
    laborer: {
        name: string;
    };
    job: {
        title: string;
    };
}

interface PendingBid {
    id: number;
    amount: number;
    proposal: string;
    available_from: string;
    status: string;
    laborer: {
        name: string;
    };
    job: {
        title: string;
        customer: {
            name: string;
        };
    };
}

interface PendingPayment {
    id: number;
    amount: number;
    payment_method: string;
    status: string;
    booking: {
        customer: {
            name: string;
        };
        laborer: {
            name: string;
        };
    };
}

interface Props {
    stats: Stats;
    recentBookings: RecentBooking[];
    pendingLaborers: PendingLaborer[];
    pendingBookings: PendingBooking[];
    pendingBids: PendingBid[];
    pendingPayments: PendingPayment[];
}

export default function AdminDashboard({ stats, recentBookings, pendingLaborers, pendingBookings, pendingBids, pendingPayments }: Props) {
    const [showWelcomeTips, setShowWelcomeTips] = useState(true);
    const [currentTip, setCurrentTip] = useState(0);

    // Admin welcome tips
    const adminTips = [
        {
            icon: Shield,
            title: "Welcome to Admin Dashboard!",
            description: "Monitor platform activity, manage users, and oversee operations from here.",
            action: "Got it!"
        },
        {
            icon: Users,
            title: "User Management",
            description: "Review pending laborer applications and manage user accounts efficiently.",
            action: "Show me"
        },
        {
            icon: BarChart3,
            title: "Platform Analytics",
            description: "Track key metrics like revenue, bookings, and user activity at a glance.",
            action: "Explore"
        }
    ];

    // Auto-advance tips every 10 seconds
    useEffect(() => {
        if (showWelcomeTips && adminTips.length > 1) {
            const timer = setInterval(() => {
                setCurrentTip((prev) => (prev + 1) % adminTips.length);
            }, 10000);
            return () => clearInterval(timer);
        }
    }, [showWelcomeTips, adminTips.length]);

    // Hide welcome tips after 30 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            setShowWelcomeTips(false);
        }, 30000);
        return () => clearTimeout(timer);
    }, []);
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { color: 'bg-[#FFCC00]/10 text-[#FFCC00]', icon: Clock },
            confirmed: { color: 'bg-[#008ACC]/10 text-[#008ACC]', icon: CheckCircle },
            in_progress: { color: 'bg-[#FF9900]/10 text-[#FF9900]', icon: Clock },
            completed: { color: 'bg-[#33CC88]/10 text-[#33CC88]', icon: CheckCircle },
            cancelled: { color: 'bg-red-100 text-[#FF8000]', icon: UserX },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
                <Icon className="h-3 w-3" />
                {status.replace('_', ' ')}
            </span>
        );
    };

    const handleApprove = (laborerId: number) => {
        router.post(`/admin/laborers/${laborerId}/approve`, {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReject = (laborerId: number) => {
        const reason = prompt('Please provide a reason for rejection:');
        if (reason) {
            router.post(`/admin/laborers/${laborerId}/reject`, {
                reason: reason,
            }, {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin Dashboard" />
            
                <div className="space-y-8">
                    {/* Welcome Tips for Admin */}
                    <AnimatePresence>
                        {showWelcomeTips && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="p-3 bg-purple-100 rounded-full">
                                            {React.createElement(adminTips[currentTip].icon, { className: "h-6 w-6 text-purple-600" })}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-purple-900 mb-2">
                                                {adminTips[currentTip].title}
                                            </h3>
                                            <p className="text-purple-700 mb-4">
                                                {adminTips[currentTip].description}
                                            </p>
                                            <div className="flex items-center gap-3">
                                                <button 
                                                    onClick={() => setShowWelcomeTips(false)}
                                                    className="inline-flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors text-sm"
                                                >
                                                    {adminTips[currentTip].action}
                                                </button>
                                                <div className="flex gap-1">
                                                    {adminTips.map((_, index) => (
                                                        <div
                                                            key={index}
                                                            className={`w-2 h-2 rounded-full transition-colors ${
                                                                index === currentTip ? 'bg-purple-600' : 'bg-purple-300'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowWelcomeTips(false)}
                                        className="p-1 rounded hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors"
                                    >
                                        <XCircle className="h-4 w-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Urgent Actions Alert */}
                    {(pendingLaborers.length > 0 || pendingBookings.length > 0 || pendingBids.length > 0 || pendingPayments.length > 0) && (
                        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                                <div className="flex-1 text-orange-700">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <strong>Action Required!</strong>
                                        <p className="mt-1">
                                            You have pending approvals: {pendingLaborers.length} laborer{pendingLaborers.length !== 1 ? 's' : ''}, {pendingBookings.length} booking{pendingBookings.length !== 1 ? 's' : ''}, {pendingBids.length} bid{pendingBids.length !== 1 ? 's' : ''}, {pendingPayments.length} payment{pendingPayments.length !== 1 ? 's' : ''}.
                                        </p>
                                    </div>
                                        <button 
                                            onClick={() => router.visit('/admin/laborers?status=pending')}
                                            className="inline-flex items-center px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors text-sm"
                                        >
                                        <Shield className="h-4 w-4 mr-2" />
                                        Review All
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                {/* Enhanced Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                transition={{ type: "spring", stiffness: 300 }}
                        className="bg-white rounded-lg shadow-sm border border-purple-200 hover:shadow-lg transition-all duration-300"
                        title="Total registered users on your platform including customers and workers"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-purple-600">Total Users</h3>
                                        <div className="p-2 bg-purple-100 rounded-full">
                                            <Users className="h-5 w-5 text-purple-600" />
                                        </div>
                            </div>
                                        <div className="text-3xl font-bold text-purple-700 mb-1">{stats.total_users}</div>
                            <p className="text-sm text-purple-500 flex items-center mb-3">
                                            <Activity className="h-4 w-4 mr-1" />
                                            {stats.total_customers} customers, {stats.total_laborers} workers
                                        </p>
                            <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2 bg-purple-200 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-purple-600 rounded-full transition-all" 
                                                    style={{ width: `${Math.min((stats.total_customers / stats.total_users) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                                Growing!
                                </span>
                            </div>
                                        </div>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                transition={{ type: "spring", stiffness: 300 }}
                        className="bg-white rounded-lg shadow-sm border border-blue-200 hover:shadow-lg transition-all duration-300"
                        title="All job postings on the platform with current active status"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-[#008ACC]">Total Jobs</h3>
                                        <div className="p-2 bg-[#008ACC]/10 rounded-full">
                                            <Briefcase className="h-5 w-5 text-[#008ACC]" />
                                        </div>
                            </div>
                                        <div className="text-3xl font-bold text-[#008ACC] mb-1">{stats.total_jobs}</div>
                            <p className="text-sm text-[#004477]/70 flex items-center mb-3">
                                            <Target className="h-4 w-4 mr-1" />
                                            {stats.active_jobs} currently active
                                        </p>
                            <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2 bg-[#008ACC]/20 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-[#008ACC] rounded-full transition-all" 
                                                    style={{ width: `${Math.min((stats.active_jobs / stats.total_jobs) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#008ACC]/10 text-[#008ACC]">
                                                {((stats.active_jobs / stats.total_jobs) * 100).toFixed(0)}% Active
                                </span>
                            </div>
                                        </div>
                            </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="bg-white rounded-lg shadow-sm border border-green-200 hover:shadow-lg transition-all duration-300"
                        title="All bookings made through the platform with completion rate"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-[#33CC88]">Total Bookings</h3>
                                <div className="p-2 bg-[#33CC88]/10 rounded-full">
                                    <Calendar className="h-5 w-5 text-[#33CC88]" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-[#33CC88] mb-1">{stats.total_bookings}</div>
                            <p className="text-sm text-green-500 flex items-center mb-3">
                                <CheckCircle className="h-4 w-4 mr-1" />
                                {stats.completed_bookings} completed successfully
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 bg-[#33CC88]/20 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-[#33CC88] rounded-full transition-all" 
                                        style={{ width: `${Math.min((stats.completed_bookings / stats.total_bookings) * 100, 100)}%` }}
                                    ></div>
                                </div>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#33CC88]/10 text-[#33CC88]">
                                    {((stats.completed_bookings / stats.total_bookings) * 100).toFixed(0)}% Success
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="bg-white rounded-lg shadow-sm border border-yellow-200 hover:shadow-lg transition-all duration-300"
                        title="Total revenue generated through the platform from completed bookings"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-[#FFCC00]">Platform Revenue</h3>
                                <div className="p-2 bg-[#FFCC00]/10 rounded-full">
                                    <DollarSign className="h-5 w-5 text-[#FFCC00]" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-[#FFCC00] mb-1">{formatCurrency(stats.total_revenue)}</div>
                            <p className="text-sm text-[#FFCC00] flex items-center mb-3">
                                <TrendingUp className="h-4 w-4 mr-1" />
                                From {stats.total_reviews} customer reviews
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-3 w-3 ${
                                                i < 4 ? 'text-[#FFCC00] fill-current' : 'text-[#004477]/30'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]">
                                    Excellent!
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Comprehensive Pending Approvals */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Pending Laborer Approvals */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-[#002C54]">Pending Laborer Approvals</h2>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]">
                                    {(pendingLaborers || []).length} pending
                                </span>
                            </div>
                            <div className="space-y-3">
                                {(pendingLaborers || []).slice(0, 5).map((laborer) => (
                                    <div key={laborer.id} className="flex items-center justify-between p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                                <Users className="h-4 w-4 text-[#004477]/70" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-[#002C54] text-sm">{laborer.name}</h4>
                                                <p className="text-xs text-[#004477]/70">{laborer.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-1">
                                            <button 
                                                onClick={() => handleApprove(laborer.id)}
                                                className="inline-flex items-center px-2 py-1 border border-[#005C99]/30 rounded text-xs font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5"
                                            >
                                                <UserCheck className="h-3 w-3 mr-1" />
                                                Approve
                                            </button>
                                            <button 
                                                onClick={() => handleReject(laborer.id)}
                                                className="inline-flex items-center px-2 py-1 border border-[#005C99]/30 rounded text-xs font-medium text-[#002C54] bg-white hover:bg-[#005C99]/5"
                                            >
                                                <UserX className="h-3 w-3 mr-1" />
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {(pendingLaborers || []).length === 0 && (
                                    <div className="text-center py-4 text-[#004477]/70 text-sm">
                                        No pending laborer approvals
                                    </div>
                                )}
                                {(pendingLaborers || []).length > 5 && (
                                    <div className="text-center">
                                        <button 
                                            onClick={() => router.visit('/admin/laborers?status=pending')}
                                            className="text-[#005C99] text-sm hover:underline"
                                        >
                                            View all {(pendingLaborers || []).length} pending laborers
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pending Bookings */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-[#002C54]">Pending Bookings</h2>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]">
                                    {(pendingBookings || []).length} pending
                                </span>
                            </div>
                            <div className="space-y-3">
                                {(pendingBookings || []).slice(0, 5).map((booking) => (
                                    <div key={booking.id} className="flex items-center justify-between p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-[#008ACC]/10 rounded-full flex items-center justify-center">
                                                <Calendar className="h-4 w-4 text-[#008ACC]" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-[#002C54] text-sm">{booking.job.title}</h4>
                                                <p className="text-xs text-[#004477]/70">{booking.customer.name} → {booking.laborer.name}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-[#002C54]">{formatCurrency(booking.agreed_amount)}</div>
                                            <div className="text-xs text-[#004477]/70">
                                                {new Date(booking.scheduled_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(pendingBookings || []).length === 0 && (
                                    <div className="text-center py-4 text-[#004477]/70 text-sm">
                                        No pending bookings
                                    </div>
                                )}
                                {(pendingBookings || []).length > 5 && (
                                    <div className="text-center">
                                        <button 
                                            onClick={() => router.visit('/admin/bookings?status=pending')}
                                            className="text-[#005C99] text-sm hover:underline"
                                        >
                                            View all {(pendingBookings || []).length} pending bookings
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pending Bids */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-[#002C54]">Pending Bids</h2>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]">
                                    {(pendingBids || []).length} pending
                                </span>
                            </div>
                            <div className="space-y-3">
                                {(pendingBids || []).slice(0, 5).map((bid) => (
                                    <div key={bid.id} className="flex items-center justify-between p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-[#33CC88]/10 rounded-full flex items-center justify-center">
                                                <Briefcase className="h-4 w-4 text-[#33CC88]" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-[#002C54] text-sm">{bid.job.title}</h4>
                                                <p className="text-xs text-[#004477]/70">{bid.laborer.name} → {bid.job.customer.name}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-[#002C54]">{formatCurrency(bid.amount)}</div>
                                            <div className="text-xs text-[#004477]/70">
                                                {new Date(bid.available_from).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(pendingBids || []).length === 0 && (
                                    <div className="text-center py-4 text-[#004477]/70 text-sm">
                                        No pending bids
                                    </div>
                                )}
                                {(pendingBids || []).length > 5 && (
                                    <div className="text-center">
                                        <button 
                                            onClick={() => router.visit('/admin/jobs')}
                                            className="text-[#005C99] text-sm hover:underline"
                                        >
                                            View all {(pendingBids || []).length} pending bids
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pending Payments */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-[#002C54]">Pending Payments</h2>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#FFCC00]/10 text-[#FFCC00]">
                                    {(pendingPayments || []).length} pending
                                </span>
                            </div>
                            <div className="space-y-3">
                                {(pendingPayments || []).slice(0, 5).map((payment) => (
                                    <div key={payment.id} className="flex items-center justify-between p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-[#FFCC00]/10 rounded-full flex items-center justify-center">
                                                <DollarSign className="h-4 w-4 text-[#FFCC00]" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-[#002C54] text-sm">{payment.booking.customer.name}</h4>
                                                <p className="text-xs text-[#004477]/70">{payment.booking.laborer.name} • {payment.payment_method}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-[#002C54]">{formatCurrency(payment.amount)}</div>
                                            <div className="text-xs text-[#004477]/70">
                                                {getStatusBadge(payment.status)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(pendingPayments || []).length === 0 && (
                                    <div className="text-center py-4 text-[#004477]/70 text-sm">
                                        No pending payments
                                    </div>
                                )}
                                {(pendingPayments || []).length > 5 && (
                                    <div className="text-center">
                                        <button 
                                            onClick={() => router.visit('/admin/payments?status=pending')}
                                            className="text-[#005C99] text-sm hover:underline"
                                        >
                                            View all {(pendingPayments || []).length} pending payments
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Bookings */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-[#002C54] mb-2">Recent Bookings</h2>
                        <p className="text-[#004477]/70 mb-4">
                            Latest booking activities
                        </p>
                        <div className="space-y-4">
                            {(recentBookings || []).map((booking) => (
                                <div key={booking.id} className="flex items-center justify-between p-4 border border-[#005C99]/20 rounded-lg">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 bg-[#008ACC]/10 rounded-full flex items-center justify-center">
                                            <Calendar className="h-5 w-5 text-[#008ACC]" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-[#002C54]">{booking.job.title}</h4>
                                            <p className="text-sm text-[#004477]/70">
                                                {booking.customer.name} → {booking.laborer.name}
                                            </p>
                                            <p className="text-sm text-[#004477]/70">
                                                {new Date(booking.scheduled_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-medium text-[#002C54]">{formatCurrency(booking.agreed_amount)}</div>
                                        {getStatusBadge(booking.status)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </VelzonLayout>
    );
}



