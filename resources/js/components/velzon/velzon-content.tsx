import { type ReactNode } from 'react';

interface VelzonContentProps {
    children: ReactNode;
}

export function VelzonContent({ children }: VelzonContentProps) {
    return (
        <div className="flex-1 p-6 bg-gradient-to-br from-[#008ACC]/5 via-white to-[#00BBAA]/5">
            <div className="w-full max-w-full">
                {children}
            </div>
        </div>
    );
}
