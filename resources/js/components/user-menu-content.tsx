import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type User } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Settings, Bell, User as UserIcon, Shield, Briefcase, Plus, MessageSquare, FileText } from 'lucide-react';

interface UserMenuContentProps {
    user: User;
}

export function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    // Role-based quick actions
    const getQuickActions = () => {
        if (user.role.name === 'customer') {
            return (
                <>
                    <DropdownMenuItem asChild>
                        <Link className="block w-full no-underline" href={route('jobs.create')} as="button" prefetch onClick={cleanup}>
                            <Plus className="mr-2" />
                            Post New Job
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link className="block w-full no-underline" href={route('jobs.my-jobs')} as="button" prefetch onClick={cleanup}>
                            <FileText className="mr-2" />
                            My Jobs
                        </Link>
                    </DropdownMenuItem>
                </>
            );
        } else if (user.role.name === 'laborer') {
            return (
                <>
                    <DropdownMenuItem asChild>
                        <Link className="block w-full no-underline" href={route('jobs.index')} as="button" prefetch onClick={cleanup}>
                            <Briefcase className="mr-2" />
                            Browse Jobs
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link className="block w-full no-underline" href={route('bids.my-bids')} as="button" prefetch onClick={cleanup}>
                            <MessageSquare className="mr-2" />
                            My Bids
                        </Link>
                    </DropdownMenuItem>
                </>
            );
        }
        return null;
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* Quick Actions */}
            {getQuickActions() && (
                <>
                    <DropdownMenuGroup>
                        {getQuickActions()}
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                </>
            )}
            
            <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                    <Link className="block w-full no-underline" href={route('profile.edit')} as="button" prefetch onClick={cleanup}>
                        <UserIcon className="mr-2" />
                        Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link className="block w-full no-underline" href={route('settings.profile')} as="button" prefetch onClick={cleanup}>
                        <Settings className="mr-2" />
                        Settings
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link className="block w-full no-underline" href={route('notifications')} as="button" prefetch onClick={cleanup}>
                        <Bell className="mr-2" />
                        Notifications
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link className="block w-full no-underline" method="post" href={route('logout')} as="button" onClick={handleLogout}>
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
