import { type ReactNode } from 'react';
import { VelzonSidebar } from '@/components/velzon/velzon-sidebar';
import { VelzonHeader } from '@/components/velzon/velzon-header';
import { VelzonContent } from '@/components/velzon/velzon-content';

interface VelzonLayoutProps {
    children: ReactNode;
    breadcrumbs?: any[];
}

export default function VelzonLayout({ children, breadcrumbs = [] }: VelzonLayoutProps) {
    return (
        <div 
            className="flex min-h-screen bg-gradient-to-br from-[#008ACC]/5 via-white to-[#00BBAA]/5" 
            data-layout="vertical" 
            data-topbar="light" 
            data-sidebar="dark" 
            data-sidebar-size="lg"
        >
            {/* Velzon Sidebar */}
            <VelzonSidebar />
            
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col ml-64 transition-all duration-300">
                {/* Velzon Header */}
                <VelzonHeader breadcrumbs={breadcrumbs} />
                
                {/* Page Content */}
                <VelzonContent>
                    {children}
                </VelzonContent>
            </div>
        </div>
    );
}
