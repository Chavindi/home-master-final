import { usePage } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import VelzonLayout from '@/layouts/velzon-layout';
import { 
    TrendingUp, 
    Users, 
    ShoppingCart, 
    DollarSign,
    Eye,
    Download,
    MoreHorizontal,
    ArrowUpRight,
    ArrowDownRight,
    Briefcase,
    Calendar,
    Star,
    MapPin,
    Search,
    Plus,
    Settings,
    ArrowUpRight as ArrowRightUp,
    ShoppingCart as ShoppingCart2,
    DollarSign as MoneyDollar,
    RotateCcw as Refund2,
    Headphones as CustomerService2
} from 'lucide-react';

export default function Dashboard() {
    const page = usePage();
    const user = (page.props as any)?.auth?.user;
    const userRole = user?.role?.name;
    const stats = (page.props as any)?.stats || {};
    const recentJobs = (page.props as any)?.recentJobs || [];
    const recentBookings = (page.props as any)?.recentBookings || [];
    const pendingApprovals = (page.props as any)?.pendingApprovals || [];

    // Generate stats based on user role and real data
    const getStats = () => {
        if (userRole === 'customer') {
            return [
                {
                    title: "Posted Jobs",
                    value: stats.posted_jobs || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Briefcase,
                    color: "primary"
                },
                {
                    title: "Active Jobs",
                    value: stats.active_jobs || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Calendar,
                    color: "info"
                },
                {
                    title: "Completed Bookings",
                    value: stats.completed_bookings || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Star,
                    color: "success"
                },
                {
                    title: "Total Spent",
                    value: `$${stats.total_spent || 0}`,
                    change: "+0%",
                    changeType: "neutral",
                    icon: DollarSign,
                    color: "warning"
                }
            ];
        } else if (userRole === 'laborer') {
            return [
                {
                    title: "Completed Jobs",
                    value: stats.completed_jobs || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Briefcase,
                    color: "success"
                },
                {
                    title: "Total Earnings",
                    value: `$${stats.total_earnings || 0}`,
                    change: "+0%",
                    changeType: "neutral",
                    icon: DollarSign,
                    color: "primary"
                },
                {
                    title: "Pending Bookings",
                    value: stats.pending_bookings || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Calendar,
                    color: "warning"
                },
                {
                    title: "Average Rating",
                    value: stats.average_rating ? stats.average_rating.toFixed(1) : "0.0",
                    change: "+0%",
                    changeType: "neutral",
                    icon: Star,
                    color: "info"
                }
            ];
        } else if (userRole === 'admin') {
            return [
                {
                    title: "Total Users",
                    value: stats.total_users || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Users,
                    color: "primary"
                },
                {
                    title: "Active Jobs",
                    value: stats.active_jobs || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Briefcase,
                    color: "info"
                },
                {
                    title: "Total Revenue",
                    value: `$${stats.total_revenue || 0}`,
                    change: "+0%",
                    changeType: "neutral",
                    icon: DollarSign,
                    color: "success"
                },
                {
                    title: "Pending Approvals",
                    value: pendingApprovals.length || 0,
                    change: "+0%",
                    changeType: "neutral",
                    icon: Users,
                    color: "warning"
                }
            ];
        }
        
        // Default stats for unauthenticated users
        return [
            {
                title: "Total Jobs",
                value: "0",
                change: "+0%",
                changeType: "neutral",
                icon: Briefcase,
                color: "primary"
            },
            {
                title: "Active Laborers",
                value: "0",
                change: "+0%",
                changeType: "neutral",
                icon: Users,
                color: "info"
            },
            {
                title: "Completed Jobs",
                value: "0",
                change: "+0%",
                changeType: "neutral",
                icon: Star,
                color: "success"
            },
            {
                title: "Service Areas",
                value: "0",
                change: "+0%",
                changeType: "neutral",
                icon: MapPin,
                color: "warning"
            }
        ];
    };

    const dashboardStats = getStats();

    return (
        <VelzonLayout>
            <Head title="Dashboard" />
            <div className="p-0">
            
            {/* Page Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#005C99]/10">
                <div>
                    <h4 className="mb-1 text-2xl font-semibold text-[#002C54]">Welcome back, {user?.name || 'User'}!</h4>
                    <p className="text-[#004477]/70/70 m-0">
                        {userRole === 'customer' && "Here's what's happening with your jobs today."}
                        {userRole === 'laborer' && "Here's your work overview and opportunities."}
                        {userRole === 'admin' && "Here's the platform overview and management tools."}
                        {!userRole && "Welcome to Home Master - your home services platform."}
                    </p>
                </div>
                <div className="flex gap-2">
                    {userRole === 'customer' && (
                        <a href="/jobs/jobs/create" className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold bg-[#FFCC00] text-[#002C54] hover:bg-[#FFB300] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition gap-2">
                            <Plus className="h-4 w-4" />
                            Post New Job
                        </a>
                    )}
                    {userRole === 'laborer' && (
                        <a href="/jobs" className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold bg-[#008ACC] text-white hover:bg-[#005C99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition gap-2">
                            <Search className="h-4 w-4" />
                            Find Jobs
                        </a>
                    )}
                    {userRole === 'admin' && (
                        <a href="/admin" className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold bg-[#008ACC] text-white hover:bg-[#005C99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition gap-2">
                            <Settings className="h-4 w-4" />
                            Admin Panel
                        </a>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="flex flex-wrap -mx-3 mb-6">
                {dashboardStats.map((stat, index) => (
                    <div key={index} className="w-full xl:w-1/4 md:w-1/2 px-3 mb-6">
                        <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white transition-all duration-300 hover:shadow-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-grow overflow-hidden">
                                        <p className="uppercase font-medium text-[#004477]/70/70 truncate mb-0 text-sm">
                                            {stat.title}
                                        </p>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <h5 className={`text-sm mb-0 ${
                                            stat.changeType === 'positive' ? 'text-[#33CC88]' : 
                                            stat.changeType === 'negative' ? 'text-[#FF8000]' : 
                                            'text-[#004477]/70/70'
                                        }`}>
                                            {stat.changeType === 'positive' && <ArrowUpRight className="inline-block" />}
                                            {stat.changeType === 'negative' && <ArrowDownRight className="inline-block" />}
                                            {stat.change}
                                        </h5>
                                    </div>
                                </div>
                                <div className="flex items-end justify-between mt-4">
                                    <div>
                                        <h4 className="text-2xl font-semibold mb-4 text-[#002C54]">
                                            {stat.value}
                                        </h4>
                                        <span className="inline-flex items-center px-2 py-1 bg-[#008ACC]/10 text-[#008ACC] text-xs font-medium rounded-full border border-[#008ACC]/20">
                                            <ArrowRightUp className="h-3 w-3 mr-1" />
                                            View details
                                        </span>
                                    </div>
                                    <div className="w-12 h-12 flex-shrink-0">
                                        <span className={`w-full h-full flex items-center justify-center rounded-lg text-lg ${
                                            stat.color === 'primary' ? 'bg-[#008ACC]/10 text-[#008ACC]' :
                                            stat.color === 'success' ? 'bg-[#33CC88]/10 text-[#33CC88]' :
                                            stat.color === 'info' ? 'bg-[#00BBAA]/10 text-[#00BBAA]' :
                                            stat.color === 'warning' ? 'bg-[#FFCC00]/10 text-[#FFCC00]' :
                                            'bg-[#004477]/10 text-[#004477]/70'
                                        }`}>
                                            <stat.icon className="text-[#002C54]" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="flex flex-wrap -mx-3 mb-6">
                <div className="w-full xl:w-2/3 px-3 mb-6">
                    <div className="rounded-2xl shadow-sm border border-[#005C99]/10 bg-white transition-all duration-300 hover:shadow-lg">
                        <div className="p-6 border-b border-[#005C99]/10 bg-[#005C99]/5">
                            <div className="flex items-center">
                                <h5 className="mb-0 flex-grow text-lg font-semibold text-[#002C54]">Recent Activity</h5>
                                <div className="flex-shrink-0">
                                    <div className="relative">
                                        <button className="inline-flex items-center px-3 py-1.5 bg-[#008ACC]/10 text-[#008ACC] text-sm font-medium rounded-lg border border-[#008ACC]/20 cursor-pointer transition-all duration-300 hover:bg-[#008ACC]/20">
                                            ALL
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-wrap -mx-3">
                                <div className="w-full xxl:w-1/4 sm:w-1/2 px-3 mb-4">
                                    <div className="border border-dashed border-[#005C99]/20 rounded-lg p-3">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10">
                                                    <div className="w-full h-full flex items-center justify-center bg-[#008ACC]/10 text-[#008ACC] rounded-lg text-lg">
                                                        <ShoppingCart2 className="h-4 w-4" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow ml-3">
                                                <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Jobs</h6>
                                                <p className="text-[#004477]/70/70 mb-0 text-sm">{stats.active_jobs || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full xxl:w-1/4 sm:w-1/2 px-3 mb-4">
                                    <div className="border border-dashed border-[#005C99]/20 rounded-lg p-3">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10">
                                                    <div className="w-full h-full flex items-center justify-center bg-[#33CC88]/10 text-[#33CC88] rounded-lg text-lg">
                                                        <MoneyDollar className="h-4 w-4" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow ml-3">
                                                <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Earnings</h6>
                                                <p className="text-[#004477]/70/70 mb-0 text-sm">${stats.total_earnings || stats.total_spent || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full xxl:w-1/4 sm:w-1/2 px-3 mb-4">
                                    <div className="border border-dashed border-[#005C99]/20 rounded-lg p-3">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10">
                                                    <div className="w-full h-full flex items-center justify-center bg-[#FFCC00]/10 text-[#FFCC00] rounded-lg text-lg">
                                                        <Refund2 className="h-4 w-4" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow ml-3">
                                                <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Bookings</h6>
                                                <p className="text-[#004477]/70/70 mb-0 text-sm">{stats.completed_bookings || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full xxl:w-1/4 sm:w-1/2 px-3 mb-4">
                                    <div className="border border-dashed border-[#005C99]/20 rounded-lg p-3">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10">
                                                    <div className="w-full h-full flex items-center justify-center bg-[#00BBAA]/10 text-[#00BBAA] rounded-lg text-lg">
                                                        <CustomerService2 className="h-4 w-4" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow ml-3">
                                                <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Rating</h6>
                                                <p className="text-[#004477]/70/70 mb-0 text-sm">{stats.average_rating ? Number(stats.average_rating).toFixed(1) : '0.0'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="w-full xl:w-1/3 px-3 mb-6">
                    <div className="rounded-2xl shadow-sm border border-[#005C99]/10 bg-white transition-all duration-300 hover:shadow-lg">
                        <div className="p-6 border-b border-[#005C99]/10 bg-[#005C99]/5">
                            <div className="flex items-center">
                                <h5 className="mb-0 flex-grow text-lg font-semibold text-[#002C54]">Quick Actions</h5>
                                <div className="flex-shrink-0">
                                    <button className="inline-flex items-center px-3 py-1.5 bg-[#008ACC]/10 text-[#008ACC] text-sm font-medium rounded-lg border border-[#008ACC]/20 cursor-pointer transition-all duration-300 hover:bg-[#008ACC]/20">
                                        More
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                    <div className="w-10 h-10 mr-3">
                                        <div className="w-full h-full flex items-center justify-center bg-[#008ACC]/10 text-[#008ACC] rounded-lg">
                                            <Briefcase className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <div className="flex-grow">
                                        <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Post a Job</h6>
                                        <p className="text-[#004477]/70/70 mb-0 text-sm">Find skilled laborers for your project</p>
                                    </div>
                                    <a href="/jobs/jobs/create" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#FFCC00] text-[#002C54] hover:bg-[#FFB300] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition">Post</a>
                                </div>
                                <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                    <div className="w-10 h-10 mr-3">
                                        <div className="w-full h-full flex items-center justify-center bg-[#00BBAA]/10 text-[#00BBAA] rounded-lg">
                                            <Search className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <div className="flex-grow">
                                        <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Find Jobs</h6>
                                        <p className="text-[#004477]/70/70 mb-0 text-sm">Browse available jobs in your area</p>
                                    </div>
                                    <a href="/jobs" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#008ACC] text-white hover:bg-[#005C99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition">Browse</a>
                                </div>
                                <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                    <div className="w-10 h-10 mr-3">
                                        <div className="w-full h-full flex items-center justify-center bg-[#33CC88]/10 text-[#33CC88] rounded-lg">
                                            <Users className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <div className="flex-grow">
                                        <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Find Laborers</h6>
                                        <p className="text-[#004477]/70/70 mb-0 text-sm">Connect with skilled professionals</p>
                                    </div>
                                    <a href="/laborers" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#66CC66] text-[#002C54] hover:bg-[#33CC88] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] transition">Find</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tables Row */}
            <div className="flex flex-wrap -mx-3 mb-6">
                {/* Recent Jobs/Bookings */}
                <div className="w-full xl:w-1/2 px-3 mb-6">
                    <div className="rounded-2xl shadow-sm border border-[#005C99]/10 bg-white transition-all duration-300 hover:shadow-lg">
                        <div className="p-6 border-b border-[#005C99]/10 bg-[#005C99]/5">
                            <div className="flex items-center">
                                <h5 className="mb-0 flex-grow text-lg font-semibold text-[#002C54]">
                                    {userRole === 'customer' && 'Recent Jobs'}
                                    {userRole === 'laborer' && 'Recent Bookings'}
                                    {userRole === 'admin' && 'Recent Activity'}
                                    {!userRole && 'Recent Jobs'}
                                </h5>
                                <div className="flex-shrink-0">
                                    <a href={userRole === 'customer' ? '/my-jobs' : userRole === 'laborer' ? '/laborer/my-bookings' : '/jobs'} className="inline-flex items-center px-3 py-1.5 bg-[#008ACC]/10 text-[#008ACC] text-sm font-medium rounded-lg border border-[#008ACC]/20 cursor-pointer transition-all duration-300 no-underline hover:bg-[#008ACC]/20">
                                        View All
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-[#005C99]/5">
                                        <tr>
                                            <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Title</th>
                                            <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Status</th>
                                            <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Amount</th>
                                            <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#005C99]/10">
                                        {(userRole === 'customer' ? recentJobs : recentBookings).slice(0, 5).map((item: any, index: number) => (
                                            <tr key={index} className="hover:bg-[#005C99]/5">
                                                <td className="px-4 py-3 text-[#002C54]/90">
                                                    <div className="flex items-center">
                                                        <div className="w-8 h-8 bg-[#008ACC]/10 rounded p-1 mr-2">
                                                            <Briefcase className="h-4 w-4 text-[#008ACC]" />
                                                        </div>
                                                        <div>
                                                            <h6 className="mb-1 text-sm font-semibold text-[#002C54]">
                                                                <a href={`/jobs/${item.id || item.job_id}`} className="text-[#008ACC] no-underline hover:underline">
                                                                    {item.title || item.job?.title || 'Job Title'}
                                                                </a>
                                                            </h6>
                                                            <p className="text-[#004477]/70/70 mb-0 text-xs">
                                                                {item.description ? item.description.substring(0, 50) + '...' : 'No description'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-[#002C54]/90">
                                                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                                        item.status === 'completed' ? 'bg-[#33CC88]/10 text-[#33CC88] border border-[#33CC88]/20' : 
                                                        item.status === 'open' ? 'bg-[#00BBAA]/10 text-[#00BBAA] border border-[#00BBAA]/20' :
                                                        item.status === 'confirmed' ? 'bg-[#FFCC00]/10 text-[#FFCC00] border border-[#E6CC00]/20' :
                                                        'bg-[#004477]/10 text-[#004477]/70 border border-[#004477]/20'
                                                    }`}>
                                                        {item.status || 'Unknown'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-[#002C54]/90">${item.agreed_amount || item.budget || 0}</td>
                                                <td className="px-4 py-3 text-[#002C54]/90">{new Date(item.created_at || item.updated_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                        {((userRole === 'customer' ? recentJobs : recentBookings).length === 0) && (
                                            <tr>
                                                <td colSpan={4} className="px-4 py-8 text-center text-[#004477]/70/70">
                                                    No recent {userRole === 'customer' ? 'jobs' : 'bookings'} found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pending Approvals (Admin) or Recent Activity */}
                <div className="w-full xl:w-1/2 px-3 mb-6">
                    <div className="rounded-2xl shadow-sm border border-[#005C99]/10 bg-white transition-all duration-300 hover:shadow-lg">
                        <div className="p-6 border-b border-[#005C99]/10 bg-[#005C99]/5">
                            <div className="flex items-center">
                                <h5 className="mb-0 flex-grow text-lg font-semibold text-[#002C54]">
                                    {userRole === 'admin' && 'Pending Approvals'}
                                    {userRole !== 'admin' && 'Quick Actions'}
                                </h5>
                                <div className="flex-shrink-0">
                                    {userRole === 'admin' && (
                                        <a href="/admin/laborers" className="inline-flex items-center px-3 py-1.5 bg-[#008ACC]/10 text-[#008ACC] text-sm font-medium rounded-lg border border-[#008ACC]/20 cursor-pointer transition-all duration-300 no-underline hover:bg-[#008ACC]/20">
                                            Manage
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            {userRole === 'admin' ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead className="bg-[#005C99]/5">
                                            <tr>
                                                <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Name</th>
                                                <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Email</th>
                                                <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Status</th>
                                                <th scope="col" className="px-4 py-3 font-semibold text-[#002C54]">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#005C99]/10">
                                            {pendingApprovals.slice(0, 5).map((approval: any, index: number) => (
                                                <tr key={index} className="hover:bg-[#005C99]/5">
                                                    <td className="px-4 py-3 text-[#002C54]/90">
                                                        <div className="flex items-center">
                                                            <div className="w-6 h-6 mr-2">
                                                                <div className="w-full h-full flex items-center justify-center bg-[#008ACC]/10 rounded-full">
                                                                    <Users className="h-4 w-4 text-[#008ACC]" />
                                                                </div>
                                                            </div>
                                                            <span className="text-sm text-[#002C54]">{approval.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-[#002C54]/90">{approval.email}</td>
                                                    <td className="px-4 py-3 text-[#002C54]/90">
                                                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-[#FFCC00]/10 text-[#FFCC00] border border-[#E6CC00]/20">
                                                            {approval.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-[#002C54]/90">
                                                        <div className="flex gap-1">
                                                            <button className="inline-flex items-center justify-center rounded-xl px-2 py-1 text-xs font-semibold bg-[#66CC66] text-[#002C54] hover:bg-[#33CC88] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] transition">Approve</button>
                                                            <button className="inline-flex items-center justify-center rounded-xl px-2 py-1 text-xs font-semibold bg-[#FF8000] text-white hover:bg-[#E67300] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] transition">Reject</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {pendingApprovals.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="px-4 py-8 text-center text-[#004477]/70/70">
                                                        No pending approvals
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="w-10 h-10 mr-3">
                                            <div className="w-full h-full flex items-center justify-center bg-[#008ACC]/10 text-[#008ACC] rounded-lg">
                                                <Briefcase className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow">
                                            <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Post a Job</h6>
                                            <p className="text-[#004477]/70/70 mb-0 text-sm">Find skilled laborers for your home projects</p>
                                        </div>
                                        <a href="/jobs/jobs/create" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#FFCC00] text-[#002C54] hover:bg-[#FFB300] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition">Post</a>
                                    </div>
                                    <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="w-10 h-10 mr-3">
                                            <div className="w-full h-full flex items-center justify-center bg-[#00BBAA]/10 text-[#00BBAA] rounded-lg">
                                                <Search className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow">
                                            <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Find Jobs</h6>
                                            <p className="text-[#004477]/70/70 mb-0 text-sm">Browse available jobs in your area</p>
                                        </div>
                                        <a href="/jobs" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#008ACC] text-white hover:bg-[#005C99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] disabled:opacity-50 transition">Browse</a>
                                    </div>
                                    <div className="flex items-center p-3 border border-[#005C99]/20 rounded-lg">
                                        <div className="w-10 h-10 mr-3">
                                            <div className="w-full h-full flex items-center justify-center bg-[#33CC88]/10 text-[#33CC88] rounded-lg">
                                                <Users className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow">
                                            <h6 className="mb-1 text-sm font-semibold text-[#002C54]">Find Laborers</h6>
                                            <p className="text-[#004477]/70/70 mb-0 text-sm">Connect with skilled professionals</p>
                                        </div>
                                        <a href="/laborers" className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-sm font-semibold bg-[#66CC66] text-[#002C54] hover:bg-[#33CC88] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] transition">Find</a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </VelzonLayout>
    );
}