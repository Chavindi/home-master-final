import React, { useState } from 'react';
import { Head, usePage, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    User, 
    Star, 
    DollarSign, 
    Calendar, 
    Clock, 
    MapPin,
    CheckCircle,
    XCircle,
    MessageSquare,
    Phone,
    Mail,
    Award,
    Briefcase,
    ChevronLeft,
    Filter,
    SortAsc,
    SortDesc
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    budget_min: number;
    budget_max: number;
    budget_type: string;
    status: string;
    customer: {
        id: number;
        name: string;
    };
}

interface LaborerProfile {
    experience_years: number;
    skills: string[];
    hourly_rate: number;
    rating: number;
    total_reviews: number;
    bio: string;
}

interface Laborer {
    id: number;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    laborerProfile?: LaborerProfile;
}

interface Bid {
    id: number;
    amount: number;
    amount_type: string;
    proposal: string;
    available_from: string;
    available_until: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
    created_at: string;
    laborer: Laborer;
}

interface PageProps {
    job: Job;
    bids: Bid[];
    auth: {
        user: {
            id: number;
            role: {
                name: string;
            };
        };
    };
}

export default function JobBids() {
    const { job, bids, auth } = usePage<PageProps>().props;
    const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
    const [showAcceptDialog, setShowAcceptDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [sortBy, setSortBy] = useState<'amount' | 'rating' | 'experience' | 'date'>('amount');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Jobs', href: '/my-jobs' },
        { title: job.title, href: `/jobs/${job.id}` },
        { title: 'Bids', href: `/jobs/${job.id}/bids` },
    ];

    // Check if user owns the job
    if (job.customer.id !== auth.user.id) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Access Denied" />
                <div className="flex items-center justify-center min-h-[400px]">
                    <Card className="max-w-md">
                        <CardContent className="text-center py-8">
                            <XCircle className="h-12 w-12 text-[#FF8000] mx-auto mb-4" />
                            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
                            <p className="text-[#004477]/70 mb-4">
                                You don't have permission to view bids for this job.
                            </p>
                            <Link href="/my-jobs">
                                <Button>Back to My Jobs</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        );
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> Pending</Badge>;
            case 'accepted':
                return <Badge className="bg-[#33CC88]/10 text-[#33CC88] flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Accepted</Badge>;
            case 'rejected':
                return <Badge variant="destructive" className="flex items-center gap-1"><XCircle className="h-3 w-3" /> Rejected</Badge>;
            case 'withdrawn':
                return <Badge variant="outline" className="flex items-center gap-1">Withdrawn</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const handleAcceptBid = (bid: Bid) => {
        setSelectedBid(bid);
        setShowAcceptDialog(true);
    };

    const handleRejectBid = (bid: Bid) => {
        setSelectedBid(bid);
        setShowRejectDialog(true);
    };

    const confirmAcceptBid = () => {
        if (selectedBid) {
            router.post(route('bids.accept', selectedBid.id), {}, {
                onSuccess: () => {
                    setShowAcceptDialog(false);
                    setSelectedBid(null);
                },
            });
        }
    };

    const confirmRejectBid = () => {
        if (selectedBid) {
            router.post(route('bids.reject', selectedBid.id), {}, {
                onSuccess: () => {
                    setShowRejectDialog(false);
                    setSelectedBid(null);
                },
            });
        }
    };

    // Sort and filter bids
    const filteredBids = bids
        .filter(bid => filterStatus === 'all' || bid.status === filterStatus)
        .sort((a, b) => {
            let aValue: any, bValue: any;
            
            switch (sortBy) {
                case 'amount':
                    aValue = a.amount;
                    bValue = b.amount;
                    break;
                case 'rating':
                    aValue = a.laborer.laborerProfile?.rating || 0;
                    bValue = b.laborer.laborerProfile?.rating || 0;
                    break;
                case 'experience':
                    aValue = a.laborer.laborerProfile?.experience_years || 0;
                    bValue = b.laborer.laborerProfile?.experience_years || 0;
                    break;
                case 'date':
                    aValue = new Date(a.created_at).getTime();
                    bValue = new Date(b.created_at).getTime();
                    break;
                default:
                    return 0;
            }
            
            if (sortOrder === 'asc') {
                return aValue - bValue;
            } else {
                return bValue - aValue;
            }
        });

    const pendingBids = bids.filter(bid => bid.status === 'pending');
    const acceptedBids = bids.filter(bid => bid.status === 'accepted');
    const rejectedBids = bids.filter(bid => bid.status === 'rejected');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Bids for ${job.title}`} />
            
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 overflow-x-auto">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href={route('jobs.show', job.id)} className="inline-flex items-center text-sm text-[#004477]/70 hover:text-[#002C54] mb-4">
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Back to Job
                        </Link>
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-[#002C54]">Bids for "{job.title}"</h1>
                                <p className="mt-2 text-[#004477]/70">
                                    Review and compare bids from qualified laborers
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm">
                                    <MessageSquare className="h-4 w-4 mr-2" />
                                    Message All
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Bids</CardTitle>
                                <Briefcase className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{bids.length}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                                <Clock className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{pendingBids.length}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Accepted</CardTitle>
                                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{acceptedBids.length}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Average Bid</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    ${pendingBids.length > 0 ? (pendingBids.reduce((sum, bid) => sum + bid.amount, 0) / pendingBids.length).toFixed(0) : 0}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filters and Sorting */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters & Sorting
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">Status:</span>
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value as any)}
                                        className="border rounded-md px-3 py-1 text-sm"
                                    >
                                        <option value="all">All</option>
                                        <option value="pending">Pending</option>
                                        <option value="accepted">Accepted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">Sort by:</span>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as any)}
                                        className="border rounded-md px-3 py-1 text-sm"
                                    >
                                        <option value="amount">Amount</option>
                                        <option value="rating">Rating</option>
                                        <option value="experience">Experience</option>
                                        <option value="date">Date</option>
                                    </select>
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                >
                                    {sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Bids List */}
                    <Tabs defaultValue="all" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="all">All ({bids.length})</TabsTrigger>
                            <TabsTrigger value="pending">Pending ({pendingBids.length})</TabsTrigger>
                            <TabsTrigger value="accepted">Accepted ({acceptedBids.length})</TabsTrigger>
                            <TabsTrigger value="rejected">Rejected ({rejectedBids.length})</TabsTrigger>
                        </TabsList>

                        <TabsContent value="all" className="space-y-4">
                            {filteredBids.length === 0 ? (
                                <Card>
                                    <CardContent className="text-center py-8">
                                        <MessageSquare className="h-12 w-12 text-[#004477]/50 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold mb-2">No bids found</h3>
                                        <p className="text-[#004477]/70">No bids match your current filters.</p>
                                    </CardContent>
                                </Card>
                            ) : (
                                filteredBids.map((bid) => (
                                    <Card key={bid.id} className="hover:shadow-md transition-shadow">
                                        <CardContent className="p-6">
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-start gap-4 flex-1">
                                                    <div className="w-12 h-12 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                                        {bid.laborer.avatar ? (
                                                            <img
                                                                src={bid.laborer.avatar}
                                                                alt={bid.laborer.name}
                                                                className="w-12 h-12 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <User className="h-6 w-6 text-[#004477]/70" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <h3 className="text-lg font-semibold">{bid.laborer.name}</h3>
                                                            {getStatusBadge(bid.status)}
                                                        </div>
                                                        
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                            <div className="flex items-center gap-2">
                                                                <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                                <span className="font-semibold">${bid.amount.toLocaleString()}</span>
                                                                <span className="text-sm text-[#004477]/70">({bid.amount_type})</span>
                                                            </div>
                                                            
                                                            {bid.laborer.laborerProfile && (
                                                                <>
                                                                    <div className="flex items-center gap-2">
                                                                        <Star className="h-4 w-4 text-[#004477]/70" />
                                                                        <span>{bid.laborer.laborerProfile?.rating || 0} ({bid.laborer.laborerProfile?.total_reviews || 0} reviews)</span>
                                                                    </div>
                                                                    
                                                                    <div className="flex items-center gap-2">
                                                                        <Award className="h-4 w-4 text-[#004477]/70" />
                                                                        <span>{bid.laborer.laborerProfile?.experience_years || 0} years experience</span>
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>

                                                        {bid.proposal && (
                                                            <div className="mb-4">
                                                                <h4 className="font-medium mb-2">Proposal:</h4>
                                                                <p className="text-[#002C54] text-sm leading-relaxed">{bid.proposal}</p>
                                                            </div>
                                                        )}

                                                        <div className="flex items-center gap-4 text-sm text-[#004477]/70">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-4 w-4" />
                                                                <span>Available from: {formatDate(bid.available_from)}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="h-4 w-4" />
                                                                <span>Posted: {formatDate(bid.created_at)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-2 ml-4">
                                                    {bid.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                onClick={() => handleAcceptBid(bid)}
                                                                className="bg-[#33CC88] hover:bg-[#66CC66]"
                                                                size="sm"
                                                            >
                                                                Accept
                                                            </Button>
                                                            <Button
                                                                onClick={() => handleRejectBid(bid)}
                                                                variant="outline"
                                                                size="sm"
                                                            >
                                                                Reject
                                                            </Button>
                                                        </>
                                                    )}
                                                    
                                                    <div className="flex gap-2">
                                                        <Button variant="outline" size="sm">
                                                            <Phone className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="outline" size="sm">
                                                            <Mail className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </TabsContent>

                        <TabsContent value="pending" className="space-y-4">
                            {pendingBids.map((bid) => (
                                <Card key={bid.id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-12 h-12 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                                    {bid.laborer.avatar ? (
                                                        <img
                                                            src={bid.laborer.avatar}
                                                            alt={bid.laborer.name}
                                                            className="w-12 h-12 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <User className="h-6 w-6 text-[#004477]/70" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-lg font-semibold">{bid.laborer.name}</h3>
                                                        {getStatusBadge(bid.status)}
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                            <span className="font-semibold">${bid.amount.toLocaleString()}</span>
                                                            <span className="text-sm text-[#004477]/70">({bid.amount_type})</span>
                                                        </div>
                                                        
                                                        {bid.laborer.laborerProfile && (
                                                            <>
                                                                <div className="flex items-center gap-2">
                                                                    <Star className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.rating || 0} ({bid.laborer.laborerProfile?.total_reviews || 0} reviews)</span>
                                                                </div>
                                                                
                                                                <div className="flex items-center gap-2">
                                                                    <Award className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.experience_years || 0} years experience</span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>

                                                    {bid.proposal && (
                                                        <div className="mb-4">
                                                            <h4 className="font-medium mb-2">Proposal:</h4>
                                                            <p className="text-[#002C54] text-sm leading-relaxed">{bid.proposal}</p>
                                                        </div>
                                                    )}

                                                    <div className="flex items-center gap-4 text-sm text-[#004477]/70">
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4" />
                                                            <span>Available from: {formatDate(bid.available_from)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="h-4 w-4" />
                                                            <span>Posted: {formatDate(bid.created_at)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2 ml-4">
                                                <Button
                                                    onClick={() => handleAcceptBid(bid)}
                                                    className="bg-[#33CC88] hover:bg-[#66CC66]"
                                                    size="sm"
                                                >
                                                    Accept
                                                </Button>
                                                <Button
                                                    onClick={() => handleRejectBid(bid)}
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    Reject
                                                </Button>
                                                
                                                <div className="flex gap-2">
                                                    <Button variant="outline" size="sm">
                                                        <Phone className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="outline" size="sm">
                                                        <Mail className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </TabsContent>

                        <TabsContent value="accepted" className="space-y-4">
                            {acceptedBids.map((bid) => (
                                <Card key={bid.id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-12 h-12 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                                    {bid.laborer.avatar ? (
                                                        <img
                                                            src={bid.laborer.avatar}
                                                            alt={bid.laborer.name}
                                                            className="w-12 h-12 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <User className="h-6 w-6 text-[#004477]/70" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-lg font-semibold">{bid.laborer.name}</h3>
                                                        {getStatusBadge(bid.status)}
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                            <span className="font-semibold">${bid.amount.toLocaleString()}</span>
                                                            <span className="text-sm text-[#004477]/70">({bid.amount_type})</span>
                                                        </div>
                                                        
                                                        {bid.laborer.laborerProfile && (
                                                            <>
                                                                <div className="flex items-center gap-2">
                                                                    <Star className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.rating || 0} ({bid.laborer.laborerProfile?.total_reviews || 0} reviews)</span>
                                                                </div>
                                                                
                                                                <div className="flex items-center gap-2">
                                                                    <Award className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.experience_years || 0} years experience</span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>

                                                    {bid.proposal && (
                                                        <div className="mb-4">
                                                            <h4 className="font-medium mb-2">Proposal:</h4>
                                                            <p className="text-[#002C54] text-sm leading-relaxed">{bid.proposal}</p>
                                                        </div>
                                                    )}

                                                    <div className="flex items-center gap-4 text-sm text-[#004477]/70">
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4" />
                                                            <span>Available from: {formatDate(bid.available_from)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="h-4 w-4" />
                                                            <span>Posted: {formatDate(bid.created_at)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 ml-4">
                                                <Button variant="outline" size="sm">
                                                    <Phone className="h-4 w-4" />
                                                </Button>
                                                <Button variant="outline" size="sm">
                                                    <Mail className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </TabsContent>

                        <TabsContent value="rejected" className="space-y-4">
                            {rejectedBids.map((bid) => (
                                <Card key={bid.id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-12 h-12 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                                    {bid.laborer.avatar ? (
                                                        <img
                                                            src={bid.laborer.avatar}
                                                            alt={bid.laborer.name}
                                                            className="w-12 h-12 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <User className="h-6 w-6 text-[#004477]/70" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-lg font-semibold">{bid.laborer.name}</h3>
                                                        {getStatusBadge(bid.status)}
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <DollarSign className="h-4 w-4 text-[#004477]/70" />
                                                            <span className="font-semibold">${bid.amount.toLocaleString()}</span>
                                                            <span className="text-sm text-[#004477]/70">({bid.amount_type})</span>
                                                        </div>
                                                        
                                                        {bid.laborer.laborerProfile && (
                                                            <>
                                                                <div className="flex items-center gap-2">
                                                                    <Star className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.rating || 0} ({bid.laborer.laborerProfile?.total_reviews || 0} reviews)</span>
                                                                </div>
                                                                
                                                                <div className="flex items-center gap-2">
                                                                    <Award className="h-4 w-4 text-[#004477]/70" />
                                                                    <span>{bid.laborer.laborerProfile?.experience_years || 0} years experience</span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>

                                                    {bid.proposal && (
                                                        <div className="mb-4">
                                                            <h4 className="font-medium mb-2">Proposal:</h4>
                                                            <p className="text-[#002C54] text-sm leading-relaxed">{bid.proposal}</p>
                                                        </div>
                                                    )}

                                                    <div className="flex items-center gap-4 text-sm text-[#004477]/70">
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4" />
                                                            <span>Available from: {formatDate(bid.available_from)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="h-4 w-4" />
                                                            <span>Posted: {formatDate(bid.created_at)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 ml-4">
                                                <Button variant="outline" size="sm">
                                                    <Phone className="h-4 w-4" />
                                                </Button>
                                                <Button variant="outline" size="sm">
                                                    <Mail className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Accept Bid Dialog */}
            <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Accept Bid</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to accept this bid? This will automatically reject all other bids for this job.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedBid && (
                        <div className="space-y-4">
                            <div className="bg-[#005C99]/550 p-4 rounded-lg">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                        {selectedBid.laborer.avatar ? (
                                            <img
                                                src={selectedBid.laborer.avatar}
                                                alt={selectedBid.laborer.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-5 w-5 text-[#004477]/70" />
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{selectedBid.laborer.name}</h4>
                                        <p className="text-sm text-[#004477]/70">${selectedBid.amount.toLocaleString()} - {selectedBid.amount_type}</p>
                                    </div>
                                </div>
                                {selectedBid.proposal && (
                                    <p className="text-sm text-[#002C54]">{selectedBid.proposal}</p>
                                )}
                            </div>
                            <div className="flex justify-end gap-3">
                                <Button variant="outline" onClick={() => setShowAcceptDialog(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={confirmAcceptBid} className="bg-[#33CC88] hover:bg-[#66CC66]">
                                    Accept Bid
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Reject Bid Dialog */}
            <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Bid</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to reject this bid? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedBid && (
                        <div className="space-y-4">
                            <div className="bg-[#005C99]/550 p-4 rounded-lg">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-[#005C99]/5 rounded-full flex items-center justify-center">
                                        {selectedBid.laborer.avatar ? (
                                            <img
                                                src={selectedBid.laborer.avatar}
                                                alt={selectedBid.laborer.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-5 w-5 text-[#004477]/70" />
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{selectedBid.laborer.name}</h4>
                                        <p className="text-sm text-[#004477]/70">${selectedBid.amount.toLocaleString()} - {selectedBid.amount_type}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={confirmRejectBid} variant="destructive">
                                    Reject Bid
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
