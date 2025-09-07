import { Breadcrumbs } from '@/components/breadcrumbs';
import { Icon } from '@/components/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { NavigationMenu, NavigationMenuItem, NavigationMenuList, navigationMenuTriggerStyle } from '@/components/ui/navigation-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { UserMenuContent } from '@/components/user-menu-content';
import { QuickActions } from '@/components/quick-actions';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { 
    BookOpen, 
    Folder, 
    LayoutGrid, 
    Menu, 
    Search,
    Briefcase,
    Calendar,
    MapPin,
    Users,
    FileText,
    BarChart3,
    Plus,
    MessageSquare,
    Award,
    TrendingUp
} from 'lucide-react';
import AppLogo from './app-logo';
import AppLogoIcon from './app-logo-icon';

export function AppHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItem[] }) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const user = auth.user;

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
            href: '/jobs/create',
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
            title: 'Analytics',
            href: '/admin/reports',
            icon: TrendingUp,
        },
    ];

    // Determine which navigation items to show based on user role
    const getNavItems = (): NavItem[] => {
        if (user.role.name === 'admin') {
            return adminNavItems;
        } else if (user.role.name === 'laborer') {
            return laborerNavItems;
        } else {
            return customerNavItems;
        }
    };

    const mainNavItems = getNavItems();

    const rightNavItems: NavItem[] = [
        {
            title: 'Support',
            href: '/contact',
            icon: Folder,
        },
        {
            title: 'Help Center',
            href: '/about',
            icon: BookOpen,
        },
    ];

    const activeItemStyles = 'text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100';

    return (
        <header className="sticky top-0 z-50 flex h-16 w-full shrink-0 items-center gap-2 border-b bg-background px-4">
            <div className="flex items-center gap-2">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button size="icon" variant="ghost" className="-ml-1 h-9 w-9 lg:hidden">
                            <Menu className="h-4 w-4" />
                            <span className="sr-only">Toggle sidebar</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
                        <SheetHeader className="border-b px-6 py-4">
                            <SheetTitle asChild>
                                <Link href="/dashboard" prefetch className="flex items-center space-x-2 no-underline">
                                    <AppLogoIcon />
                                    <span className="font-bold">Home Master</span>
                                </Link>
                            </SheetTitle>
                        </SheetHeader>
                        <div className="flex-1 overflow-auto">
                            {/* Mobile navigation content would go here */}
                        </div>
                    </SheetContent>
                </Sheet>

                <Link href="/dashboard" prefetch className="flex items-center space-x-2 no-underline">
                    <AppLogo />
                </Link>

                {/* Desktop Navigation */}
                <div className="ml-6 hidden h-full items-center space-x-6 lg:flex">
                    <NavigationMenu className="flex h-full items-stretch">
                        <NavigationMenuList className="flex h-full items-stretch space-x-2">
                            {mainNavItems.map((item, index) => (
                                <NavigationMenuItem key={index} className="relative flex h-full items-center">
                                    <Link
                                        href={item.href}
                                        className={cn(
                                            navigationMenuTriggerStyle(),
                                            page.url === item.href && activeItemStyles,
                                            'h-9 cursor-pointer px-3 no-underline',
                                        )}
                                    >
                                        {item.icon && <Icon iconNode={item.icon} className="mr-2 h-4 w-4" />}
                                        {item.title}
                                    </Link>
                                    {page.url === item.href && (
                                        <div className="absolute bottom-0 left-0 h-0.5 w-full translate-y-px bg-black dark:bg-white"></div>
                                    )}
                                </NavigationMenuItem>
                            ))}
                        </NavigationMenuList>
                    </NavigationMenu>
                </div>
            </div>

            <div className="ml-auto flex items-center space-x-2">
                {/* Quick Actions */}
                <QuickActions />
                
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-9 w-9">
                                <Search className="h-4 w-4" />
                                <span className="sr-only">Search</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Search</TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" className="h-9 w-9">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={page.props.auth.user.avatar} alt={page.props.auth.user.name} />
                                <AvatarFallback>{useInitials(page.props.auth.user.name)}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <UserMenuContent user={page.props.auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
