import React from 'react';
import { Head } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    TrendingUp, 
    DollarSign,
    Users,
    Star,
    BarChart3,
    Calendar
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin Dashboard', href: '/admin' },
    { title: 'Analytics', href: '/admin/reports' },
];

interface MonthlyRevenue {
    month: number;
    total: number;
}

interface TopLaborer {
    id: number;
    name: string;
    completed_jobs: number;
    reviews_received_avg_rating: number;
}

interface JobCategory {
    required_skills: string;
    count: number;
}

interface Props {
    monthlyRevenue: MonthlyRevenue[];
    topLaborers: TopLaborer[];
    jobCategories: JobCategory[];
}

export default function AdminReports({ monthlyRevenue, topLaborers, jobCategories }: Props) {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const getMonthName = (monthNumber: number) => {
        const months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return months[monthNumber - 1] || 'Unknown';
    };

    const totalRevenue = monthlyRevenue.reduce((sum, item) => sum + item.total, 0);
    const averageRevenue = totalRevenue / Math.max(monthlyRevenue.length, 1);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analytics" />
            
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Analytics</h1>
                        <p className="text-muted-foreground">
                            Business insights and performance metrics
                        </p>
                    </div>
                </div>

                {/* Revenue Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                            <p className="text-xs text-muted-foreground">
                                All time revenue
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Average Monthly Revenue</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(averageRevenue)}</div>
                            <p className="text-xs text-muted-foreground">
                                Per month average
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Revenue Growth</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {monthlyRevenue.length >= 2 
                                    ? `${((monthlyRevenue[monthlyRevenue.length - 1]?.total / Math.max(monthlyRevenue[monthlyRevenue.length - 2]?.total, 1) - 1) * 100).toFixed(1)}%`
                                    : 'N/A'
                                }
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Month over month
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Monthly Revenue Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Revenue</CardTitle>
                        <CardDescription>
                            Revenue trends over the past year
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {monthlyRevenue.length > 0 ? (
                            <div className="space-y-4">
                                {monthlyRevenue.map((item) => (
                                    <div key={item.month} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-5 w-5 text-[#008ACC]" />
                                            <span className="font-medium">{getMonthName(item.month)}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-semibold">{formatCurrency(item.total)}</div>
                                            <div className="text-sm text-[#004477]/70">
                                                {((item.total / totalRevenue) * 100).toFixed(1)}% of total
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-[#004477]/70">
                                No revenue data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Top Performing Laborers */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Performing Laborers</CardTitle>
                        <CardDescription>
                            Laborers with the most completed jobs
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {topLaborers.length > 0 ? (
                            <div className="space-y-4">
                                {topLaborers.map((laborer, index) => (
                                    <div key={laborer.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center justify-center w-8 h-8 bg-[#008ACC]/10 text-[#008ACC] rounded-full font-semibold">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className="font-medium">{laborer.name}</div>
                                                <div className="text-sm text-[#004477]/70">
                                                    {laborer.completed_jobs} completed jobs
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Star className="h-4 w-4 text-yellow-500" />
                                            <span className="font-medium">
                                                {laborer.reviews_received_avg_rating ? Number(laborer.reviews_received_avg_rating).toFixed(1) : 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-[#004477]/70">
                                No laborer data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Job Categories Analysis */}
                <Card>
                    <CardHeader>
                        <CardTitle>Popular Job Categories</CardTitle>
                        <CardDescription>
                            Most requested skills and job types
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {jobCategories.length > 0 ? (
                            <div className="space-y-4">
                                {jobCategories.map((category, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center justify-center w-8 h-8 bg-[#33CC88]/10 text-[#33CC88] rounded-full font-semibold">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className="font-medium">{category.required_skills}</div>
                                                <div className="text-sm text-[#004477]/70">
                                                    {category.count} jobs posted
                                                </div>
                                            </div>
                                        </div>
                                        <Badge variant="outline">
                                            {category.count} jobs
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-[#004477]/70">
                                No job category data available
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
