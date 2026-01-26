import { ErrorBoundary } from '@/components/error-boundary';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: (() => {
            try {
                const route = dashboard();
                // Check if route is an object with a 'url' property (RouteDefinition) or a string
                return (typeof route === 'object' && 'url' in route) ? route.url : route as string;
            } catch (error) {
                console.error('Route resolution failed:', error);
                return '/dashboard'; // Fallback URL
            }
        })(),
    },
];

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from '@inertiajs/react';
import { FileText, Megaphone, Video, ArrowRight, User, Users, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
    const [stats, setStats] = useState({ courses: 0, offers: 0, sessions: 0 });
    const [feed, setFeed] = useState([]);
    const [loadingFeed, setLoadingFeed] = useState(true);

    useEffect(() => {
        // Fetch summary data
        axios.get('/api/courses').then(res => setStats(prev => ({ ...prev, courses: res.data.length })));
        axios.get('/api/offers').then(res => setStats(prev => ({ ...prev, offers: res.data.length })));
        axios.get('/api/study-sessions').then(res => setStats(prev => ({ ...prev, sessions: res.data.length })));

        // Fetch Network Feed
        axios.get('/api/feed')
            .then(res => {
                setFeed(res.data);
                setLoadingFeed(false);
            })
            .catch(() => setLoadingFeed(false));
    }, []);

    const getFeedIcon = (type: string) => {
        switch (type) {
            case 'course': return <FileText className="h-5 w-5 text-blue-500" />;
            case 'offer': return <Megaphone className="h-5 w-5 text-orange-500" />;
            case 'announcement': return <CalendarIcon className="h-5 w-5 text-indigo-500" />;
            default: return <User className="h-5 w-5 text-gray-500" />;
        }
    };

    return (
        <ErrorBoundary>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Dashboard" />
                <div className="flex h-full flex-1 flex-col gap-6 p-6 overflow-y-auto">
                    {/* Welcome Section */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
                        <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
                        <p className="text-indigo-100 opacity-90">Your network is active. See what's new below.</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Link href="/courses" className="block group">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 group-hover:border-blue-400 transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                                        <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.courses}</span>
                                </div>
                                <h3 className="font-semibold text-gray-700 dark:text-gray-300">Courses</h3>
                            </div>
                        </Link>
                        {/* ... other stats ... */}
                    </div>

                    {/* Network Activity Feed */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <Users className="mr-2 h-5 w-5 text-indigo-500" />
                                Your Network Activity
                            </h2>

                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                                {loadingFeed ? (
                                    <div className="p-12 text-center text-gray-400">Loading feed...</div>
                                ) : feed.length === 0 ? (
                                    <div className="p-12 text-center text-gray-400 italic">
                                        No recent activity. Start by following sponsors or making friends!
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {feed.map((item: any) => (
                                            <div key={`${item.feed_type}-${item.id}`} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                                <div className="flex items-start">
                                                    <div className="mt-1 mr-4">
                                                        {getFeedIcon(item.feed_type)}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                                {item.feed_type === 'course' ? 'New Course shared' :
                                                                    item.feed_type === 'offer' ? 'New Sponsor Offer' :
                                                                        'New Event/Update'}
                                                            </p>
                                                            <span className="text-[10px] text-gray-400">
                                                                {new Date(item.created_at).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{item.title}</p>
                                                        <div className="mt-2 flex items-center text-xs text-gray-500">
                                                            <span className="font-medium text-indigo-600 dark:text-indigo-400 mr-2">
                                                                @{item.user.company_name || item.user.name}
                                                            </span>
                                                            {item.subject && <span>• {item.subject}</span>}
                                                            {item.type && <span className="capitalize">• {item.type}</span>}
                                                        </div>
                                                    </div>
                                                    <Link href={item.feed_type === 'course' ? '/courses' : item.feed_type === 'offer' ? '/offers' : '/announcements'}>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <ArrowRight className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Social Sidebar */}
                        <div className="space-y-6">
                            <Card className="bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/30">
                                <CardHeader className="pb-3 text-center">
                                    <User className="h-10 w-10 text-indigo-500 mx-auto mb-2" />
                                    <CardTitle className="text-lg">Build Your Network</CardTitle>
                                    <CardDescription>Follow sponsors to see their exclusive offers here.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button asChild className="w-full shadow-md" variant="default">
                                        <Link href="/users">Find Users & Sponsors</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </AppLayout>
        </ErrorBoundary>
    );
}
