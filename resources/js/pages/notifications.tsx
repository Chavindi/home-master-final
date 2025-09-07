import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { 
    Bell, 
    CheckCircle, 
    XCircle, 
    Clock, 
    AlertCircle,
    MessageSquare,
    Calendar,
    DollarSign,
    User,
    Briefcase
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Notifications', href: '/notifications' },
];

interface Notification {
    id: number;
    type: string;
    title: string;
    message: string;
    data?: any;
    read_at?: string;
    created_at: string;
}

interface PageProps {
    notifications?: {
        data: Notification[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export default function Notifications() {
    const { notifications } = usePage<PageProps>().props;
    
    // For now, we'll use mock data since the backend might not be fully implemented
    const mockNotifications: Notification[] = [
        {
            id: 1,
            type: 'job_bid',
            title: 'New Bid Received',
            message: 'John Smith has submitted a bid for your "Fix leaking faucet" job.',
            created_at: '2024-01-15T10:30:00Z',
            read_at: null
        },
        {
            id: 2,
            type: 'booking_confirmed',
            title: 'Booking Confirmed',
            message: 'Your booking with Sarah Johnson for "House cleaning" has been confirmed.',
            created_at: '2024-01-14T15:45:00Z',
            read_at: '2024-01-14T16:00:00Z'
        },
        {
            id: 3,
            type: 'payment_received',
            title: 'Payment Received',
            message: 'You have received a payment of $150 for the completed "Garden maintenance" job.',
            created_at: '2024-01-13T09:20:00Z',
            read_at: '2024-01-13T10:00:00Z'
        },
        {
            id: 4,
            type: 'job_reminder',
            title: 'Job Reminder',
            message: 'Your scheduled job "AC repair" is tomorrow at 2:00 PM.',
            created_at: '2024-01-12T14:15:00Z',
            read_at: null
        }
    ];

    const notificationsData = notifications?.data || mockNotifications;

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'job_bid':
                return <Briefcase className="h-5 w-5 text-[#008ACC]" />;
            case 'booking_confirmed':
                return <CheckCircle className="h-5 w-5 text-[#33CC88]" />;
            case 'payment_received':
                return <DollarSign className="h-5 w-5 text-[#33CC88]" />;
            case 'job_reminder':
                return <Calendar className="h-5 w-5 text-[#FFB300]" />;
            case 'message':
                return <MessageSquare className="h-5 w-5 text-[#008ACC]" />;
            default:
                return <Bell className="h-5 w-5 text-[#004477]" />;
        }
    };

    const getNotificationBadge = (type: string) => {
        switch (type) {
            case 'job_bid':
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E6F2FA', color: '#005C99' }}>Bid</span>;
            case 'booking_confirmed':
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E6F7E6', color: '#33CC88' }}>Booking</span>;
            case 'payment_received':
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E6F7E6', color: '#33CC88' }}>Payment</span>;
            case 'job_reminder':
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#FFF9E6', color: '#FFB300' }}>Reminder</span>;
            case 'message':
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E6F2FA', color: '#0073B3' }}>Message</span>;
            default:
                return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#F0F8FF', color: '#004477' }}>Notification</span>;
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        
        if (diffInHours < 1) {
            return 'Just now';
        } else if (diffInHours < 24) {
            return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
        }
    };

    const markAsRead = (notificationId: number) => {
        // TODO: Implement mark as read functionality
        console.log('Mark as read:', notificationId);
    };

    const markAllAsRead = () => {
        // TODO: Implement mark all as read functionality
        console.log('Mark all as read');
    };

    const unreadCount = notificationsData.filter(n => !n.read_at).length;

    return (
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />
            
                <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold" style={{ color: '#002C54' }}>Notifications</h1>
                        <p className="mt-1" style={{ color: '#004477' }}>
                            Stay updated with your latest activities
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <button 
                            onClick={markAllAsRead} 
                            className="inline-flex items-center px-4 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2"
                            style={{ 
                                backgroundColor: '#0073B3', 
                                color: 'white',
                                border: '1px solid #0073B3'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.backgroundColor = '#005C99';
                                e.target.style.borderColor = '#005C99';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = '#0073B3';
                                e.target.style.borderColor = '#0073B3';
                            }}
                        >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark All as Read
                        </button>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#F0F8FF', borderColor: '#E6F2FA' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Total Notifications</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>{notificationsData.length}</p>
                            </div>
                            <Bell className="h-8 w-8" style={{ color: '#0073B3' }} />
                        </div>
                    </div>

                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#FFF9E6', borderColor: '#FFE6B3' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Unread</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>{unreadCount}</p>
                            </div>
                            <AlertCircle className="h-8 w-8" style={{ color: '#FFB300' }} />
                        </div>
                    </div>

                    <div className="rounded-lg shadow-sm border p-6" style={{ backgroundColor: '#E6F7E6', borderColor: '#B3E6B3' }}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium" style={{ color: '#004477' }}>Read</p>
                                <p className="text-2xl font-bold" style={{ color: '#002C54' }}>{notificationsData.length - unreadCount}</p>
                            </div>
                            <CheckCircle className="h-8 w-8" style={{ color: '#33CC88' }} />
                        </div>
                    </div>
                </div>

                {/* Notifications List */}
                <div className="rounded-lg shadow-sm border" style={{ backgroundColor: 'white', borderColor: '#E6F2FA' }}>
                    <div className="px-6 py-4 border-b" style={{ borderColor: '#E6F2FA' }}>
                        <h3 className="text-lg font-semibold" style={{ color: '#002C54' }}>Recent Notifications</h3>
                        <p className="text-sm" style={{ color: '#004477' }}>Your latest notifications and updates</p>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {notificationsData.length === 0 ? (
                                <div className="text-center py-8">
                                    <Bell className="h-12 w-12 mx-auto mb-4" style={{ color: '#0073B3' }} />
                                    <h3 className="text-lg font-medium mb-2" style={{ color: '#002C54' }}>No notifications</h3>
                                    <p style={{ color: '#004477' }}>You're all caught up! Check back later for new updates.</p>
                                </div>
                            ) : (
                                notificationsData.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className="flex items-start gap-4 p-4 rounded-lg border transition-colors"
                                        style={{
                                            backgroundColor: notification.read_at ? '#F0F8FF' : '#FFF9E6',
                                            borderColor: notification.read_at ? '#E6F2FA' : '#FFE6B3'
                                        }}
                                    >
                                        <div className="flex-shrink-0 mt-1">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-medium" style={{ color: '#002C54' }}>
                                                        {notification.title}
                                                    </h4>
                                                    {getNotificationBadge(notification.type)}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm" style={{ color: '#666' }}>
                                                        {formatDate(notification.created_at)}
                                                    </span>
                                                    {!notification.read_at && (
                                                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: '#FFCC00' }}></div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <p className="mb-3" style={{ color: '#004477' }}>
                                                {notification.message}
                                            </p>
                                            
                                            {!notification.read_at && (
                                                <button
                                                    onClick={() => markAsRead(notification.id)}
                                                    className="inline-flex items-center px-3 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2"
                                                    style={{ 
                                                        backgroundColor: '#FFCC00', 
                                                        color: '#002C54',
                                                        border: '1px solid #FFCC00'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.backgroundColor = '#FFB300';
                                                        e.target.style.borderColor = '#FFB300';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.backgroundColor = '#FFCC00';
                                                        e.target.style.borderColor = '#FFCC00';
                                                    }}
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-2" />
                                                    Mark as Read
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
            </div>
            </div>
        </VelzonLayout>
    );
}
