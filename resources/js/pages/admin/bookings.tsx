import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
    Calendar, 
    Search, 
    Filter,
    User,
    Clock,
    DollarSign,
    MapPin
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'View Bookings', href: '/admin/bookings' },
];

interface Booking {
    id: number;
    scheduled_at: string;
    status: string;
    agreed_amount: number;
    created_at: string;
    customer: {
        name: string;
        email: string;
    };
    laborer: {
        name: string;
        email: string;
    };
    job: {
        title: string;
        location: string;
    };
}

interface Props {
    bookings: {
        data: Booking[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        status?: string;
        date_from?: string;
        date_to?: string;
    };
}

export default function AdminBookings({ bookings, filters }: Props) {
    const [status, setStatus] = useState(filters.status || 'all');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const handleFilter = () => {
        router.get('/admin/bookings', {
            status: status === 'all' ? '' : status,
            date_from: dateFrom,
            date_to: dateTo,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setStatus('all');
        setDateFrom('');
        setDateTo('');
        router.get('/admin/bookings', {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { color: 'bg-[#FFCC00]/10 text-[#FFCC00]', label: 'Pending' },
            confirmed: { color: 'bg-[#008ACC]/10 text-[#008ACC]', label: 'Confirmed' },
            in_progress: { color: 'bg-[#FF9900]/10 text-[#FF9900]', label: 'In Progress' },
            completed: { color: 'bg-[#33CC88]/10 text-[#33CC88]', label: 'Completed' },
            cancelled: { color: 'bg-red-100 text-[#FF8000]', label: 'Cancelled' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

        return (
            <Badge className={config.color}>
                {config.label}
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="View Bookings" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">View Bookings</h1>
                        <p className="text-muted-foreground">
                            Monitor all bookings in the system
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All statuses</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium">Date From</label>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Date To</label>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <Button onClick={handleFilter}>
                                <Search className="h-4 w-4 mr-2" />
                                Apply Filters
                            </Button>
                            <Button variant="outline" onClick={clearFilters}>
                                Clear Filters
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Bookings List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Bookings ({bookings.total})</CardTitle>
                        <CardDescription>
                            Showing {bookings.data.length} of {bookings.total} bookings
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {bookings.data.map((booking) => (
                                <div key={booking.id} className="border rounded-lg p-4 hover:bg-[#005C99]/5 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-semibold text-lg">{booking.job.title}</h3>
                                                {getStatusBadge(booking.status)}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-3">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Customer:</span>
                                                    <span>{booking.customer.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Laborer:</span>
                                                    <span>{booking.laborer.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{booking.job.location}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">{formatCurrency(booking.agreed_amount)}</span>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Scheduled:</span>
                                                    <span>{formatDate(booking.scheduled_at)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Created:</span>
                                                    <span>{formatDate(booking.created_at)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {bookings.data.length === 0 && (
                                <div className="text-center py-12">
                                    <Calendar className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-[#002C54] mb-2">No bookings found</h3>
                                    <p className="text-[#004477]/70">
                                        {Object.values(filters).some(f => f) 
                                            ? 'Try adjusting your filters' 
                                            : 'No bookings have been made yet'
                                        }
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {bookings.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-[#002C54]">
                                    Showing {((bookings.current_page - 1) * bookings.per_page) + 1} to{' '}
                                    {Math.min(bookings.current_page * bookings.per_page, bookings.total)} of {bookings.total} results
                                </div>
                                <div className="flex gap-2">
                                    {bookings.current_page > 1 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/bookings', {
                                                ...filters,
                                                page: bookings.current_page - 1,
                                            })}
                                        >
                                            Previous
                                        </Button>
                                    )}
                                    {bookings.current_page < bookings.last_page && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/bookings', {
                                                ...filters,
                                                page: bookings.current_page + 1,
                                            })}
                                        >
                                            Next
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
