import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    Briefcase,
    Settings,
    FileText,
    BarChart3,
    Calendar,
    MessageSquare,
    Mail,
    ShoppingCart,
    CreditCard,
    HelpCircle,
    Bell,
    Search,
    Menu,
    X,
    ChevronDown,
    Home,
    Wrench,
    UserCheck,
    Star,
    TrendingUp,
    MapPin,
    DollarSign,
    ClipboardList,
    UserPlus,
    Shield,
    Building,
    Phone,
    Globe,
    Plus
} from 'lucide-react';

interface NavItem {
    title: string;
    href: string;
    icon: any;
    badge?: string;
    children?: NavItem[];
    roles?: string[];
}

const navigationItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Jobs',
        href: '/jobs',
        icon: Briefcase,
        roles: ['laborer', 'admin'], // Only laborers and admins can see Jobs
        children: [
            { title: 'Browse Jobs', href: '/jobs', icon: Search },
            { title: 'My Bids', href: '/my-bids', icon: UserCheck, roles: ['laborer'] },
        ]
    },
    {
        title: 'Laborers',
        href: '/laborers',
        icon: Users,
        roles: ['customer', 'laborer', 'admin'], // Customers, laborers, and admins can see Laborers
        children: [
            { title: 'Find Laborers', href: '/laborers', icon: Search, roles: ['customer', 'admin'] },
            { title: 'Post Job', href: '/jobs/jobs/create', icon: Plus, roles: ['customer'] },
            { title: 'My Jobs', href: '/my-jobs', icon: ClipboardList, roles: ['customer'] },
            { title: 'Service Areas', href: '/service-areas', icon: MapPin, roles: ['laborer'] },
        ]
    },
    {
        title: 'Bookings',
        href: '/bookings',
        icon: Calendar,
        children: [
            { title: 'My Bookings', href: '/customer/my-bookings', icon: Calendar, roles: ['customer'] },
            { title: 'My Bookings', href: '/laborer/my-bookings', icon: Calendar, roles: ['laborer'] },
        ]
    },
    {
        title: 'Profile',
        href: '/profile',
        icon: UserCheck,
    },
    {
        title: 'Notifications',
        href: '/notifications',
        icon: Bell,
    },
    {
        title: 'Admin Panel',
        href: '/admin',
        icon: Shield,
        roles: ['admin'],
        children: [
            { title: 'Dashboard', href: '/admin', icon: LayoutDashboard },
            { title: 'Jobs', href: '/admin/jobs', icon: Briefcase },
            { title: 'Laborers', href: '/admin/laborers', icon: Users },
            { title: 'Bookings', href: '/admin/bookings', icon: Calendar },
            { title: 'Payments', href: '/admin/payments', icon: DollarSign },
            { title: 'Reports', href: '/admin/reports', icon: BarChart3 },
        ]
    },
    {
        title: 'Public Pages',
        href: '/',
        icon: Globe,
        children: [
            { title: 'Home', href: '/', icon: Home },
            { title: 'Services', href: '/services', icon: Wrench },
            { title: 'About', href: '/about', icon: Building },
            { title: 'Contact', href: '/contact', icon: Phone },
        ]
    }
];

