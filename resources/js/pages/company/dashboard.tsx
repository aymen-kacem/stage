import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Users, Briefcase, Megaphone, TrendingUp, Search, UserCheck } from 'lucide-react';
import axios from 'axios';
import CreatePostModal from '@/components/feed/CreatePostModal';

const breadcrumbs = [{ title: 'Recruiter Suite', href: '/company/dashboard' }];

export default function CompanyDashboard() {
    const { token, user } = useAuth();
    const [stats, setStats] = useState({ talent: 0, applications: 0, sponsorships: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) return;

        axios.get('/api/professional/stats', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setStats({
                    talent: res.data.talent,
                    applications: res.data.applications || 0,
                    sponsorships: res.data.active_sponsorships || 0
                });
            })
            .catch(err => console.error('Error fetching company stats:', err))
            .finally(() => setLoading(false));
    }, [token]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Recruiter Dashboard" />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-10">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Recruiter Suite</h1>
                            <p className="text-gray-500">Manage your talent pipeline and campus partnerships.</p>
                        </div>
                        <div className="flex gap-4">
                            <CreatePostModal token={token || ''} user={user} />
                            <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg h-12 px-8 font-bold italic uppercase tracking-wider text-xs">
                                <Briefcase className="mr-2 h-4 w-4" /> Post New Internship
                            </Button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                                    <Users size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Talent Pool</p>
                                    <h4 className="text-2xl font-bold">{stats.talent} Students</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600">
                                    <UserCheck size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Active Swipes</p>
                                    <h4 className="text-2xl font-bold">{stats.applications} Pending</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600">
                                    <Megaphone size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Club Sponsorships</p>
                                    <h4 className="text-2xl font-bold">{stats.sponsorships} Active</h4>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Main Content: Talent Search */}
                        <div className="lg:col-span-8 space-y-8">
                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden">
                                <CardHeader className="border-b border-gray-50 dark:border-gray-700/50 pb-6">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="text-xl">Top Talent Matches</CardTitle>
                                            <CardDescription>Handpicked students based on your active listings.</CardDescription>
                                        </div>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href="/users" className="text-indigo-600">Browse All <TrendingUp className="ml-1 h-3 w-3" /></Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                                <div className="flex items-center space-x-4">
                                                    <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center font-black text-indigo-600">S{i}</div>
                                                    <div>
                                                        <p className="font-bold text-gray-900 dark:text-white">Student Match #{i}</p>
                                                        <p className="text-xs text-gray-500">React • Tailwind • Node.js</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Button variant="outline" size="sm" className="rounded-full text-xs">View CV</Button>
                                                    <Button size="sm" className="rounded-full text-xs">Invite</Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar: Club Rankings */}
                        <div className="lg:col-span-4 space-y-8">
                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6">
                                <h3 className="text-lg font-bold mb-2">Campus Analytics</h3>
                                <p className="text-xs text-indigo-100 opacity-80 mb-6">Discovery which clubs are trending this month to maximize your sponsorship ROI.</p>
                                <Button className="w-full rounded-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold">
                                    View Top Clubs
                                </Button>
                            </Card>

                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                                <h3 className="font-bold mb-4">Post a Shoutout</h3>
                                <p className="text-xs text-gray-500 mb-4">Post a campus-wide announcement about your latest openings.</p>
                                <Button variant="outline" className="w-full rounded-full border-dashed" asChild>
                                    <Link href="/announcements/create">Create Announcement</Link>
                                </Button>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
