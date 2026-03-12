import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Users, Megaphone, TrendingUp, Search, Zap, Handshake, Percent, Loader2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import CreatePostModal from '@/components/feed/CreatePostModal';

const breadcrumbs = [{ title: 'Brand Feed', href: '/sponsor/dashboard' }];

export default function SponsorDashboard() {
    const { token, user } = useAuth();
    const [stats, setStats] = useState({ reach: 0, redemptions: 0, activePartners: 0, application_count: 0 });
    const [sponsorships, setSponsorships] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    useEffect(() => {
        fetchData();
    }, [token]);

    const fetchData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [statsRes, sponsorshipsRes] = await Promise.all([
                axios.get('/api/professional/stats', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/professional/sponsorships', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            setStats({
                reach: statsRes.data.talent_count * 4,
                redemptions: statsRes.data.active_offers * 15,
                activePartners: statsRes.data.active_sponsorships_count || 0,
                application_count: statsRes.data.application_count || 0
            });
            setSponsorships(sponsorshipsRes.data);
        } catch (err) {
            console.error('Error fetching sponsor data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSponsorshipStatus = async (id: number, status: 'accepted' | 'rejected') => {
        setActionLoading(id);
        try {
            await axios.post(`/api/professional/sponsorships/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Sponsorship ${status === 'accepted' ? 'Accepted' : 'Refused'}`);
            fetchData();
        } catch (err) {
            console.error('Failed to update status', err);
            toast.error('Operation failed.');
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sponsor Dashboard" />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-10">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Brand Dashboard</h1>
                            <p className="text-gray-500">Engage the campus community through deals and club partnerships.</p>
                        </div>
                        <div className="flex gap-4">
                            <CreatePostModal token={token || ''} user={user} />
                            <Button className="rounded-full bg-orange-600 hover:bg-orange-700 shadow-lg h-12 px-8 font-bold italic uppercase tracking-wider text-xs text-white">
                                <PlusIcon className="mr-2 h-4 w-4" /> Create New Deal
                            </Button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600">
                                    <Zap size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Monthly Reach</p>
                                    <h4 className="text-2xl font-bold">{stats.reach} Students</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600">
                                    <Percent size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Deal Redemptions</p>
                                    <h4 className="text-2xl font-bold">{stats.redemptions} Total</h4>
                                </div>
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600">
                                    <Handshake size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Active Partners</p>
                                    <h4 className="text-2xl font-bold">{stats.activePartners} Clubs</h4>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Main Content: Deals Performance */}
                        <div className="lg:col-span-12 space-y-12">

                            {/* Sponsorship Pipeline */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-black italic tracking-tighter uppercase">Club Partnership Hub</h2>
                                    <div className="h-px flex-1 mx-8 bg-gray-100 dark:bg-gray-800" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {sponsorships.map((s) => (
                                        <Card key={s.id} className="rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-900 group overflow-hidden relative border border-transparent hover:border-orange-100 transition-colors">
                                            <div className="p-10">
                                                <div className="flex justify-between items-start mb-8">
                                                    <div className="flex items-center gap-5">
                                                        <div className="h-16 w-16 rounded-[1.8rem] bg-orange-50 text-orange-600 flex items-center justify-center font-black text-2xl shadow-sm group-hover:rotate-6 transition-transform">
                                                            {s.club?.name?.[0]}
                                                        </div>
                                                        <div>
                                                            <h4 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white uppercase leading-tight">{s.club?.name}</h4>
                                                            <div className="flex gap-3 mt-1">
                                                                <Badge className={`border-none font-black text-[9px] uppercase tracking-widest ${s.status === 'accepted' ? 'bg-green-50 text-green-600' :
                                                                    s.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'
                                                                    }`}>
                                                                    {s.status}
                                                                </Badge>
                                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">ID: #SP-{s.id}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right font-black">
                                                        <p className="text-3xl text-gray-900 dark:text-white italic tracking-tighter">${s.amount}</p>
                                                        <p className="text-[9px] text-gray-300 uppercase tracking-widest">Target Capital</p>
                                                    </div>
                                                </div>

                                                <div className="bg-gray-50 dark:bg-black/40 p-8 rounded-[2rem] mb-10 border border-gray-100 dark:border-gray-800">
                                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4">Sponsorship Plan & Strategy</p>
                                                    <p className="text-gray-600 dark:text-gray-400 font-medium italic leading-relaxed text-sm">
                                                        "{s.contract_details || 'The club has requested sponsorship with standard engagement terms.'}"
                                                    </p>
                                                </div>

                                                {s.status === 'pending' && (
                                                    <div className="flex gap-4">
                                                        <Button
                                                            onClick={() => handleSponsorshipStatus(s.id, 'accepted')}
                                                            disabled={actionLoading === s.id}
                                                            className="flex-1 h-16 rounded-[1.5rem] bg-orange-600 hover:bg-orange-700 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-100"
                                                        >
                                                            {actionLoading === s.id ? <Loader2 className="animate-spin" /> : 'Accept Proposal'}
                                                        </Button>
                                                        <Button
                                                            onClick={() => handleSponsorshipStatus(s.id, 'rejected')}
                                                            disabled={actionLoading === s.id}
                                                            variant="outline"
                                                            className="h-16 px-8 rounded-[1.5rem] border-red-100 text-red-500 hover:bg-red-50 font-black text-sm uppercase tracking-widest"
                                                        >
                                                            X
                                                        </Button>
                                                    </div>
                                                )}

                                                <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:scale-125 transition-transform">
                                                    <Handshake size={150} />
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                    {sponsorships.length === 0 && (
                                        <div className="col-span-2 py-32 text-center bg-white/50 border-2 border-dashed border-gray-100 rounded-[4rem]">
                                            <p className="font-black text-gray-300 uppercase tracking-widest text-xs">No sponsorship signals in pipeline.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Card className="rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-800 overflow-hidden">
                                <CardHeader className="p-10 border-b border-gray-50 dark:border-gray-700/50">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="text-3xl font-black italic tracking-tighter uppercase">Brand Presence</CardTitle>
                                            <CardDescription className="text-gray-400 font-medium mt-1">Track how students are interacting with your active deals.</CardDescription>
                                        </div>
                                        <Button variant="outline" className="rounded-2xl h-12 border-orange-100 text-orange-600 font-bold" asChild>
                                            <Link href="/offers">Manage Performance</Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                        {[1, 2].map((i) => (
                                            <div key={i} className="flex items-center justify-between p-10 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all group">
                                                <div className="flex items-center space-x-6">
                                                    <div className="h-16 w-16 rounded-[1.5rem] bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center font-black text-orange-600 text-lg shadow-sm group-hover:scale-110 transition-transform">20%</div>
                                                    <div>
                                                        <p className="font-black text-xl text-gray-900 dark:text-white italic tracking-tight uppercase group-hover:text-orange-600 transition-colors">Elite Student Discount #{i}</p>
                                                        <div className="flex gap-4 mt-2">
                                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">342 clicks</p>
                                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">•</p>
                                                            <p className="text-xs text-orange-500 font-bold uppercase tracking-widest">12 redemptions</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" className="rounded-2xl h-12 px-8 text-gray-300 font-bold hover:text-orange-600">Full Analytics</Button>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function PlusIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    )
}