export function VelzonSidebar() {
    const [expandedItems, setExpandedItems] = useState<string[]>([]);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const page = usePage();

    // Get user data from page props
    const user = (page.props as any)?.auth?.user;
    const userRole = user?.role?.name;

    const toggleExpanded = (title: string) => {
        setExpandedItems(prev =>
            prev.includes(title)
                ? prev.filter(item => item !== title)
                : [...prev, title]
        );
    };

    const isActive = (href: string) => {
        return page.url === href || page.url.startsWith(href + '/');
    };

    // Filter navigation items based on user role
    const filterNavigationItems = (items: NavItem[]): NavItem[] => {
        return items.filter(item => {
            // If item has roles, check if user role matches
            if (item.roles && item.roles.length > 0) {
                return userRole && item.roles.includes(userRole);
            }

            // If item has children, filter them too
            if (item.children) {
                const filteredChildren = filterNavigationItems(item.children);
                return filteredChildren.length > 0;
            }

            // Show item if no role restrictions
            return true;
        }).map(item => ({
            ...item,
            children: item.children ? filterNavigationItems(item.children) : undefined
        }));
    };

    const filteredNavigationItems = filterNavigationItems(navigationItems);

    return (
        <div className={`fixed top-0 left-0 w-64 h-screen bg-[#002C54] z-50 transition-all duration-300 overflow-y-auto overflow-x-hidden border-r border-[#004477]/30 ${sidebarCollapsed ? 'w-16' : ''}`}>
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#004477]/20 min-h-16 bg-[#004477]/10">
                <div className="flex items-center">
                    <Link href="/dashboard" className="flex items-center gap-3 no-underline">
                        <div className="flex items-center justify-center w-10 h-10 bg-[#008ACC] rounded-lg shadow-lg">
                            <img src="/logo.png" alt="Home Master" className="h-8 w-8" />
                        </div>
                        <div className={`${sidebarCollapsed ? 'hidden' : ''}`}>
                            <span className="text-xl font-bold text-white">Home Master</span>
                        </div>
                    </Link>
                </div>
                <button
                    className="hidden bg-none border-none text-white/80 cursor-pointer p-2 rounded-lg transition-all duration-300 hover:bg-white/10 hover:text-white"
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                >
                    {sidebarCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </button>
            </div>

            {/* Sidebar Content */}
            <div className="p-4">
                <nav className="space-y-1">
                    {filteredNavigationItems.map((item) => (
                        <div key={item.title} className="mb-1">
                            {item.children ? (
                                <>
                                    <button
                                        className={`flex items-center w-full p-3 text-white/70 no-underline rounded-lg transition-all duration-300 text-sm font-medium hover:text-white hover:bg-[#008ACC]/20 ${expandedItems.includes(item.title) ? 'text-white bg-[#008ACC] shadow-lg' : ''}`}
                                        onClick={() => toggleExpanded(item.title)}
                                    >
                                        <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                                        <span className="flex-1 text-left">{item.title}</span>
                                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${expandedItems.includes(item.title) ? 'rotate-180' : ''}`} />
                                    </button>
                                    {expandedItems.includes(item.title) && (
                                        <div className="ml-4 mt-1">
                                            {item.children.map((child) => (
                                                <Link
                                                    key={child.title}
                                                    href={child.href}
                                                    className={`flex items-center p-2 text-white/60 no-underline rounded-lg transition-all duration-300 text-sm mb-0.5 hover:text-white hover:bg-[#008ACC]/15 ${isActive(child.href) ? 'text-white bg-[#008ACC]/30' : ''}`}
                                                >
                                                    <child.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                                                    <span className="flex-1">{child.title}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link
                                    href={item.href}
                                    className={`flex items-center p-3 text-white/70 no-underline rounded-lg transition-all duration-300 text-sm font-medium hover:text-white hover:bg-[#008ACC]/20 ${isActive(item.href) ? 'text-white bg-[#008ACC] shadow-lg' : ''}`}
                                >
                                    <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                                    <span className="flex-1">{item.title}</span>
                                    {item.badge && (
                                        <span className="bg-[#FFCC00] text-[#002C54] text-xs px-2 py-1 rounded-full ml-2 font-semibold">{item.badge}</span>
                                    )}
                                </Link>
                            )}
                        </div>
                    ))}
                </nav>
            </div>

            {/* Sidebar Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#004477]/20 bg-[#004477]/10">
                <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                        {user?.profile_photo ? (
                            <img src={user.profile_photo} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                        ) : (
                            <img src="/logo.png" alt="User" className="h-8 w-8 rounded-full object-cover" />
                        )}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-white text-sm font-medium truncate">{user?.name || 'User'}</span>
                        <span className="text-white/60 text-xs">{userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : 'Member'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
