import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
    Briefcase, 
    Search, 
    Filter,
    Calendar,
    DollarSign,
    User,
    MapPin,
    Clock
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Manage Jobs', href: '/admin/jobs' },
];

interface Job {
    id: number;
    title: string;
    description: string;
    required_skills: string;
    budget_range: string;
    location: string;
    status: string;
    created_at: string;
    customer: {
        name: string;
        email: string;
    };
    bids: Array<{
        id: number;
        amount: number;
        laborer: {
            name: string;
        };
    }>;
}

interface Props {
    jobs: {
        data: Job[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        status?: string;
        search?: string;
        date_from?: string;
        date_to?: string;
    };
}

export default function AdminJobs({ jobs, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const handleFilter = () => {
        router.get('/admin/jobs', {
            search,
            status: status === 'all' ? '' : status,
            date_from: dateFrom,
            date_to: dateTo,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('all');
        setDateFrom('');
        setDateTo('');
        router.get('/admin/jobs', {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            open: { color: 'bg-[#33CC88]/10 text-[#33CC88]', label: 'Open' },
            in_progress: { color: 'bg-[#008ACC]/10 text-[#008ACC]', label: 'In Progress' },
            completed: { color: 'bg-[#005C99]/5 text-[#002C54]', label: 'Completed' },
            cancelled: { color: 'bg-red-100 text-[#FF8000]', label: 'Cancelled' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.open;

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
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Jobs" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Manage Jobs</h1>
                        <p className="text-muted-foreground">
                            View and manage all jobs in the system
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
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="text-sm font-medium">Search</label>
                                <Input
                                    placeholder="Search jobs..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All statuses</SelectItem>
                                        <SelectItem value="open">Open</SelectItem>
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

                {/* Jobs List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Jobs ({jobs.total})</CardTitle>
                        <CardDescription>
                            Showing {jobs.data.length} of {jobs.total} jobs
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {jobs.data.map((job) => (
                                <div key={job.id} className="border rounded-lg p-4 hover:bg-[#005C99]/5 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-semibold text-lg">{job.title}</h3>
                                                {getStatusBadge(job.status)}
                                            </div>
                                            <p className="text-[#004477]/70 mb-3 line-clamp-2">
                                                {job.description}
                                            </p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{job.customer.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{job.location}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{job.budget_range}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-[#004477]/70" />
                                                    <span>{formatDate(job.created_at)}</span>
                                                </div>
                                            </div>
                                            {job.required_skills && (
                                                <div className="mt-3">
                                                    <span className="text-sm font-medium">Skills: </span>
                                                    <span className="text-sm text-[#004477]/70">{job.required_skills}</span>
                                                </div>
                                            )}
                                            <div className="mt-3">
                                                <span className="text-sm font-medium">Bids: </span>
                                                <span className="text-sm text-[#004477]/70">{job.bids.length} bids</span>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/jobs/${job.id}`}>
                                                    View Details
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {jobs.data.length === 0 && (
                                <div className="text-center py-12">
                                    <Briefcase className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-[#002C54] mb-2">No jobs found</h3>
                                    <p className="text-[#004477]/70">
                                        {Object.values(filters).some(f => f) 
                                            ? 'Try adjusting your filters' 
                                            : 'No jobs have been posted yet'
                                        }
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {jobs.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-[#002C54]">
                                    Showing {((jobs.current_page - 1) * jobs.per_page) + 1} to{' '}
                                    {Math.min(jobs.current_page * jobs.per_page, jobs.total)} of {jobs.total} results
                                </div>
                                <div className="flex gap-2">
                                    {jobs.current_page > 1 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/jobs', {
                                                ...filters,
                                                page: jobs.current_page - 1,
                                            })}
                                        >
                                            Previous
                                        </Button>
                                    )}
                                    {jobs.current_page < jobs.last_page && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/jobs', {
                                                ...filters,
                                                page: jobs.current_page + 1,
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
