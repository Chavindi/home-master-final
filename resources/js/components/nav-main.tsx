import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    return (
        <SidebarGroup className="px-3 py-4">
            <SidebarGroupLabel className="text-gray-300 text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
                <Sparkles className="h-3 w-3 text-cyan-400" />
                Home Master
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-1">
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                            asChild 
                            isActive={page.url.startsWith(item.href)} 
                            tooltip={{ children: item.title }}
                            className={`
                                group relative overflow-hidden rounded-xl transition-all duration-300
                                ${page.url.startsWith(item.href) 
                                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-yellow-50 shadow-lg shadow-blue-600/25' 
                                    : 'text-gray-300 hover:text-yellow-50 hover:bg-blue-50/10'
                                }
                            `}
                        >
                            <Link href={item.href} prefetch className="flex items-center gap-3 px-4 py-3 no-underline">
                                {item.icon && (
                                    <div className={`
                                        p-1.5 rounded-lg transition-all duration-300
                                        ${page.url.startsWith(item.href) 
                                            ? 'bg-yellow-50/20' 
                                            : 'bg-gray-700/50 group-hover:bg-blue-50/10'
                                        }
                                    `}>
                                        <item.icon className="h-4 w-4" />
                                    </div>
                                )}
                                <span className="font-medium">{item.title}</span>
                                {page.url.startsWith(item.href) && (
                                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                        <div className="w-2 h-2 bg-yellow-300 rounded-full opacity-80"></div>
                                    </div>
                                )}
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
