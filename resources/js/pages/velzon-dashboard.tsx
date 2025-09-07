import { usePage } from '@inertiajs/react';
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
    MapPin
} from 'lucide-react';

export default function VelzonDashboard() {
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
                    value: stats.average_rating ? Number(stats.average_rating).toFixed(1) : "0.0",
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

    const recentOrders = [
        {
            id: "#VZ2112",
            customer: "Alex Smith",
            product: "Clothes",
            amount: "$109.00",
            vendor: "Zoetic Fashion",
            status: "Paid",
            rating: "5.0(61 votes)"
        },
        {
            id: "#VZ2111",
            customer: "Jansh Brown",
            product: "Kitchen Storage",
            amount: "$149.00",
            vendor: "Micro Design",
            status: "Pending",
            rating: "4.5(61 votes)"
        },
        {
            id: "#VZ2109",
            customer: "Ayaan Bowen",
            product: "Bike Accessories",
            amount: "$215.00",
            vendor: "Nesta Technologies",
            status: "Paid",
            rating: "4.9(89 votes)"
        },
        {
            id: "#VZ2108",
            customer: "Prezy Mark",
            product: "Furniture",
            amount: "$199.00",
            vendor: "Syntyce Solutions",
            status: "Unpaid",
            rating: "4.3(47 votes)"
        },
        {
            id: "#VZ2107",
            customer: "Vihan Hudda",
            product: "Bags and Wallets",
            amount: "$330.00",
            vendor: "iTest Factory",
            status: "Paid",
            rating: "4.7(161 votes)"
        }
    ];

    const bestSellingProducts = [
        {
            name: "Branded T-Shirts",
            date: "24 Apr 2021",
            price: "$29.00",
            orders: 62,
            stock: 510,
            amount: "$1,798",
            image: "/assets/images/products/img-1.png"
        },
        {
            name: "Bentwood Chair",
            date: "19 Mar 2021",
            price: "$85.20",
            orders: 35,
            stock: 0,
            amount: "$2982",
            image: "/assets/images/products/img-2.png"
        },
        {
            name: "Borosil Paper Cup",
            date: "01 Mar 2021",
            price: "$14.00",
            orders: 80,
            stock: 749,
            amount: "$1120",
            image: "/assets/images/products/img-3.png"
        },
        {
            name: "One Seater Sofa",
            date: "11 Feb 2021",
            price: "$127.50",
            orders: 56,
            stock: 0,
            amount: "$7140",
            image: "/assets/images/products/img-4.png"
        },
        {
            name: "Stillbird Helmet",
            date: "17 Jan 2021",
            price: "$54",
            orders: 74,
            stock: 805,
            amount: "$3996",
            image: "/assets/images/products/img-5.png"
        }
    ];

    return (
        <div className="velzon-dashboard">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title">
                    <h4>Welcome back, {user?.name || 'User'}!</h4>
                    <p className="text-muted">
                        {userRole === 'customer' && "Here's what's happening with your jobs today."}
                        {userRole === 'laborer' && "Here's your work overview and opportunities."}
                        {userRole === 'admin' && "Here's the platform overview and management tools."}
                        {!userRole && "Welcome to Home Master - your home services platform."}
                    </p>
                </div>
                <div className="page-header-actions">
                    {userRole === 'customer' && (
                        <a href="/jobs/create" className="btn btn-primary">
                            <i className="ri-add-line me-1"></i>
                            Post New Job
                        </a>
                    )}
                    {userRole === 'laborer' && (
                        <a href="/jobs" className="btn btn-primary">
                            <i className="ri-search-line me-1"></i>
                            Find Jobs
                        </a>
                    )}
                    {userRole === 'admin' && (
                        <a href="/admin" className="btn btn-primary">
                            <i className="ri-settings-line me-1"></i>
                            Admin Panel
                        </a>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="row">
                {dashboardStats.map((stat, index) => (
                    <div key={index} className="col-xl-3 col-md-6">
                        <div className={`card card-animate velzon-card velzon-card-${stat.color}`}>
                            <div className="card-body">
                                <div className="d-flex align-items-center">
                                    <div className="flex-grow-1 overflow-hidden">
                                        <p className="text-uppercase fw-medium text-muted text-truncate mb-0">
                                            {stat.title}
                                        </p>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <h5 className={`text-${stat.changeType === 'positive' ? 'success' : stat.changeType === 'negative' ? 'danger' : 'muted'} fs-14 mb-0`}>
                                            {stat.changeType === 'positive' && <ArrowUpRight className="inline-block" />}
                                            {stat.changeType === 'negative' && <ArrowDownRight className="inline-block" />}
                                            {stat.change}
                                        </h5>
                                    </div>
                                </div>
                                <div className="d-flex align-items-end justify-content-between mt-4">
                                    <div>
                                        <h4 className="fs-22 fw-semibold ff-secondary mb-4">
                                            {stat.value}
                                        </h4>
                                        <span className="badge bg-info-subtle text-info">
                                            <i className="ri-arrow-right-up-line me-1 align-middle"></i>
                                            View net earnings
                                        </span>
                                    </div>
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className={`avatar-title bg-${stat.color}-subtle rounded fs-3`}>
                                            <stat.icon className="text-primary" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="row">
                <div className="col-xl-8">
                    <div className="card velzon-card">
                        <div className="card-header">
                            <div className="d-flex align-items-center">
                                <h5 className="card-title mb-0 flex-grow-1">Revenue</h5>
                                <div className="flex-shrink-0">
                                    <div className="dropdown">
                                        <button className="btn btn-soft-secondary btn-sm dropdown-toggle" type="button">
                                            ALL
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            <div className="row g-3">
                                <div className="col-xxl-3 col-sm-6">
                                    <div className="border rounded border-dashed p-3">
                                        <div className="d-flex align-items-center">
                                            <div className="flex-shrink-0">
                                                <div className="avatar-sm">
                                                    <div className="avatar-title bg-light text-primary rounded fs-3">
                                                        <i className="ri-shopping-cart-2-line"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow-1 ms-3">
                                                <h6 className="mb-1">Orders</h6>
                                                <p className="text-muted mb-0">0</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-xxl-3 col-sm-6">
                                    <div className="border rounded border-dashed p-3">
                                        <div className="d-flex align-items-center">
                                            <div className="flex-shrink-0">
                                                <div className="avatar-sm">
                                                    <div className="avatar-title bg-light text-success rounded fs-3">
                                                        <i className="ri-money-dollar-circle-line"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow-1 ms-3">
                                                <h6 className="mb-1">Earnings</h6>
                                                <p className="text-muted mb-0">$0k</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-xxl-3 col-sm-6">
                                    <div className="border rounded border-dashed p-3">
                                        <div className="d-flex align-items-center">
                                            <div className="flex-shrink-0">
                                                <div className="avatar-sm">
                                                    <div className="avatar-title bg-light text-warning rounded fs-3">
                                                        <i className="ri-refund-2-line"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow-1 ms-3">
                                                <h6 className="mb-1">Refunds</h6>
                                                <p className="text-muted mb-0">0</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-xxl-3 col-sm-6">
                                    <div className="border rounded border-dashed p-3">
                                        <div className="d-flex align-items-center">
                                            <div className="flex-shrink-0">
                                                <div className="avatar-sm">
                                                    <div className="avatar-title bg-light text-info rounded fs-3">
                                                        <i className="ri-customer-service-2-line"></i>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow-1 ms-3">
                                                <h6 className="mb-1">Conversation Ratio</h6>
                                                <p className="text-muted mb-0">0%</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-xl-4">
                    <div className="card velzon-card">
                        <div className="card-header">
                            <div className="d-flex align-items-center">
                                <h5 className="card-title mb-0 flex-grow-1">Sales by Locations</h5>
                                <div className="flex-shrink-0">
                                    <button className="btn btn-soft-secondary btn-sm">
                                        Export Report
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            <div className="vstack gap-3">
                                <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0">
                                        <div className="avatar-sm">
                                            <div className="avatar-title bg-light text-primary rounded fs-3">
                                                <i className="ri-map-pin-line"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <h6 className="mb-1">Canada</h6>
                                        <div className="progress progress-sm">
                                            <div className="progress-bar" style={{width: '75%'}}></div>
                                        </div>
                                        <p className="text-muted mb-0">75%</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0">
                                        <div className="avatar-sm">
                                            <div className="avatar-title bg-light text-success rounded fs-3">
                                                <i className="ri-map-pin-line"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <h6 className="mb-1">Greenland</h6>
                                        <div className="progress progress-sm">
                                            <div className="progress-bar bg-success" style={{width: '47%'}}></div>
                                        </div>
                                        <p className="text-muted mb-0">47%</p>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0">
                                        <div className="avatar-sm">
                                            <div className="avatar-title bg-light text-warning rounded fs-3">
                                                <i className="ri-map-pin-line"></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                        <h6 className="mb-1">Russia</h6>
                                        <div className="progress progress-sm">
                                            <div className="progress-bar bg-warning" style={{width: '82%'}}></div>
                                        </div>
                                        <p className="text-muted mb-0">82%</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tables Row */}
            <div className="row">
                {/* Recent Jobs/Bookings */}
                <div className="col-xl-6">
                    <div className="card velzon-card">
                        <div className="card-header">
                            <div className="d-flex align-items-center">
                                <h5 className="card-title mb-0 flex-grow-1">
                                    {userRole === 'customer' && 'Recent Jobs'}
                                    {userRole === 'laborer' && 'Recent Bookings'}
                                    {userRole === 'admin' && 'Recent Activity'}
                                    {!userRole && 'Recent Jobs'}
                                </h5>
                                <div className="flex-shrink-0">
                                    <a href={userRole === 'customer' ? '/my-jobs' : userRole === 'laborer' ? '/laborer/my-bookings' : '/jobs'} className="btn btn-soft-secondary btn-sm">
                                        View All
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-borderless table-nowrap align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th scope="col">Title</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Amount</th>
                                            <th scope="col">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(userRole === 'customer' ? recentJobs : recentBookings).slice(0, 5).map((item: any, index: number) => (
                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="avatar-sm bg-light rounded p-1 me-2">
                                                            <Briefcase className="h-4 w-4 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h6 className="mb-1">
                                                                <a href={`/jobs/${item.id || item.job_id}`} className="link-primary">
                                                                    {item.title || item.job?.title || 'Job Title'}
                                                                </a>
                                                            </h6>
                                                            <p className="text-muted mb-0">
                                                                {item.description ? item.description.substring(0, 50) + '...' : 'No description'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`badge ${
                                                        item.status === 'completed' ? 'bg-success-subtle text-success' : 
                                                        item.status === 'open' ? 'bg-info-subtle text-info' :
                                                        item.status === 'confirmed' ? 'bg-warning-subtle text-warning' :
                                                        'bg-secondary-subtle text-secondary'
                                                    }`}>
                                                        {item.status || 'Unknown'}
                                                    </span>
                                                </td>
                                                <td>${item.agreed_amount || item.budget || 0}</td>
                                                <td>{new Date(item.created_at || item.updated_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                        {((userRole === 'customer' ? recentJobs : recentBookings).length === 0) && (
                                            <tr>
                                                <td colSpan={4} className="text-center text-muted py-4">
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
                <div className="col-xl-6">
                    <div className="card velzon-card">
                        <div className="card-header">
                            <div className="d-flex align-items-center">
                                <h5 className="card-title mb-0 flex-grow-1">
                                    {userRole === 'admin' && 'Pending Approvals'}
                                    {userRole !== 'admin' && 'Quick Actions'}
                                </h5>
                                <div className="flex-shrink-0">
                                    {userRole === 'admin' && (
                                        <a href="/admin/laborers" className="btn btn-soft-secondary btn-sm">
                                            Manage
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            {userRole === 'admin' ? (
                                <div className="table-responsive">
                                    <table className="table table-borderless table-nowrap align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th scope="col">Name</th>
                                                <th scope="col">Email</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pendingApprovals.slice(0, 5).map((approval: any, index: number) => (
                                                <tr key={index}>
                                                    <td>
                                                        <div className="d-flex align-items-center">
                                                            <div className="avatar-xs me-2">
                                                                <div className="avatar-title bg-light rounded-circle">
                                                                    <Users className="h-4 w-4" />
                                                                </div>
                                                            </div>
                                                            <span>{approval.name}</span>
                                                        </div>
                                                    </td>
                                                    <td>{approval.email}</td>
                                                    <td>
                                                        <span className="badge bg-warning-subtle text-warning">
                                                            {approval.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex gap-1">
                                                            <button className="btn btn-sm btn-success">Approve</button>
                                                            <button className="btn btn-sm btn-danger">Reject</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {pendingApprovals.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="text-center text-muted py-4">
                                                        No pending approvals
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="vstack gap-3">
                                    <div className="d-flex align-items-center p-3 border rounded">
                                        <div className="avatar-sm me-3">
                                            <div className="avatar-title bg-primary-subtle text-primary rounded">
                                                <Briefcase className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-1">Post a Job</h6>
                                            <p className="text-muted mb-0">Find skilled laborers for your home projects</p>
                                        </div>
                                        <a href="/jobs/create" className="btn btn-sm btn-primary">Post</a>
                                    </div>
                                    <div className="d-flex align-items-center p-3 border rounded">
                                        <div className="avatar-sm me-3">
                                            <div className="avatar-title bg-info-subtle text-info rounded">
                                                <Search className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-1">Find Jobs</h6>
                                            <p className="text-muted mb-0">Browse available jobs in your area</p>
                                        </div>
                                        <a href="/jobs" className="btn btn-sm btn-info">Browse</a>
                                    </div>
                                    <div className="d-flex align-items-center p-3 border rounded">
                                        <div className="avatar-sm me-3">
                                            <div className="avatar-title bg-success-subtle text-success rounded">
                                                <Users className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-1">Find Laborers</h6>
                                            <p className="text-muted mb-0">Connect with skilled professionals</p>
                                        </div>
                                        <a href="/laborers" className="btn btn-sm btn-success">Find</a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
