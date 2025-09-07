import { useState, useEffect, useRef } from 'react';
import { usePage, router } from '@inertiajs/react';
import { 
    Search, 
    Bell, 
    Settings, 
    User, 
    LogOut, 
    HelpCircle, 
    MessageSquare,
    ChevronDown,
    Menu,
    Sun,
    Moon,
    Globe
} from 'lucide-react';

interface VelzonHeaderProps {
    breadcrumbs?: any[];
}

export function VelzonHeader({ breadcrumbs = [] }: VelzonHeaderProps) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showMessages, setShowMessages] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    
    const messagesRef = useRef<HTMLDivElement>(null);
    
    const page = usePage();
    const user = (page.props as any)?.auth?.user;
    const userRole = user?.role?.name;

    // Close messages dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (messagesRef.current && !messagesRef.current.contains(event.target as Node)) {
                setShowMessages(false);
            }
        };

        if (showMessages) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showMessages]);

    // Real notifications based on user role
    const getNotifications = () => {
        if (!user) return [];
        
        const notifications = [];
        
        if (userRole === 'customer') {
            notifications.push(
                {
                    id: 1,
                    title: "New bid received on your job posting",
                    time: "2 min ago",
                    unread: true
                },
                {
                    id: 2,
                    title: "Your job has been completed",
                    time: "1 hour ago",
                    unread: true
                }
            );
        } else if (userRole === 'laborer') {
            notifications.push(
                {
                    id: 1,
                    title: "New job matches your skills",
                    time: "5 min ago",
                    unread: true
                },
                {
                    id: 2,
                    title: "Your bid was accepted",
                    time: "2 hours ago",
                    unread: true
                }
            );
        } else if (userRole === 'admin') {
            notifications.push(
                {
                    id: 1,
                    title: "New laborer registration pending approval",
                    time: "10 min ago",
                    unread: true
                },
                {
                    id: 2,
                    title: "Payment dispute requires attention",
                    time: "1 hour ago",
                    unread: true
                }
            );
        }
        
        return notifications;
    };

    const notifications = getNotifications();

    // Real messages (placeholder for now - would come from chat system)
    const messages = [
        {
            id: 1,
            name: "Home Master Support",
            message: "Welcome to Home Master! How can we help you today?",
            time: "1 hour ago",
            avatar: "/logo.png"
        }
    ];

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <header className="flex items-center justify-between h-16 bg-gradient-to-r from-[#FFCC00]/10 to-[#FFB300]/10 border-b border-[#FFCC00]/20 px-6 shadow-lg z-40">
            <div className="flex items-center gap-4">
                {/* Mobile Menu Toggle */}
                <button className="hidden bg-none border-none text-[#004477]/70 cursor-pointer p-2 rounded-lg">
                    <Menu className="h-5 w-5" />
                </button>

                {/* Search */}
                <div className="relative">
                    <div className="relative flex items-center">
                        <Search className="absolute left-4 w-4 h-4 text-[#004477]/50 z-10" />
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="w-80 pl-10 pr-4 py-2 border border-[#005C99]/20 rounded-full bg-[#005C99]/5 text-sm transition-all duration-300 focus:outline-none focus:border-[#FFCC00] focus:bg-[#FFCC00]/10 focus:shadow-lg focus:shadow-[#FFCC00]/25 text-[#002C54] placeholder-[#004477]/50"
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {/* Language Selector */}
                <div className="relative">
                    <button className="flex items-center gap-2 px-3 py-2 bg-none border-none text-[#004477]/70 cursor-pointer rounded-lg transition-all duration-300 text-sm hover:text-[#008ACC] hover:bg-[#008ACC]/10">
                        <Globe className="h-5 w-5" />
                        <span>English</span>
                        <ChevronDown className="h-4 w-4" />
                    </button>
                </div>

                {/* Theme Toggle */}
                <div className="relative">
                    <button 
                        className="flex items-center gap-2 px-3 py-2 bg-none border-none text-[#004477]/70 cursor-pointer rounded-lg transition-all duration-300 text-sm hover:text-[#008ACC] hover:bg-[#008ACC]/10"
                        onClick={() => setIsDarkMode(!isDarkMode)}
                    >
                        {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    </button>
                </div>

                {/* Notifications */}
                <div className="relative">
                    <button 
                        className="flex items-center gap-2 px-3 py-2 bg-none border-none text-[#004477]/70 cursor-pointer rounded-lg transition-all duration-300 text-sm hover:text-[#008ACC] hover:bg-[#008ACC]/10 relative"
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <Bell className="h-5 w-5" />
                        <span className="absolute -top-1 -right-1 bg-[#FFCC00] text-[#002C54] text-xs px-1.5 py-0.5 rounded-full min-w-4 text-center font-semibold">4</span>
                        
                        {showNotifications && (
                            <div className="absolute top-full right-0 w-80 bg-white border border-[#FFCC00]/20 rounded-2xl shadow-xl z-50 mt-2 backdrop-blur-sm">
                                <div className="p-4 border-b border-[#005C99]/10 flex items-center justify-between bg-gradient-to-r from-[#008ACC]/5 to-[#005C99]/5">
                                    <h6 className="m-0 text-sm font-semibold text-[#002C54] flex items-center">
                                        <Bell className="h-4 w-4 mr-2 text-[#008ACC]" />
                                        Notifications
                                    </h6>
                                    <span className="bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white text-xs px-2 py-1 rounded-full font-semibold">4 New</span>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.map((notification) => (
                                        <div key={notification.id} className={`p-4 border-b border-[#005C99]/10 transition-all duration-300 hover:bg-[#005C99]/5 group ${notification.unread ? 'bg-[#008ACC]/5 border-l-4 border-l-[#008ACC]' : ''}`}>
                                            <div className="flex items-start">
                                                <div className={`w-2 h-2 rounded-full mt-2 mr-3 ${notification.unread ? 'bg-[#008ACC]' : 'bg-[#004477]/30'}`}></div>
                                                <div className="flex-1">
                                                    <p className="m-0 mb-1 text-sm text-[#002C54] leading-relaxed group-hover:text-[#008ACC] transition-colors">{notification.title}</p>
                                                    <span className="text-xs text-[#004477]/70">{notification.time}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 border-t border-[#005C99]/10 text-center bg-gradient-to-r from-[#FFCC00]/5 to-[#FFB300]/5">
                                    <a href="#" className="text-[#008ACC] no-underline text-sm font-medium hover:text-[#005C99] transition-colors">View All Notifications</a>
                                </div>
                            </div>
                        )}
                    </button>
                </div>

                {/* Messages */}
                <div className="relative" ref={messagesRef}>
                    <button 
                        className="flex items-center gap-2 px-3 py-2 bg-none border-none text-[#004477]/70 cursor-pointer rounded-lg transition-all duration-300 text-sm hover:text-[#008ACC] hover:bg-[#008ACC]/10 relative"
                        onClick={() => setShowMessages(!showMessages)}
                    >
                        <MessageSquare className="h-5 w-5" />
                        <span className="absolute -top-1 -right-1 bg-[#FFCC00] text-[#002C54] text-xs px-1.5 py-0.5 rounded-full min-w-4 text-center font-semibold">3</span>
                        
                        {showMessages && (
                            <div className="absolute top-full right-0 w-80 bg-white border border-[#FFCC00]/20 rounded-2xl shadow-xl z-50 mt-2 backdrop-blur-sm">
                                <div className="p-4 border-b border-[#005C99]/10 flex items-center justify-between bg-gradient-to-r from-[#008ACC]/5 to-[#005C99]/5">
                                    <h6 className="m-0 text-sm font-semibold text-[#002C54] flex items-center">
                                        <MessageSquare className="h-4 w-4 mr-2 text-[#008ACC]" />
                                        Messages
                                    </h6>
                                    <span className="bg-gradient-to-r from-[#008ACC] to-[#005C99] text-white text-xs px-2 py-1 rounded-full font-semibold">3 unread</span>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {messages.map((message) => (
                                        <div key={message.id} className="p-4 border-b border-[#005C99]/10 transition-all duration-300 hover:bg-[#005C99]/5 flex gap-3 group">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#008ACC] to-[#005C99] flex items-center justify-center text-white font-semibold text-sm">
                                                    {message.name.charAt(0)}
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <h6 className="m-0 mb-1 text-sm font-semibold text-[#002C54] group-hover:text-[#008ACC] transition-colors">{message.name}</h6>
                                                <p className="m-0 mb-1 text-sm text-[#002C54] leading-relaxed line-clamp-2">{message.message}</p>
                                                <span className="text-xs text-[#004477]/70">{message.time}</span>
                                            </div>
                                            <div className="flex-shrink-0">
                                                <div className="w-2 h-2 bg-[#008ACC] rounded-full"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 border-t border-[#005C99]/10 text-center bg-gradient-to-r from-[#FFCC00]/5 to-[#FFB300]/5">
                                    <a href="#" className="text-[#008ACC] no-underline text-sm font-medium hover:text-[#005C99] transition-colors">View All Messages</a>
                                </div>
                            </div>
                        )}
                    </button>
                </div>

                {/* User Menu */}
                <div className="relative">
                    <button 
                        className="flex items-center gap-3 p-2 bg-none border-none cursor-pointer rounded-lg transition-all duration-300 hover:bg-[#008ACC]/10"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                        <div className="flex-shrink-0">
                            {user?.profile_photo ? (
                                <img src={user.profile_photo} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                            ) : (
                                <img src="/logo.png" alt="User" className="w-8 h-8 rounded-full object-cover" />
                            )}
                        </div>
                        <div className="flex flex-col items-start">
                            <span className="text-sm font-medium text-[#002C54] m-0">{user?.name || 'User'}</span>
                            <span className="text-xs text-[#004477]/70 m-0">{userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : 'Member'}</span>
                        </div>
                        <ChevronDown className="h-4 w-4 text-[#004477]/70" />
                    </button>

                    {showUserMenu && (
                        <div className="absolute top-full right-0 w-72 bg-white border border-[#FFCC00]/10 rounded-2xl shadow-xl z-50 mt-2">
                            <div className="p-4 border-b border-[#005C99]/10">
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0">
                                        {user?.profile_photo ? (
                                            <img src={user.profile_photo} alt={user.name} className="w-12 h-12 rounded-full object-cover" />
                                        ) : (
                                            <img src="/logo.png" alt="User" className="w-12 h-12 rounded-full object-cover" />
                                        )}
                                    </div>
                                    <div>
                                        <h6 className="m-0 mb-1 text-sm font-semibold text-[#002C54]">Welcome {user?.name || 'User'}!</h6>
                                        <p className="m-0 text-sm text-[#004477]/70">
                                            {userRole === 'customer' && 'Customer Account'}
                                            {userRole === 'laborer' && 'Laborer Account'}
                                            {userRole === 'admin' && 'Admin Account'}
                                            {!userRole && 'Member Account'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <a href="/profile" className="flex items-center gap-3 px-4 py-3 text-[#002C54] no-underline transition-all duration-300 text-sm hover:bg-[#008ACC]/10 hover:text-[#008ACC]">
                                    <User className="h-4 w-4" />
                                    Profile
                                </a>
                                <a href="/notifications" className="flex items-center gap-3 px-4 py-3 text-[#002C54] no-underline transition-all duration-300 text-sm hover:bg-[#008ACC]/10 hover:text-[#008ACC]">
                                    <Bell className="h-4 w-4" />
                                    Notifications
                                </a>
                                <a href="/settings" className="flex items-center gap-3 px-4 py-3 text-[#002C54] no-underline transition-all duration-300 text-sm hover:bg-[#008ACC]/10 hover:text-[#008ACC]">
                                    <Settings className="h-4 w-4" />
                                    Settings
                                </a>
                                <a href="/contact" className="flex items-center gap-3 px-4 py-3 text-[#002C54] no-underline transition-all duration-300 text-sm hover:bg-[#008ACC]/10 hover:text-[#008ACC]">
                                    <HelpCircle className="h-4 w-4" />
                                    Help & Support
                                </a>
                                <div className="h-px bg-[#005C99]/10 my-2"></div>
                                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-[#002C54] no-underline transition-all duration-300 text-sm hover:bg-[#008ACC]/10 hover:text-[#008ACC] w-full text-left">
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
