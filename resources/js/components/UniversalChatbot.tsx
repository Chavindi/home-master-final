import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
    MessageCircle, 
    X, 
    Send, 
    Bot, 
    User, 
    ChevronDown, 
    ChevronUp, 
    Minimize2,
    Maximize2,
    HelpCircle,
    Home,
    Briefcase,
    Users,
    Settings,
    Phone,
    Lightbulb,
    Heart,
    Smile
} from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { useChatbot } from '../contexts/ChatbotContext';

interface UniversalChatbotProps {
    className?: string;
    variant?: 'fixed' | 'inline' | 'sidebar';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    enableDrag?: boolean;
    showMinimized?: boolean;
    contextAware?: boolean;
}

interface QuickAction {
    icon: React.ComponentType<{ className?: string }>;
    text: string;
    action: string;
    description: string;
    userTypes: string[];
}

export default function UniversalChatbot({ 
    className = '', 
    variant = 'fixed',
    size = 'md',
    position = 'bottom-right',
    enableDrag = false,
    showMinimized = false,
    contextAware = true
}: UniversalChatbotProps) {
    const { state, addMessage, setOpen, setLoading, navigateWithChatbot } = useChatbot();
    const [inputMessage, setInputMessage] = useState('');
    const [isMinimized, setIsMinimized] = useState(showMinimized);
    const [isMaximized, setIsMaximized] = useState(false);
    const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatbotRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ startX: number; startY: number; elementX: number; elementY: number }>({
        startX: 0, startY: 0, elementX: 0, elementY: 0
    });

    const page = usePage();
    const currentUrl = page.url;
    const user = (page.props as any).auth?.user;
    const userRole = user?.role?.name || 'guest';

    // Context-aware quick actions based on user type and current page
    const getContextualQuickActions = (): QuickAction[] => {
        const allActions: QuickAction[] = [
            // Universal actions
            {
                icon: HelpCircle,
                text: 'Get Help',
                action: 'I need help with this page',
                description: 'Get assistance with the current page',
                userTypes: ['guest', 'customer', 'laborer', 'admin']
            },
            {
                icon: Home,
                text: 'Go Home',
                action: 'Take me to the homepage',
                description: 'Navigate to the main page',
                userTypes: ['guest', 'customer', 'laborer', 'admin']
            },
            
            // Guest actions
            {
                icon: Users,
                text: 'Sign Up',
                action: 'Help me register as a new user',
                description: 'Get help with registration',
                userTypes: ['guest']
            },
            {
                icon: Briefcase,
                text: 'Find Services',
                action: 'I need to find a service provider',
                description: 'Browse available services',
                userTypes: ['guest', 'customer']
            },
            
            // Customer actions
            {
                icon: Briefcase,
                text: 'Post Job',
                action: 'Help me post a new job',
                description: 'Create a new job posting',
                userTypes: ['customer']
            },
            {
                icon: Users,
                text: 'Find Workers',
                action: 'Help me find workers in my area',
                description: 'Search for available laborers',
                userTypes: ['customer']
            },
            
            // Laborer actions
            {
                icon: Briefcase,
                text: 'Find Jobs',
                action: 'Show me available jobs in my area',
                description: 'Browse job opportunities',
                userTypes: ['laborer']
            },
            {
                icon: Users,
                text: 'My Bids',
                action: 'Show me my submitted bids',
                description: 'View bid status',
                userTypes: ['laborer']
            },
            
            // Admin actions
            {
                icon: Settings,
                text: 'Admin Panel',
                action: 'Help me manage the platform',
                description: 'Access admin functions',
                userTypes: ['admin']
            },
            {
                icon: Users,
                text: 'User Management',
                action: 'Help me manage users',
                description: 'Manage user accounts',
                userTypes: ['admin']
            }
        ];

        return allActions.filter(action => action.userTypes.includes(userRole));
    };

    // Get contextual welcome message based on user type and page
    const getContextualWelcomeMessage = (): string => {
        const pageContext = getPageContext();
        
        const baseMessages = {
            guest: "👋 Welcome to HomeMaster! I'm here to help you find the perfect service provider or get started on our platform.",
            customer: "🏠 Hello! I'm your HomeMaster assistant. I can help you post jobs, find workers, or manage your bookings.",
            laborer: "💼 Welcome back! I can help you find jobs, manage your bids, or update your profile.",
            admin: "⚙️ Admin Dashboard Assistant ready! I can help you manage users, monitor the platform, or access reports."
        };

        let contextualAddition = "";
        if (pageContext) {
            contextualAddition = `\n\n📍 I see you're on the ${pageContext} page. ${getPageSpecificHelp()}`;
        }

        return baseMessages[userRole as keyof typeof baseMessages] + contextualAddition;
    };

    // Get current page context
    const getPageContext = (): string | null => {
        if (currentUrl.includes('/dashboard')) return 'Dashboard';
        if (currentUrl.includes('/jobs/create')) return 'Job Creation';
        if (currentUrl.includes('/jobs')) return 'Jobs';
        if (currentUrl.includes('/bids')) return 'Bids';
        if (currentUrl.includes('/bookings')) return 'Bookings';
        if (currentUrl.includes('/admin')) return 'Admin Panel';
        if (currentUrl.includes('/profile')) return 'Profile';
        if (currentUrl.includes('/settings')) return 'Settings';
        if (currentUrl.includes('/contact')) return 'Contact';
        if (currentUrl.includes('/about')) return 'About';
        if (currentUrl === '/') return 'Homepage';
        return null;
    };

    // Get page-specific help text
    const getPageSpecificHelp = (): string => {
        const context = getPageContext();
        const helpTexts = {
            'Dashboard': 'Need help understanding your dashboard stats or quick actions?',
            'Job Creation': 'Need help posting a job? I can guide you through each step.',
            'Jobs': 'Looking for specific types of jobs or workers? I can help you search effectively.',
            'Bids': 'Questions about your bids or how bidding works? Just ask!',
            'Bookings': 'Need help with booking management or scheduling? I\'m here to help.',
            'Admin Panel': 'Need help with admin functions, user management, or reports?',
            'Profile': 'Want to update your profile or improve your visibility? I can help.',
            'Settings': 'Need help configuring your account settings or preferences?',
            'Contact': 'Have questions or need support? I can help before you contact us.',
            'About': 'Want to learn more about our platform features and benefits?',
            'Homepage': 'New here? I can help you get started or find what you need.'
        };
        
        return helpTexts[context as keyof typeof helpTexts] || 'How can I assist you today?';
    };

    // Size configurations
    const sizeConfigs = {
        sm: { width: 'w-72', height: 'h-80', maxHeight: 'max-h-80' },
        md: { width: 'w-96', height: 'h-[500px]', maxHeight: 'max-h-[500px]' },
        lg: { width: 'w-[28rem]', height: 'h-[600px]', maxHeight: 'max-h-[600px]' },
        xl: { width: 'w-[32rem]', height: 'h-[700px]', maxHeight: 'max-h-[700px]' }
    };

    const currentSize = sizeConfigs[size];

    // Position configurations
    const positionClasses = {
        'bottom-right': 'bottom-4 right-4',
        'bottom-left': 'bottom-4 left-4',
        'top-right': 'top-4 right-4',
        'top-left': 'top-4 left-4'
    };

    // Initialize welcome message with context
    useEffect(() => {
        if (state.messages.length === 0 && state.showWelcomeMessage) {
            const welcomeMessage = {
                text: getContextualWelcomeMessage(),
                sender: 'bot' as const,
            };
            addMessage(welcomeMessage);
        }
    }, [state.messages.length, state.showWelcomeMessage, addMessage, userRole, currentUrl]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        scrollToBottom();
    }, [state.messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Handle drag functionality
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!enableDrag) return;
        
        setIsDragging(true);
        const rect = chatbotRef.current?.getBoundingClientRect();
        if (rect) {
            dragRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                elementX: rect.left,
                elementY: rect.top
            };
        }
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging || !enableDrag) return;
        
        const deltaX = e.clientX - dragRef.current.startX;
        const deltaY = e.clientY - dragRef.current.startY;
        
        setDragPosition({
            x: dragRef.current.elementX + deltaX,
            y: dragRef.current.elementY + deltaY
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging]);

    const sendMessage = async () => {
        if (!inputMessage.trim() || state.isLoading) return;

        const userMessage = {
            text: inputMessage,
            sender: 'user' as const,
        };

        addMessage(userMessage);
        setInputMessage('');
        setLoading(true);

        try {
            const response = await fetch('/api/chatbot/process-message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    message: inputMessage,
                    session_id: state.sessionId,
                    context: {
                        user_role: userRole,
                        current_page: currentUrl,
                        user_id: user?.id || null
                    }
                }),
            });

            const data = await response.json();
            
            // Handle API response format
            const responseData = data.data || data;
            
            addMessage({
                text: responseData.reply || 'Sorry, I couldn\'t process that request.',
                sender: 'bot',
                system_action: responseData.system_action
            });

            // Handle system actions (navigation, etc.)
            if (responseData.system_action && responseData.system_action.type === 'navigate' && responseData.system_action.url) {
                const action = responseData.system_action;
                setTimeout(() => {
                    const successMessage = action.chatbot_data?.message || action.message;
                    navigateWithChatbot(action.url, action.data, successMessage);
                    setIsMinimized(true);
                }, 1500);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            addMessage({
                text: 'Sorry, I encountered an error. Please try again or contact support.',
                sender: 'bot',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleQuickAction = (action: string) => {
        setInputMessage(action);
        setTimeout(() => sendMessage(), 100);
    };

    const toggleChatbot = () => {
        if (state.isOpen) {
            if (isMinimized) {
                setIsMinimized(false);
            } else {
                setOpen(false);
                setIsMinimized(false);
            }
        } else {
            setOpen(true);
            setIsMinimized(false);
        }
    };

    const toggleMinimize = () => {
        setIsMinimized(!isMinimized);
    };

    const toggleMaximize = () => {
        setIsMaximized(!isMaximized);
        if (isMinimized) setIsMinimized(false);
    };

    const formatMessage = (text: string) => {
        return text.split('\n').map((line, index) => {
            const boldFormatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            return (
                <div key={index} className={index > 0 ? 'mt-1' : ''}>
                    <span dangerouslySetInnerHTML={{ __html: boldFormatted }} />
                </div>
            );
        });
    };

    // Render based on variant
    if (variant === 'inline') {
        return (
            <Card className={`${currentSize.width} ${currentSize.maxHeight} ${className}`}>
                <CardHeader className="bg-blue-600 text-white rounded-t-lg">
                    <CardTitle className="flex items-center gap-2">
                        <Bot className="h-5 w-5" />
                        AI Assistant
                        <Badge variant="secondary" className="bg-blue-500 text-white text-xs ml-auto">
                            {userRole}
                        </Badge>
                    </CardTitle>
                </CardHeader>
                {/* Chat content similar to main component */}
            </Card>
        );
    }

    if (variant === 'sidebar') {
        return (
            <div className={`h-full flex flex-col ${className}`}>
                {/* Sidebar version content */}
            </div>
        );
    }

    // Fixed variant (default)
    const dynamicStyles = enableDrag && isDragging 
        ? { left: dragPosition.x, top: dragPosition.y, position: 'fixed' as const }
        : {};

    const chatbotSize = isMaximized 
        ? 'w-[90vw] h-[90vh] max-w-4xl max-h-[90vh]' 
        : isMinimized 
            ? `${currentSize.width} h-16` 
            : `${currentSize.width} ${currentSize.height}`;

    const quickActions = getContextualQuickActions().slice(0, 4);

    return (
        <TooltipProvider>
            {/* Toggle Button */}
            <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            onClick={toggleChatbot}
                            className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 bg-blue-600 hover:bg-blue-700 group"
                            size="lg"
                        >
                            {state.isOpen ? (
                                isMinimized ? (
                                    <ChevronUp className="h-6 w-6 group-hover:scale-110 transition-transform" />
                                ) : (
                                    <X className="h-6 w-6 group-hover:scale-110 transition-transform" />
                                )
                            ) : (
                                <MessageCircle className="h-6 w-6 group-hover:scale-110 transition-transform" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                        <p>{state.isOpen ? (isMinimized ? 'Expand Chatbot' : 'Close Chatbot') : 'Open AI Assistant'}</p>
                    </TooltipContent>
                </Tooltip>
                
                {/* Unread messages indicator */}
                {!state.isOpen && state.messages.length > 1 && (
                    <div className="absolute -top-2 -left-2 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold animate-pulse">
                        {Math.min(state.messages.filter(m => m.sender === 'bot').length, 9)}
                        {state.messages.filter(m => m.sender === 'bot').length > 9 ? '+' : ''}
                    </div>
                )}
            </div>

            {/* Chatbot Window */}
            {state.isOpen && (
                <div 
                    ref={chatbotRef}
                    className={`
                        fixed ${isMaximized ? 'inset-4' : positionClasses[position]} 
                        ${isMaximized ? 'bottom-4' : 'bottom-20'} 
                        bg-white rounded-lg shadow-2xl border z-50 flex flex-col transition-all duration-300
                        ${chatbotSize}
                        ${isDragging ? 'cursor-grabbing' : 'cursor-auto'}
                    `}
                    style={dynamicStyles}
                >
                    {/* Header */}
                    <CardHeader 
                        className={`
                            bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg cursor-pointer hover:from-blue-700 hover:to-blue-800 transition-all
                            ${isMinimized ? 'rounded-b-lg' : ''}
                            ${enableDrag ? 'cursor-grab active:cursor-grabbing' : ''}
                        `}
                        onClick={enableDrag ? undefined : toggleMinimize}
                        onMouseDown={enableDrag ? handleMouseDown : undefined}
                    >
                        <CardTitle className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bot className="h-5 w-5" />
                                <span className="font-medium">AI Assistant</span>
                                {contextAware && (
                                    <Badge variant="secondary" className="bg-blue-500 text-white text-xs">
                                        {userRole}
                                    </Badge>
                                )}
                                {state.messages.length > 1 && (
                                    <Badge variant="secondary" className="bg-blue-500 text-white text-xs">
                                        {state.messages.length - 1}
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {!isMinimized && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 w-6 p-0 text-white hover:bg-white/20"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleMaximize();
                                                }}
                                            >
                                                {isMaximized ? (
                                                    <Minimize2 className="h-3 w-3" />
                                                ) : (
                                                    <Maximize2 className="h-3 w-3" />
                                                )}
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{isMaximized ? 'Restore' : 'Maximize'}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                )}
                                {isMinimized ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </div>
                        </CardTitle>
                        {!isMinimized && (
                            <p className="text-sm opacity-90 mt-1">
                                {getPageSpecificHelp()}
                            </p>
                        )}
                    </CardHeader>

                    {!isMinimized && (
                        <CardContent className="flex-1 p-0 flex flex-col min-h-0">
                            {/* Messages Area */}
                            <ScrollArea className="flex-1 p-4">
                                <div className="space-y-4">
                                    {state.messages.map((message, index) => (
                                        <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`
                                                max-w-[85%] rounded-lg p-3 shadow-sm break-words
                                                ${message.sender === 'user' 
                                                    ? 'bg-blue-600 text-white' 
                                                    : 'bg-gray-100 border'
                                                }
                                            `}>
                                                <div className="flex items-start gap-2">
                                                    {message.sender === 'bot' && (
                                                        <Bot className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                                    )}
                                                    <div className="flex-1">
                                                        {formatMessage(message.text)}
                                                    </div>
                                                    {message.sender === 'user' && (
                                                        <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {state.isLoading && (
                                        <div className="flex justify-start">
                                            <div className="bg-gray-100 border rounded-lg p-3 shadow-sm">
                                                <div className="flex items-center gap-2">
                                                    <Bot className="h-4 w-4 text-blue-600" />
                                                    <div className="flex space-x-1">
                                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                    </div>
                                                    <span className="text-sm text-gray-600">Thinking...</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div ref={messagesEndRef} />
                                </div>
                            </ScrollArea>

                            {/* Quick Actions */}
                            {state.messages.length <= 1 && quickActions.length > 0 && (
                                <div className="px-4 pb-2 border-t bg-gray-50">
                                    <div className="py-2">
                                        <p className="text-xs text-gray-600 mb-2 font-medium">Quick Actions:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {quickActions.map((action) => (
                                                <Tooltip key={action.text}>
                                                    <TooltipTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="text-xs h-7 flex items-center gap-1"
                                                            onClick={() => handleQuickAction(action.action)}
                                                        >
                                                            <action.icon className="h-3 w-3" />
                                                            {action.text}
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>{action.description}</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Input Area */}
                            <div className="p-4 border-t bg-gray-50">
                                <div className="flex gap-2">
                                    <Input
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder={`Ask anything... (${userRole} mode)`}
                                        disabled={state.isLoading}
                                        className="flex-1"
                                        autoComplete="off"
                                    />
                                    <Button
                                        onClick={sendMessage}
                                        disabled={!inputMessage.trim() || state.isLoading}
                                        size="sm"
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="text-xs text-gray-500 mt-1 text-center flex items-center justify-center gap-1">
                                    <Lightbulb className="h-3 w-3" />
                                    Context-aware assistance for {userRole}s
                                </div>
                            </div>
                        </CardContent>
                    )}
                </div>
            )}
        </TooltipProvider>
    );
}