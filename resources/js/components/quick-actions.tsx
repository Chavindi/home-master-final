import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { 
    Plus, 
    Briefcase, 
    MessageSquare, 
    FileText, 
    ChevronDown,
    Users,
    TrendingUp
} from 'lucide-react';

export function QuickActions() {
    const { auth } = usePage().props;
    const user = auth.user;

    // Customer quick actions
    if (user.role.name === 'customer') {
        return (
            <div className="flex items-center gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild size="sm" className="hidden sm:flex">
                                <Link href={route('jobs.create')}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Post Job
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Post a new job</TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="hidden sm:flex">
                            Quick Actions
                            <ChevronDown className="h-4 w-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                            <Link href={route('jobs.index')} className="flex items-center">
                                <Briefcase className="h-4 w-4 mr-2" />
                                Browse Jobs
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('jobs.my-jobs')} className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                My Jobs
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('bookings.customer.my-bookings')} className="flex items-center">
                                <MessageSquare className="h-4 w-4 mr-2" />
                                My Bookings
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('laborers.search')} className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Find Laborers
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        );
    }

    // Laborer quick actions
    if (user.role.name === 'laborer') {
        return (
            <div className="flex items-center gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild size="sm" className="hidden sm:flex">
                                <Link href={route('jobs.index')}>
                                    <Briefcase className="h-4 w-4 mr-2" />
                                    Browse Jobs
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Find available jobs</TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="hidden sm:flex">
                            Quick Actions
                            <ChevronDown className="h-4 w-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                            <Link href={route('bids.my-bids')} className="flex items-center">
                                <MessageSquare className="h-4 w-4 mr-2" />
                                My Bids
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('bookings.laborer.my-bookings')} className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                My Bookings
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('service-areas')} className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Service Areas
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        );
    }

    // Admin quick actions
    if (user.role.name === 'admin') {
        return (
            <div className="flex items-center gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild size="sm" className="hidden sm:flex">
                                <Link href={route('admin.dashboard')}>
                                    <TrendingUp className="h-4 w-4 mr-2" />
                                    Analytics
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>View analytics</TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="hidden sm:flex">
                            Quick Actions
                            <ChevronDown className="h-4 w-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                            <Link href={route('admin.laborers')} className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Manage Laborers
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('admin.bookings')} className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                View Bookings
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route('admin.payments')} className="flex items-center">
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Payments
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        );
    }

    return null;
}
