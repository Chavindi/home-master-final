import React, { useState } from 'react';
import { Head, usePage, Link, router } from '@inertiajs/react';
import { 
    Briefcase, 
    Calendar, 
    DollarSign, 
    MapPin, 
    Clock, 
    Users,
    Eye,
    Edit,
    Trash2,
    Plus,
    CheckCircle,
    XCircle,
    AlertCircle,
    TrendingUp,
    MessageSquare
} from 'lucide-react';
import VelzonLayout from '@/layouts/velzon-layout';


interface Job {
    id: number;
    title: string;
    description: string;
    location: string;
    urgency: string;
    budget_min: number;
    budget_max: number;
    budget_type: string;
    preferred_date: string;
    status: string;
    created_at: string;
    photos: string[];
    bids: Array<{
        id: number;
        amount: number;
        status: string;
        laborer: {
            id: number;
            name: string;
        };
    }>;
    bids_count: number;
}

interface PageProps {
    jobs: {
        data: Job[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    stats: {
        total_jobs: number;
        active_jobs: number;
        completed_jobs: number;
        total_spent: number;
    };
}

export default function MyJobs() {
    const { jobs, stats } = usePage<PageProps>().props;
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    // Ensure stats exists with default values
    const safeStats = stats || {
        total_jobs: 0,
        active_jobs: 0,
        completed_jobs: 0,
        total_spent: 0,
    };

    // Ensure jobs exists with default values
    const safeJobs = jobs || {
        data: [],
        current_page: 1,
        last_page: 1,
        per_page: 20,
        total: 0,
    };

    const urgencyColors = {
        low: 'bg-[#33CC88]/10 text-[#33CC88]',
        medium: 'bg-[#FFCC00]/10 text-[#FFCC00]',
        high: 'bg-[#FF8000]/10 text-[#FF8000]',
        urgent: 'bg-[#E67300]/10 text-[#E67300]',
    };

    const urgencyLabels = {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
        urgent: 'Urgent',
    };

    const statusColors = {
        open: 'bg-[#008ACC]/10 text-[#008ACC]',
        in_progress: 'bg-[#FFCC00]/10 text-[#FFCC00]',
        completed: 'bg-[#33CC88]/10 text-[#33CC88]',
        cancelled: 'bg-[#FF8000]/10 text-[#FF8000]',
    };

    const statusLabels = {
        open: 'Open',
        in_progress: 'In Progress',
        completed: 'Completed',
        cancelled: 'Cancelled',
    };

    const handleDeleteJob = () => {
        if (selectedJob) {
            router.delete(route('jobs.destroy', selectedJob.id), {
                onSuccess: () => {
                    setShowDeleteDialog(false);
                    setSelectedJob(null);
                },
            });
        }
    };

    const filteredJobs = safeJobs.data.filter(job => {
        if (activeTab === 'all') return true;
        return job.status === activeTab;
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <VelzonLayout>
            <Head title="My Jobs" />
            
            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#002C54]">My Jobs</h4>
                <div className="flex items-center">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="flex items-center space-x-2">
                            <li>
                                <a href="/dashboard" className="text-[#008ACC] hover:text-[#005C99] no-underline text-sm">Dashboard</a>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <span className="text-[#004477]/70 text-sm">My Jobs</span>
                            </li>
                        </ol>
                    </nav>
                </div>
            </div>
            
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold text-[#002C54]">My Jobs</h1>
                        <p className="text-[#004477]/70 mt-1">
                            Manage your posted jobs and track their progress
                        </p>
                    </div>
                    <Link href={route('jobs.create')} className="no-underline">
                        <button className="px-4 py-2 bg-[#008ACC] text-white rounded-xl hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] flex items-center transition">
                            <Plus className="h-4 w-4 mr-2" />
                            Post New Job
                        </button>
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#004477]/70">Total Jobs</p>
                                <p className="text-2xl font-bold text-[#002C54]">{safeStats.total_jobs}</p>
                            </div>
                            <Briefcase className="h-8 w-8 text-[#008ACC]" />
                        </div>
                    </div>

                    <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#004477]/70">Active Jobs</p>
                                <p className="text-2xl font-bold text-[#002C54]">{safeStats.active_jobs}</p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-[#33CC88]" />
                        </div>
                    </div>

                    <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#004477]/70">Completed</p>
                                <p className="text-2xl font-bold text-[#002C54]">{safeStats.completed_jobs}</p>
                            </div>
                            <CheckCircle className="h-8 w-8 text-[#33CC88]" />
                        </div>
                    </div>

                    <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-[#004477]/70">Total Spent</p>
                                <p className="text-2xl font-bold text-[#002C54]">{formatCurrency(safeStats.total_spent)}</p>
                            </div>
                            <DollarSign className="h-8 w-8 text-[#FFCC00]" />
                        </div>
                    </div>
                </div>

                {/* Jobs List */}
                <div className="rounded-2xl shadow-sm border border-[#FFCC00]/10 bg-white">
                    <div className="bg-[#005C99]/5 px-6 py-4 border-b border-[#005C99]/10">
                        <div className="flex space-x-1">
                            <button
                                onClick={() => setActiveTab('all')}
                                className={`px-4 py-2 text-sm font-medium rounded-md ${
                                    activeTab === 'all'
                                        ? 'bg-[#008ACC] text-white'
                                        : 'text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/10'
                                }`}
                            >
                                All Jobs ({safeJobs.total})
                            </button>
                            <button
                                onClick={() => setActiveTab('open')}
                                className={`px-4 py-2 text-sm font-medium rounded-md ${
                                    activeTab === 'open'
                                        ? 'bg-[#008ACC] text-white'
                                        : 'text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/10'
                                }`}
                            >
                                Open ({safeJobs.data.filter(j => j.status === 'open').length})
                            </button>
                            <button
                                onClick={() => setActiveTab('in_progress')}
                                className={`px-4 py-2 text-sm font-medium rounded-md ${
                                    activeTab === 'in_progress'
                                        ? 'bg-[#008ACC] text-white'
                                        : 'text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/10'
                                }`}
                            >
                                In Progress ({safeJobs.data.filter(j => j.status === 'in_progress').length})
                            </button>
                            <button
                                onClick={() => setActiveTab('completed')}
                                className={`px-4 py-2 text-sm font-medium rounded-md ${
                                    activeTab === 'completed'
                                        ? 'bg-[#008ACC] text-white'
                                        : 'text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/10'
                                }`}
                            >
                                Completed ({safeJobs.data.filter(j => j.status === 'completed').length})
                            </button>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {filteredJobs.map((job) => (
                                <div key={job.id} className="border border-[#FFCC00]/10 rounded-2xl p-6 hover:shadow-md transition-shadow">
                                    <div className="flex flex-col lg:flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-xl font-semibold text-[#002C54]">{job.title}</h3>
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${urgencyColors[job.urgency as keyof typeof urgencyColors]}`}>
                                                        {urgencyLabels[job.urgency as keyof typeof urgencyLabels]}
                                                    </span>
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[job.status as keyof typeof statusColors]}`}>
                                                        {statusLabels[job.status as keyof typeof statusLabels]}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <p className="text-[#004477]/70 mb-3 line-clamp-2">{job.description}</p>
                                            
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-[#004477]/70 mb-3">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{job.location}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <DollarSign className="h-4 w-4" />
                                                    <span>${job.budget_min} - ${job.budget_max}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    <span>{formatDate(job.preferred_date)}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users className="h-4 w-4" />
                                                    <span>{job.bids_count} bids</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex flex-col items-end gap-3">
                                            <div className="text-right">
                                                <div className="text-sm text-[#004477]/70">
                                                    Posted {formatDate(job.created_at)}
                                                </div>
                                            </div>
                                            
                                            <div className="flex gap-2">
                                                <Link href={route('jobs.show', job.id)} className="no-underline">
                                                    <button className="px-3 py-1 border border-[#005C99]/20 text-[#004477] rounded-xl hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] text-sm flex items-center transition">
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View
                                                    </button>
                                                </Link>
                                                {job.status === 'open' && (
                                                    <>
                                                        <Link href={route('jobs.edit', job.id)} className="no-underline">
                                                            <button className="px-3 py-1 border border-[#005C99]/20 text-[#004477] rounded-xl hover:bg-[#005C99]/5 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] text-sm flex items-center transition">
                                                                <Edit className="h-4 w-4 mr-1" />
                                                                Edit
                                                            </button>
                                                        </Link>
                                                        <button
                                                            className="px-3 py-1 border border-[#FF8000]/20 text-[#FF8000] rounded-xl hover:bg-[#FF8000]/5 focus:outline-none focus:ring-2 focus:ring-[#FF8000] text-sm flex items-center transition"
                                                            onClick={() => {
                                                                setSelectedJob(job);
                                                                setShowDeleteDialog(true);
                                                            }}
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-1" />
                                                            Delete
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {filteredJobs.length === 0 && (
                                <div className="text-center py-12">
                                    <Briefcase className="h-12 w-12 mx-auto text-[#004477]/50 mb-4" />
                                    <h3 className="text-lg font-medium mb-2 text-[#002C54]">No jobs found</h3>
                                    <p className="text-[#004477]/70 mb-4">
                                        {activeTab === 'all' 
                                            ? "You haven't posted any jobs yet."
                                            : `No ${activeTab.replace('_', ' ')} jobs found.`
                                        }
                                    </p>
                                    {activeTab === 'all' && (
                                        <Link href={route('jobs.create')} className="no-underline">
                                            <button className="px-4 py-2 bg-[#008ACC] text-white rounded-xl hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] flex items-center transition">
                                                <Plus className="h-4 w-4 mr-2" />
                                                Post Your First Job
                                            </button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteDialog && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                            <h3 className="text-lg font-semibold text-[#002C54]900 mb-2">Delete Job</h3>
                            <p className="text-[#002C54]600 mb-6">
                                Are you sure you want to delete "{selectedJob?.title}"? This action cannot be undone.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowDeleteDialog(false)}
                                    className="px-4 py-2 border border-[#005C99]/20300 text-[#002C54]700 rounded-md hover:bg-[#005C99]/550 focus:outline-none focus:ring-2 focus:ring-[#FFCC00]500"
                                >
                                Cancel
                                </button>
                                <button
                                    onClick={handleDeleteJob}
                                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                                >
                                Delete Job
                                </button>
                            </div>
                        </div>
            </div>
                )}
            </div>
        </VelzonLayout>
    );
}
