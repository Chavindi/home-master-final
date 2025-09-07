import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
    DollarSign, 
    Search, 
    Filter,
    User,
    Clock,
    CreditCard,
    CheckCircle,
    XCircle
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Payments', href: '/admin/payments' },
];

interface Payment {
    id: number;
    amount: number;
    status: string;
    payment_method: string;
    created_at: string;
    booking: {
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
        };
    };
}

interface Props {
    payments: {
        data: Payment[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        status?: string;
        method?: string;
    };
}

export default function AdminPayments({ payments, filters }: Props) {
    const [status, setStatus] = useState(filters.status || 'all');
    const [method, setMethod] = useState(filters.method || 'all');

    const handleFilter = () => {
        router.get('/admin/payments', {
            status: status === 'all' ? '' : status,
            method: method === 'all' ? '' : method,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setStatus('all');
        setMethod('all');
        router.get('/admin/payments', {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { color: 'bg-[#FFCC00]/10 text-[#FFCC00]', label: 'Pending', icon: Clock },
            completed: { color: 'bg-[#33CC88]/10 text-[#33CC88]', label: 'Completed', icon: CheckCircle },
            failed: { color: 'bg-red-100 text-[#FF8000]', label: 'Failed', icon: XCircle },
            refunded: { color: 'bg-[#005C99]/5 text-[#002C54]', label: 'Refunded', icon: XCircle },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <Badge className={config.color}>
                <Icon className="h-3 w-3 mr-1" />
                {config.label}
            </Badge>
        );
    };

    const getMethodBadge = (method: string) => {
        const methodConfig = {
            stripe: { color: 'bg-[#008ACC]/10 text-[#008ACC]', label: 'Stripe' },
            cod: { color: 'bg-[#33CC88]/10 text-[#33CC88]', label: 'Cash on Delivery' },
            paypal: { color: 'bg-[#FFCC00]/10 text-[#FFCC00]', label: 'PayPal' },
        };

        const config = methodConfig[method as keyof typeof methodConfig] || { color: 'bg-[#005C99]/5 text-[#002C54]', label: method };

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
            <Head title="Payments" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Payments</h1>
                        <p className="text-muted-foreground">
                            Monitor all payment transactions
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All statuses</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                        <SelectItem value="refunded">Refunded</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium">Payment Method</label>
                                <Select value={method} onValueChange={setMethod}>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All methods" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All methods</SelectItem>
                                        <SelectItem value="stripe">Stripe</SelectItem>
                                        <SelectItem value="cod">Cash on Delivery</SelectItem>
                                        <SelectItem value="paypal">PayPal</SelectItem>
                                    </SelectContent>
                                </Select>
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

                {/* Payments List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payments ({payments.total})</CardTitle>
                        <CardDescription>
                            Showing {payments.data.length} of {payments.total} payments
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {payments.data.map((payment) => (
                                <div key={payment.id} className="border rounded-lg p-4 hover:bg-[#005C99]/5 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-semibold text-lg">
                                                    Payment #{payment.id}
                                                </h3>
                                                {getStatusBadge(payment.status)}
                                                {getMethodBadge(payment.payment_method)}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-3">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Customer:</span>
                                                    <span>{payment.booking.customer.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Laborer:</span>
                                                    <span>{payment.booking.laborer.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                    <span className="font-medium">Amount:</span>
                                                    <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{formatDate(payment.created_at)}</span>
                                                </div>
                                            </div>
                                            <div className="text-sm">
                                                <span className="font-medium">Job: </span>
                                                <span className="text-[#004477]/70">{payment.booking.job.title}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {payments.data.length === 0 && (
                                <div className="text-center py-12">
                                    <DollarSign className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-[#002C54] mb-2">No payments found</h3>
                                    <p className="text-[#004477]/70">
                                        {Object.values(filters).some(f => f) 
                                            ? 'Try adjusting your filters' 
                                            : 'No payments have been processed yet'
                                        }
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {payments.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-[#002C54]">
                                    Showing {((payments.current_page - 1) * payments.per_page) + 1} to{' '}
                                    {Math.min(payments.current_page * payments.per_page, payments.total)} of {payments.total} results
                                </div>
                                <div className="flex gap-2">
                                    {payments.current_page > 1 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/payments', {
                                                ...filters,
                                                page: payments.current_page - 1,
                                            })}
                                        >
                                            Previous
                                        </Button>
                                    )}
                                    {payments.current_page < payments.last_page && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/payments', {
                                                ...filters,
                                                page: payments.current_page + 1,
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
