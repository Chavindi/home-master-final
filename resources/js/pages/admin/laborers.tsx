import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    Users, 
    Search, 
    Filter,
    UserCheck,
    UserX,
    Star,
    DollarSign,
    Clock,
    ArrowLeft,
    ArrowRight
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const breadcrumbs = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Manage Laborers', href: '/admin/laborers' }
];

interface Laborer {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: string;
    created_at: string;
    laborerProfile?: {
        skills: string[];
        experience_years: number;
        hourly_rate: number;
        bio: string;
    };
}

interface Props {
    laborers: {
        data: Laborer[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        status?: string;
        search?: string;
    };
}

export default function AdminLaborers({ laborers, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

    const handleFilter = () => {
        router.get('/admin/laborers', {
            search,
            status: status === 'all' ? '' : status,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('all');
        router.get('/admin/laborers', {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleApprove = (laborerId: number) => {
        router.post(`/admin/laborers/${laborerId}/approve`, {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReject = (laborerId: number) => {
        const reason = prompt('Please provide a reason for rejection:');
        if (reason) {
            router.post(`/admin/laborers/${laborerId}/reject`, {
                reason: reason,
            }, {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { color: 'bg-[#FFCC00]/10 text-[#FFCC00]', label: 'Pending' },
            active: { color: 'bg-[#33CC88]/10 text-[#33CC88]', label: 'Active' },
            suspended: { color: 'bg-red-100 text-[#FF8000]', label: 'Suspended' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

        return (
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
                {config.label}
            </span>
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
        <VelzonLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Laborers" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-[#002C54]">Manage Laborers</h1>
                        <p className="text-[#004477]/70 mt-1">
                            View and manage all laborers in the system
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
                                <label className="text-sm font-medium">Search</label>
                                <Input
                                    placeholder="Search by name, email, or phone..."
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
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="suspended">Suspended</SelectItem>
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

                {/* Laborers List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Laborers ({laborers.total})</CardTitle>
                        <CardDescription>
                            Showing {laborers.data.length} of {laborers.total} laborers
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {laborers.data.map((laborer) => (
                                <div key={laborer.id} className="border rounded-lg p-4 hover:bg-[#005C99]/5 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-semibold text-lg">{laborer.name}</h3>
                                                {getStatusBadge(laborer.status)}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">Email:</span>
                                                    <span>{laborer.email}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">Phone:</span>
                                                    <span>{laborer.phone}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-[#004477]/70" />
                                                    <span>Joined {formatDate(laborer.created_at)}</span>
                                                </div>
                                                                                                 <div className="flex items-center gap-2">
                                                     <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                     <span>${laborer.laborerProfile?.hourly_rate || 'N/A'}/hr</span>
                                                 </div>
                                            </div>
                                                                                         {laborer.laborerProfile && (
                                                 <div className="mb-3">
                                                     <span className="text-sm font-medium">Experience: </span>
                                                     <span className="text-sm text-[#004477]/70">
                                                         {laborer.laborerProfile?.experience_years || 0} years
                                                     </span>
                                                 </div>
                                             )}
                                                                                         {laborer.laborerProfile?.skills && laborer.laborerProfile?.skills.length > 0 && (
                                                 <div className="mb-3">
                                                     <span className="text-sm font-medium">Skills: </span>
                                                     <div className="flex flex-wrap gap-1 mt-1">
                                                         {laborer.laborerProfile?.skills.map((skill, index) => (
                                                             <Badge key={index} variant="outline" className="text-xs">
                                                                 {skill}
                                                             </Badge>
                                                         ))}
                                                     </div>
                                                 </div>
                                             )}
                                                                                         {laborer.laborerProfile?.bio && (
                                                 <div className="mb-3">
                                                     <span className="text-sm font-medium">Bio: </span>
                                                     <p className="text-sm text-[#004477]/70 mt-1 line-clamp-2">
                                                         {laborer.laborerProfile?.bio}
                                                     </p>
                                                 </div>
                                             )}
                                        </div>
                                        <div className="ml-4 flex flex-col gap-2">
                                            {laborer.status === 'pending' && (
                                                <>
                                                    <Button 
                                                        size="sm" 
                                                        onClick={() => handleApprove(laborer.id)}
                                                        className="bg-[#33CC88] hover:bg-[#66CC66]"
                                                    >
                                                        <UserCheck className="h-4 w-4 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="outline"
                                                        onClick={() => handleReject(laborer.id)}
                                                    >
                                                        <UserX className="h-4 w-4 mr-1" />
                                                        Reject
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {laborers.data.length === 0 && (
                                <div className="text-center py-12">
                                    <Users className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-[#002C54] mb-2">No laborers found</h3>
                                    <p className="text-[#004477]/70">
                                        {Object.values(filters).some(f => f) 
                                            ? 'Try adjusting your filters' 
                                            : 'No laborers have registered yet'
                                        }
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {laborers.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-[#002C54]">
                                    Showing {((laborers.current_page - 1) * laborers.per_page) + 1} to{' '}
                                    {Math.min(laborers.current_page * laborers.per_page, laborers.total)} of {laborers.total} results
                                </div>
                                <div className="flex gap-2">
                                    {laborers.current_page > 1 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/laborers', {
                                                ...filters,
                                                page: laborers.current_page - 1,
                                            })}
                                        >
                                            Previous
                                        </Button>
                                    )}
                                    {laborers.current_page < laborers.last_page && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.get('/admin/laborers', {
                                                ...filters,
                                                page: laborers.current_page + 1,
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
        </VelzonLayout>
    );
}
