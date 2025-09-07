import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Folder,
    LayoutGrid,
    Briefcase,
    Calendar,
    MapPin,
    Users,
    Settings,
    Bell,
    FileText,
    BarChart3,
    Shield,
    Plus,
    MessageSquare,
    Award,
    TrendingUp,
    Crown,
    Sparkles,
    Gem,
    Star
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage().props;
    const user = auth.user;

    // Add loading state check
    if (!user) {
        // Return a minimal sidebar while user data is loading
        return (
            <Sidebar collapsible="icon" variant="inset">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild>
                                <Link href="/dashboard" prefetch>
                                    <AppLogo />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    {/* Show loading state or minimal navigation */}
                </SidebarContent>
            </Sidebar>
        );
    }

    // Common navigation items for all users
    const commonNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
            icon: LayoutGrid,
        },
    ];

    // Customer-specific navigation items
    const customerNavItems: NavItem[] = [
        ...commonNavItems,
        {
            title: 'Post a Job',
            href: '/jobs/jobs/create',
            icon: Plus,
        },
        {
            title: 'Browse Jobs',
            href: '/jobs',
            icon: Briefcase,
        },
        {
            title: 'My Jobs',
            href: '/my-jobs',
            icon: FileText,
        },
        {
            title: 'My Bookings',
            href: route('bookings.customer.my-bookings'),
            icon: Calendar,
        },
        {
            title: 'Find Laborers',
            href: '/laborers/search',
            icon: Users,
        },
    ];

    // Laborer-specific navigation items
    const laborerNavItems: NavItem[] = [
        ...commonNavItems,
        {
            title: 'Available Jobs',
            href: '/jobs',
            icon: Briefcase,
        },
        {
            title: 'My Bids',
            href: '/my-bids',
            icon: MessageSquare,
        },
        {
            title: 'My Bookings',
            href: route('bookings.laborer.my-bookings'),
            icon: Calendar,
        },
        {
            title: 'Service Areas',
            href: '/service-areas',
            icon: MapPin,
        },
        {
            title: 'My Profile',
            href: '/profile',
            icon: Award,
        },
    ];

    // Admin-specific navigation items
    const adminNavItems: NavItem[] = [
        {
            title: 'Admin Dashboard',
            href: '/admin',
            icon: LayoutGrid,
        },
        {
            title: 'Manage Jobs',
            href: '/admin/jobs',
            icon: Briefcase,
        },
        {
            title: 'Manage Laborers',
            href: '/admin/laborers',
            icon: Users,
        },
        {
            title: 'View Bookings',
            href: '/admin/bookings',
            icon: Calendar,
        },
        {
            title: 'Payments',
            href: '/admin/payments',
            icon: BarChart3,
        },
        {
            title: 'Analytics',
            href: '/admin/reports',
            icon: TrendingUp,
        },
    ];

    // Determine which navigation items to show based on user role
    const getNavItems = (): NavItem[] => {
        // Add null checks to prevent errors when user or user.role is undefined
        if (!user || !user.role) {
            // Return common items as fallback when user role is not available
            return commonNavItems;
        }

        if (user.role.name === 'admin') {
            return adminNavItems;
        } else if (user.role.name === 'laborer') {
            return laborerNavItems;
        } else {
            return customerNavItems;
        }
    };

    const mainNavItems = getNavItems();

    const footerNavItems: NavItem[] = [

    ];

    return (
        <Sidebar collapsible="icon" variant="inset" className="bg-gradient-to-b from-blue-900 via-blue-700 to-indigo-900 border-r border-gray-300/30 shadow-2xl">
            <SidebarHeader className="border-b border-gray-300/30 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 backdrop-blur-sm">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="hover:bg-blue-50/20 transition-all duration-300 group">
                            <Link href="/dashboard" prefetch className="flex items-center gap-3 p-4">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg blur-sm opacity-60 group-hover:opacity-80 transition-opacity"></div>
                                    <div className="relative bg-yellow-50 p-2 rounded-lg shadow-lg">
                                        <img src="/logo.png" alt="Home Master" className="h-6 w-6 object-contain" />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-yellow-50 font-bold text-lg">Home Master</span>
                                    <span className="text-gray-300 text-xs">Service Platform</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="bg-gradient-to-b from-gray-700/80 to-blue-900/90">
                <div className="relative">
                    {/* Luxury background pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-8 left-4">
                            <Sparkles className="h-4 w-4 text-yellow-300" />
                        </div>
                        <div className="absolute top-16 right-6">
                            <Star className="h-3 w-3 text-yellow-500" />
                        </div>
                        <div className="absolute top-32 left-6">
                            <Gem className="h-3 w-3 text-cyan-400" />
                        </div>
                        <div className="absolute top-48 right-4">
                            <Crown className="h-3 w-3 text-yellow-600" />
                        </div>
                        <div className="absolute top-64 left-8">
                            <Sparkles className="h-2 w-2 text-yellow-400" />
                        </div>
                        <div className="absolute top-80 right-8">
                            <Star className="h-2 w-2 text-sky-400" />
                        </div>
                    </div>
                    <NavMain items={mainNavItems} />
                </div>
            </SidebarContent>

            <SidebarFooter className="border-t border-gray-300/30 bg-gradient-to-r from-gray-700/80 to-blue-900/90 backdrop-blur-sm">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
