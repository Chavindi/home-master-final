import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, X, CheckCircle, AlertCircle, DollarSign, Calendar } from 'lucide-react';
import Echo from 'laravel-echo';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    data?: any;
    created_at: string;
}

interface RealTimeNotificationsProps {
    userId: number;
    pusherKey: string;
    pusherCluster: string;
}

export default function RealTimeNotifications({ 
    userId, 
    pusherKey, 
    pusherCluster 
}: RealTimeNotificationsProps) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        // Initialize Pusher Echo
        if (typeof window !== 'undefined' && window.Echo === undefined) {
            (window as any).Echo = new Echo({
                broadcaster: 'pusher',
                key: pusherKey,
                cluster: pusherCluster,
                forceTLS: true,
            });
        }

        // Listen for real-time notifications
        if (window.Echo) {
            const channel = window.Echo.private(`user.${userId}`);

            // Listen for new bids
            channel.listen('.new-bid', (e: any) => {
                const notification: Notification = {
                    id: Date.now().toString(),
                    type: 'new-bid',
                    title: 'New Bid Received',
                    message: `You received a new bid of $${e.amount} for job: ${e.job_title}`,
                    data: e,
                    created_at: new Date().toISOString(),
                };
                addNotification(notification);
            });

            // Listen for booking status changes
            channel.listen('.booking-status-changed', (e: any) => {
                const notification: Notification = {
                    id: Date.now().toString(),
                    type: 'booking-status',
                    title: 'Booking Status Updated',
                    message: `Your booking for "${e.job_title}" status changed to ${e.new_status}`,
                    data: e,
                    created_at: new Date().toISOString(),
                };
                addNotification(notification);
            });

            // Listen for payment confirmations
            channel.listen('.payment-confirmed', (e: any) => {
                const notification: Notification = {
                    id: Date.now().toString(),
                    type: 'payment',
                    title: 'Payment Confirmed',
                    message: `Payment of $${e.amount} has been confirmed for your booking`,
                    data: e,
                    created_at: new Date().toISOString(),
                };
                addNotification(notification);
            });
        }

        return () => {
            if (window.Echo) {
                window.Echo.leave(`user.${userId}`);
            }
        };
    }, [userId, pusherKey, pusherCluster]);

    const addNotification = (notification: Notification) => {
        setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
        setUnreadCount(prev => prev + 1);
        
        // Auto-remove notification after 10 seconds
        setTimeout(() => {
            removeNotification(notification.id);
        }, 10000);
    };

    const removeNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const clearAll = () => {
        setNotifications([]);
        setUnreadCount(0);
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'new-bid':
                return <DollarSign className="h-4 w-4 text-green-600" />;
            case 'booking-status':
                return <Calendar className="h-4 w-4 text-blue-600" />;
            case 'payment':
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            default:
                return <Bell className="h-4 w-4 text-gray-600" />;
        }
    };

    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'new-bid':
                return 'border-green-200 bg-green-50';
            case 'booking-status':
                return 'border-blue-200 bg-blue-50';
            case 'payment':
                return 'border-green-200 bg-green-50';
            default:
                return 'border-gray-200 bg-white';
        }
    };

    return (
        <div className="relative">
            {/* Notification Bell */}
            <Button
                onClick={() => setIsOpen(!isOpen)}
                variant="outline"
                size="sm"
                className="relative"
            >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                    <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs"
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                )}
            </Button>

            {/* Notifications Panel */}
            {isOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-xl border z-50">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
                            <Button
                                onClick={clearAll}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        {notifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">
                                No notifications
                            </div>
                        ) : (
                            <div className="max-h-96 overflow-y-auto">
                                {notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={`p-4 border-b last:border-b-0 ${getNotificationColor(notification.type)}`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {getNotificationIcon(notification.type)}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-medium text-gray-900">
                                                    {notification.title}
                                                </h4>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {notification.message}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    {new Date(notification.created_at).toLocaleTimeString()}
                                                </p>
                                            </div>
                                            <Button
                                                onClick={() => removeNotification(notification.id)}
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 w-6 p-0 flex-shrink-0"
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </div>
            )}
        </div>
    );
}
