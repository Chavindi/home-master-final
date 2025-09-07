import VelzonLayout from '@/layouts/velzon-layout';
import { type BreadcrumbItem } from '@/types';
import { type ReactNode } from 'react';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => (
    <VelzonLayout breadcrumbs={breadcrumbs} {...props}>
        {children}
    </VelzonLayout>
);
