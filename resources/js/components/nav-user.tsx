import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { ChevronsUpDown, Crown, Sparkles } from 'lucide-react';

export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    // Add null check for user
    if (!auth.user) {
        return null; // Don't render user menu if user is not available
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton 
                            size="lg" 
                            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-gray-700/50 to-blue-900/50 hover:from-gray-700/70 hover:to-blue-900/70 border border-gray-300/30 hover:border-gray-300/50 transition-all duration-300 data-[state=open]:from-blue-600/50 data-[state=open]:to-blue-500/50 data-[state=open]:border-blue-600/50"
                        >
                            <div className="flex items-center gap-3 p-2">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full blur-sm opacity-60 group-hover:opacity-80 transition-opacity"></div>
                                    <div className="relative bg-yellow-50 p-1.5 rounded-full shadow-lg">
                                        <img src="/logo.png" alt="Home Master" className="h-4 w-4 object-contain" />
                                    </div>
                                </div>
                                <div className="flex flex-col items-start min-w-0 flex-1">
                                    <span className="text-yellow-50 font-semibold text-sm truncate">
                                        {auth.user.name || 'Home Master User'}
                                    </span>
                                    <span className="text-gray-300 text-xs flex items-center gap-1">
                                        <Sparkles className="h-3 w-3 text-cyan-400" />
                                        Home Master
                                    </span>
                                </div>
                                <ChevronsUpDown className="ml-auto size-4 text-gray-300 group-hover:text-yellow-50 transition-colors" />
                            </div>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-xl bg-gray-700/95 backdrop-blur-sm border border-gray-300/50 shadow-2xl"
                        align="end"
                        side={isMobile ? 'bottom' : state === 'collapsed' ? 'left' : 'bottom'}
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
