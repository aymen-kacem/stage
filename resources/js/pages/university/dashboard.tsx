import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Users, Briefcase, Megaphone, TrendingUp, Search, UserCheck, GraduationCap, Loader2, Plus } from 'lucide-react';
import axios from 'axios';
import CreatePostModal from '@/components/feed/CreatePostModal';

const breadcrumbs = (userType: string) => [
    { title: userType === 'publisher' ? 'Publisher Hub' : 'Institutional Suite', href: '/university/dashboard' }
];

export default function UniversityDashboard() {
    const { token, user } = useAuth();
    const [stats, setStats] = useState({ talent: 0, applications: 0, partnerships: 0 });
    const [talent, setTalent] = useState<any[]>([]);
    const [loadingStats, setLoadingStats] = useState(true);
    const [loadingTalent, setLoadingTalent] = useState(true);

    useEffect(() => {
        if (!token) return;

        if (user && !['university', 'publisher'].includes(user.user_type)) {
            const path = user.user_type === 'student' ? '/dashboard' : `/${user.user_type}/dashboard`;
            router.visit(path);
            return;
        }

        // Fetch Stats
        axios.get('/api/professional/stats', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setStats({
                    talent: res.data.talent_count,
                    applications: res.data.application_count || 0,
                    partnerships: res.data.active_sponsorships_count || 0
                });
            })
            .catch(err => console.error('Error fetching university stats:', err))
            .finally(() => setLoadingStats(false));

        // Fetch Recent Talent
        axios.get('/api/professional/talent', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setTalent(res.data.slice(0, 3));
            })
            .catch(err => console.error('Error fetching talent for dashboard:', err))
            .finally(() => setLoadingTalent(false));
    }, [token, user]);

    return (
        <AppLayout breadcrumbs={breadcrumbs(user?.user_type || 'university')}>
            <Head title={user?.user_type === 'publisher' ? "Publisher Dashboard" : "University Dashboard"} />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-10">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center gap-4">
                             <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl rotate-3">
                                <GraduationCap size={32} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">
                                    {user?.user_type === 'publisher' ? 'Publisher Dashboard' : 'Institutional Suite'}
                                </h1>
                                <p className="text-gray-500 font-medium">Manage corporate relations, career services, and campus talent.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <CreatePostModal token={token || ''} user={user} />
                            <Link href="/university/job-postings" className="inline-flex">
                                <Button className="rounded-full bg-black hover:bg-gray-900 shadow-lg h-12 px-8 font-bold italic uppercase tracking-wider text-xs">
                                    <Briefcase className="mr-2 h-4 w-4" /> Post Career Opportunity
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform duration-500">
                            <div className="flex items-center space-x-6">
                                <div className="h-16 w-16 rounded-[1.5rem] bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                                    <Users size={32} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1">Student Body</p>
                                    <h4 className="text-3xl font-black text-gray-900 dark:text-white italic">{stats.talent} Engaged</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform duration-500">
                            <div className="flex items-center space-x-6">
                                <div className="h-16 w-16 rounded-[1.5rem] bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600">
                                    <UserCheck size={32} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1">Applications</p>
                                    <h4 className="text-3xl font-black text-gray-900 dark:text-white italic">{stats.applications} Active</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform duration-500">
                            <div className="flex items-center space-x-6">
                                <div className="h-16 w-16 rounded-[1.5rem] bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600">
                                    <Megaphone size={32} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1">Corporate Partners</p>
                                    <h4 className="text-3xl font-black text-gray-900 dark:text-white italic">{stats.partnerships} Linked</h4>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Main Content: Talent Search */}
                        <div className="lg:col-span-8 space-y-8">
                            <Card className="rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden">
                                <CardHeader className="border-b border-gray-50 dark:border-gray-700/50 p-10 pb-6">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Rising Talent</CardTitle>
                                            <CardDescription className="font-medium text-gray-400">Discover exceptional students matching institution criteria.</CardDescription>
                                        </div>
                                        <Button variant="ghost" size="sm" asChild className="rounded-xl font-bold text-indigo-600">
                                            <Link href="/users">Browse Academy <TrendingUp className="ml-2 h-4 w-4" /></Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                        {loadingTalent ? (
                                            <div className="p-20 text-center">
                                                <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mx-auto mb-4" />
                                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">Synchronizing Academy Roster</p>
                                            </div>
                                        ) : talent.length === 0 ? (
                                            <div className="p-20 text-center">
                                                <p className="text-gray-400 font-bold italic">No students identified in the ecosystem yet.</p>
                                            </div>
                                        ) : (
                                            talent.map((student) => (
                                                <div key={student.id} className="flex items-center justify-between p-8 hover:bg-gray-50 dark:hover:bg-gray-700/10 transition-colors group">
                                                    <div className="flex items-center space-x-6">
                                                        <div className="h-16 w-16 rounded-[1.5rem] bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center font-black text-indigo-600 text-xl shadow-inner group-hover:rotate-6 transition-transform">
                                                            {student.name[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-gray-900 dark:text-white italic text-lg uppercase tracking-tight">{student.name}</p>
                                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{student.bio || 'Future Innovator • Academy Member'}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        <Button variant="outline" size="sm" asChild className="rounded-2xl h-12 px-6 font-bold border-2 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-all text-xs uppercase italic tracking-wider">
                                                            <Link href={`/profile/${student.id}`}>Review File</Link>
                                                        </Button>
                                                        <Button size="sm" className="rounded-2xl h-12 px-6 bg-black hover:bg-indigo-600 text-white font-bold transition-all text-xs uppercase italic tracking-wider">Fast-Track</Button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-4 space-y-8">
                            <Card className="rounded-[3rem] border-none shadow-premium bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white p-10 relative overflow-hidden group">
                                <div className="absolute -top-10 -right-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                                    <GraduationCap size={200} />
                                </div>
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4">Nexus Analytics</h3>
                                <p className="text-sm font-medium text-indigo-100 opacity-90 leading-relaxed mb-8">Analyze student engagement metrics and optimize institutional career pathways.</p>
                                <Button className="w-full h-14 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 font-black italic uppercase tracking-widest text-xs shadow-2xl">
                                    Generate Report
                                </Button>
                            </Card>

                            <Card className="rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-800 p-10">
                                <h3 className="font-black italic uppercase tracking-tighter text-xl mb-4">Event Broadcast</h3>
                                <p className="text-sm font-medium text-gray-400 mb-8 leading-relaxed">Publish official campus-wide announcements and career fairs.</p>
                                <Button variant="outline" className="w-full h-14 rounded-2xl border-2 border-dashed border-gray-200 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-black italic uppercase tracking-widest text-xs" asChild>
                                    <Link href="/announcements/create">Create Broadcast</Link>
                                </Button>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.03), 0 30px 60px -30px rgba(0,0,0,0.05), inset 0 0 0 1px rgba(255,255,255,0.5);
                }
                .dark .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.5), 0 30px 60px -30px rgba(0,0,0,0.7);
                }
            ` }} />
        </AppLayout>
    );
}
