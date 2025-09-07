import { SidebarProvider } from '@/components/ui/sidebar';
import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import UniversalChatbot from '@/components/UniversalChatbot';
import { ChatbotProvider } from '@/contexts/ChatbotContext';

interface AppShellProps {
    children: React.ReactNode;
    variant?: 'header' | 'sidebar';
}

export function AppShell({ children, variant = 'header' }: AppShellProps) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <ChatbotProvider>
                <div className="flex min-h-screen w-full flex-col">
                    {children}
                    <UniversalChatbot 
                        variant="fixed" 
                        position="bottom-right" 
                        size="md" 
                        contextAware={true}
                    />
                </div>
            </ChatbotProvider>
        );
    }

    return (
        <ChatbotProvider>
            <SidebarProvider defaultOpen={isOpen}>
                {children}
                <UniversalChatbot 
                    variant="fixed" 
                    position="bottom-right" 
                    size="md" 
                    contextAware={true}
                />
            </SidebarProvider>
        </ChatbotProvider>
    );
}
