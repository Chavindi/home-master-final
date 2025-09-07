import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { ChevronRight, Home, Briefcase, Plus, FileText, MessageSquare, Users, MapPin, Award, TrendingUp } from 'lucide-react';

export function Breadcrumbs({ breadcrumbs }: { breadcrumbs: BreadcrumbItemType[] }) {
    const { url } = usePage();
    
    // Auto-generate breadcrumbs based on current URL if no items provided
    const generateBreadcrumbs = (): BreadcrumbItemType[] => {
        const pathSegments = url.split('/').filter(Boolean);
        const breadcrumbs: BreadcrumbItemType[] = [];
        
        let currentPath = '';
        
        pathSegments.forEach((segment, index) => {
            currentPath += `/${segment}`;
            
            // Map segments to readable titles
            let title = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
            
            // Add icons for specific sections
            let icon = null;
            if (segment === 'jobs') {
                icon = Briefcase;
                title = 'Jobs';
            } else if (segment === 'create') {
                icon = Plus;
                title = 'Post Job';
            } else if (segment === 'my-jobs') {
                icon = FileText;
                title = 'My Jobs';
            } else if (segment === 'my-bids') {
                icon = MessageSquare;
                title = 'My Bids';
            } else if (segment === 'laborers') {
                icon = Users;
                title = 'Laborers';
            } else if (segment === 'service-areas') {
                icon = MapPin;
                title = 'Service Areas';
            } else if (segment === 'profile') {
                icon = Award;
                title = 'Profile';
            } else if (segment === 'admin') {
                icon = TrendingUp;
                title = 'Admin';
            }
            
            breadcrumbs.push({
                title,
                href: currentPath,
                icon
            });
        });
        
        return breadcrumbs;
    };
    
    const breadcrumbItems = breadcrumbs.length > 0 ? breadcrumbs : generateBreadcrumbs();

    return (
        <>
            {breadcrumbItems.length > 0 && (
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                                <Link href="/dashboard" className="flex items-center gap-1 no-underline">
                                    <Home className="h-4 w-4" />
                                    <span className="hidden sm:inline">Dashboard</span>
                                </Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator>
                            <ChevronRight className="h-4 w-4" />
                        </BreadcrumbSeparator>
                        {breadcrumbItems.map((item, index) => {
                            const isLast = index === breadcrumbItems.length - 1;
                            return (
                                <Fragment key={index}>
                                    <BreadcrumbItem>
                                        {isLast ? (
                                            <BreadcrumbPage className="flex items-center gap-1">
                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                {item.title}
                                            </BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink asChild>
                                                <Link href={item.href} className="flex items-center gap-1 no-underline">
                                                    {item.icon && <item.icon className="h-4 w-4" />}
                                                    {item.title}
                                                </Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                    {!isLast && (
                                        <BreadcrumbSeparator>
                                            <ChevronRight className="h-4 w-4" />
                                        </BreadcrumbSeparator>
                                    )}
                                </Fragment>
                            );
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            )}
        </>
    );
}
