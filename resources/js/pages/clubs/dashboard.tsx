import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Club, ClubRoleOpening } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, Users, Calendar, Briefcase, DollarSign, Check, X, Plus, Send, FileText, Upload, TrendingUp, ShieldCheck, Zap, Sparkles, Settings, ArrowRight, Handshake } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

function SimpleTabs({ tabs, activeTab, onChange }: { tabs: string[], activeTab: string, onChange: (t: string) => void }) {
    return (
        <div className="flex space-x-2 bg-gray-100/50 dark:bg-gray-800/50 p-1.5 rounded-[1.5rem] mb-8 w-fit border border-gray-100 dark:border-gray-800">
            {tabs.map(tab => (
                <button
                    key={tab}
                    onClick={() => onChange(tab)}
                    className={`px-6 py-2.5 font-black text-xs uppercase tracking-widest rounded-2xl transition-all relative ${activeTab === tab
                        ? 'text-indigo-600'
                        : 'text-gray-400 hover:text-gray-600'
                        }`}
                >
                    {activeTab === tab && (
                        <motion.div
                            layoutId="activeTab"
                            className="absolute inset-0 bg-white dark:bg-gray-700 rounded-2xl shadow-sm z-0"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                    )}
                    <span className="relative z-10">{tab}</span>
                </button>
            ))}
        </div>
    );
}

export default function ClubDashboard({ id }: { id: string }) {
    const { token } = useAuth();
    const [club, setClub] = useState<Club | null>(null);
    const [stats, setStats] = useState<any>(null);
    const [members, setMembers] = useState<any[]>([]);
    const [roleOpenings, setRoleOpenings] = useState<ClubRoleOpening[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [sponsorships, setSponsorships] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [availableSponsors, setAvailableSponsors] = useState<any[]>([]);
    const [userRole, setUserRole] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Overview');

    // Form States
    const [newRole, setNewRole] = useState({ title: '', description: '' });
    const [newEvent, setNewEvent] = useState({ title: '', description: '', start_time: '', location: '', ticket_price: '0', max_capacity: '', banner_image: '' });
    const [editingEvent, setEditingEvent] = useState<any>(null);
    const [newPitch, setNewPitch] = useState({ sponsor_id: '', amount: '', plan_details: '' });

    const [creatingAction, setCreatingAction] = useState(false);
    const [viewingEventAttendees, setViewingEventAttendees] = useState<{ event: any, attendees: any[] } | null>(null);
    const [feedbackModal, setFeedbackModal] = useState<{ appId: number, status: 'accepted' | 'rejected', studentName: string } | null>(null);
    const [feedbackMsg, setFeedbackMsg] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, [id]);

    const fetchDashboardData = async () => {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const [dashboardRes, rolesRes, eventsRes, sponsorshipsRes, availableSponsorsRes, appsRes] = await Promise.all([
                axios.get(`/api/clubs/${id}/dashboard`, { headers }),
                axios.get(`/api/clubs/${id}/roles`, { headers }),
                axios.get(`/api/clubs/${id}/events`, { headers }),
                axios.get(`/api/clubs/${id}/sponsorships`, { headers }),
                axios.get(`/api/available-sponsors`, { headers }),
                axios.get(`/api/clubs/${id}/applications`, { headers })
            ]);

            setClub(dashboardRes.data.club);
            setStats(dashboardRes.data.stats);
            setUserRole(dashboardRes.data.user_role);
            setMembers(dashboardRes.data.recent_members);
            setRoleOpenings(rolesRes.data);
            setEvents(eventsRes.data);
            setSponsorships(sponsorshipsRes.data);
            setAvailableSponsors(availableSponsorsRes.data);
            setApplications(appsRes.data);

        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
            toast.error('Sync failed. Please check network.');
        } finally {
            setLoading(false);
        }
    };

    const handleMemberAction = async (memberId: number, status: 'active' | 'rejected', role?: string) => {
        try {
            await axios.post(`/api/clubs/${id}/members/${memberId}`, { status, role }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Member ${status === 'active' ? 'Approved' : 'Rejected'}`);
            fetchDashboardData();
        } catch (error) {
            console.error('Action failed', error);
        }
    };

    const handleCreateRole = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingAction(true);
        try {
            await axios.post(`/api/clubs/${id}/roles`, newRole, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewRole({ title: '', description: '' });
            toast.success('Role opening posted to the network!');
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to create role', error);
        } finally {
            setCreatingAction(false);
        }
    };

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingAction(true);
        try {
            if (editingEvent) {
                await axios.put(`/api/clubs/${id}/events/${editingEvent.id}`, newEvent, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Event updated successfully!');
            } else {
                await axios.post(`/api/clubs/${id}/events`, newEvent, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Event live on campus calendar!', { icon: <Calendar className="text-green-500" /> });
            }
            setNewEvent({ title: '', description: '', start_time: '', location: '', ticket_price: '0', max_capacity: '', banner_image: '' });
            setEditingEvent(null);
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to create/update event', error);
            toast.error('Operation failed.');
        } finally {
            setCreatingAction(false);
        }
    };

    const handleDeleteEvent = async (eventId: number) => {
        if (!confirm('Abort this mission? This cannot be undone.')) return;
        try {
            await axios.delete(`/api/clubs/${id}/events/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Mission aborted.');
            fetchDashboardData();
        } catch (error) {
            console.error('Delete event failed', error);
        }
    };

    const handleDeleteRole = async (roleId: number) => {
        if (!confirm('Remove this recruitment signal?')) return;
        try {
            await axios.delete(`/api/clubs/${id}/roles/${roleId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Signal deactivated.');
            fetchDashboardData();
        } catch (error) {
            console.error('Delete role failed', error);
        }
    };

    const handlePitchSponsor = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingAction(true);
        try {
            await axios.post(`/api/clubs/${id}/pitch`, newPitch, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewPitch({ sponsor_id: '', amount: '', plan_details: '' });
            toast.success('Sponsorship pitch sent!', { icon: <Send className="text-purple-500" /> });
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to pitch', error);
            toast.error('Pitch failed to deliver.');
        } finally {
            setCreatingAction(false);
        }
    };

    const handleUpdateAppStatus = async (appId: number, status: string, feedback?: string) => {
        try {
            await axios.patch(`/api/applications/${appId}/status`, { status, feedback_message: feedback }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Application ${status}`);
            setFeedbackModal(null);
            setFeedbackMsg('');
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to update status', error);
            toast.error('Status update failed.');
        }
    };

    const fetchEventAttendees = async (event: any) => {
        try {
            const res = await axios.get(`/api/clubs/${id}/events/${event.id}/attendees`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setViewingEventAttendees({ event, attendees: res.data });
        } catch (error) {
            console.error('Failed to fetch attendees', error);
            toast.error('Failed to load roster.');
        }
    };

    const handleSponsorshipDecision = async (sponsorshipId: number, status: string) => {
        try {
            await axios.post(`/api/clubs/${id}/sponsorships/${sponsorshipId}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Offer ${status}`);
            fetchDashboardData();
        } catch (error) {
            console.error('Failed to update sponsorship status', error);
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={[{ title: 'Clubs', href: '/clubs' }]}>
                <div className="flex flex-col justify-center items-center h-full bg-[#FAFAFA] dark:bg-gray-950">
                    <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mb-4" />
                    <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Initializing Cloud Command</p>
                </div>
            </AppLayout>
        );
    }

    if (!club) return <div className="p-8 text-center">Unauthorized or Club not found.</div>;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Campus Network', href: '/dashboard' },
        { title: club.name, href: `/clubs/${id}` },
        { title: 'Command Center', href: `/clubs/${id}/dashboard` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${club.name} | Command Center`} />

            <div className="flex h-full flex-1 flex-col p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 space-y-8">

                {/* Elite Header */}
                <div className="relative overflow-hidden bg-white dark:bg-gray-900 p-8 rounded-[3rem] shadow-premium border border-indigo-50 dark:border-gray-800 group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 gap-6">
                        <div className="flex items-center gap-6">
                            <div className="h-20 w-20 rounded-[2rem] bg-indigo-600 flex items-center justify-center shadow-xl shadow-indigo-100 group-hover:scale-105 transition-transform duration-500 border-4 border-white dark:border-gray-800">
                                <ShieldCheck size={40} className="text-white" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight italic">{club.name} CMD</h1>
                                    <Badge className="bg-amber-50 text-amber-600 border-none font-black text-[9px] uppercase tracking-widest px-3 py-1">ADMIN ONLY</Badge>
                                </div>
                                <p className="text-gray-400 font-bold text-sm">Orchestrating growth, engagement, and professional excellence.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            {/* Static buttons removed to focus on live data */}
                        </div>
                    </div>
                </div>

                <SimpleTabs
                    tabs={['Overview', 'Members', 'Events', 'Recruitment', 'Applications', 'Sponsorships']}
                    activeTab={activeTab}
                    onChange={setActiveTab}
                />

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                    >
                        {activeTab === 'Overview' && (
                            <div className="space-y-10">
                                {/* Dynamic Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                    {[
                                        { label: 'Active Roster', value: stats?.members_count, icon: <Users size={24} />, color: 'blue' },
                                        { label: 'Live Events', value: stats?.events_count, icon: <Calendar size={24} />, color: 'purple' },
                                        { label: 'Capital Reserve', value: `$${stats?.total_capital || 0}`, icon: <DollarSign size={24} />, color: 'amber' },
                                        { label: 'Pending Hub', value: sponsorships.filter(s => s.status === 'pending' && s.initiator === 'sponsor').length, icon: <Handshake size={24} />, color: 'green' },
                                    ].map((stat, i) => (
                                        <Card key={i} className="border-none shadow-premium rounded-[2.5rem] bg-white dark:bg-gray-900 overflow-hidden group/stat">
                                            <CardContent className="p-8 flex items-center gap-6">
                                                <div className={`p-4 rounded-[1.8rem] bg-${stat.color}-50 text-${stat.color}-600 group-hover/stat:scale-110 transition-transform duration-500`}>
                                                    {stat.icon}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                                    <h3 className="text-3xl font-black text-gray-900 dark:text-white italic tracking-tighter">{stat.value}</h3>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                {/* Pending Sponsorship Offers - Direct Visibility */}
                                {sponsorships.filter(s => s.status === 'pending' && s.initiator === 'sponsor').length > 0 && (
                                    <div className="bg-amber-50/50 border border-amber-100 rounded-[2.5rem] p-8 overflow-hidden relative">
                                        <div className="relative z-10">
                                            <h3 className="font-black text-amber-900 uppercase tracking-tighter text-xl mb-2 flex items-center gap-2">
                                                <Handshake className="text-amber-500" /> Pending Corporate Offers
                                            </h3>
                                            <p className="text-amber-700/70 font-medium text-sm mb-6">Review and accept incoming sponsorship terms from partners.</p>

                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {sponsorships.filter(s => s.status === 'pending' && s.initiator === 'sponsor').slice(0, 3).map(s => (
                                                    <Card key={s.id} className="border-none shadow-sm rounded-3xl bg-white p-6 transition-all hover:scale-[1.02]">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-sm">
                                                                    {s.sponsor?.company_name?.[0] || s.sponsor?.name?.[0]}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-black text-gray-900 text-[10px] uppercase tracking-tight truncate max-w-[120px]">{s.sponsor?.company_name || s.sponsor?.name}</h4>
                                                                    <p className="text-[10px] font-bold text-amber-600">${s.amount}</p>
                                                                </div>
                                                            </div>
                                                            {(userRole === 'president' || userRole === 'admin') && (
                                                                <div className="flex gap-1">
                                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:bg-green-50" onClick={() => handleSponsorshipDecision(s.id, 'accepted')}>
                                                                        <Check size={16} />
                                                                    </Button>
                                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-50" onClick={() => handleSponsorshipDecision(s.id, 'rejected')}>
                                                                        <X size={16} />
                                                                    </Button>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="p-3 rounded-xl bg-gray-50 text-[10px] text-gray-500 italic line-clamp-2">
                                                            "{s.contract_details}"
                                                        </div>
                                                    </Card>
                                                ))}
                                            </div>
                                            {sponsorships.filter(s => s.status === 'pending' && s.initiator === 'sponsor').length > 3 && (
                                                <Button variant="link" onClick={() => setActiveTab('Sponsorships')} className="mt-4 text-amber-700 font-bold p-0 h-auto">
                                                    View all pending offers →
                                                </Button>
                                            )}
                                        </div>
                                        <div className="absolute -right-10 -bottom-10 text-amber-500/10 pointer-events-none">
                                            <Handshake size={200} />
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <Card className="border-none shadow-premium rounded-[3rem] bg-white dark:bg-gray-900 p-8">
                                        <div className="flex items-center justify-between mb-8">
                                            <h3 className="text-xl font-black italic">Upcoming Operations</h3>
                                        </div>
                                        <div className="space-y-4">
                                            {events.slice(0, 3).map(e => (
                                                <div key={e.id} className="p-6 rounded-3xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between group/item transition-colors hover:bg-white border border-transparent hover:border-indigo-100">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black">
                                                            {new Date(e.start_time).getDate()}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900">{e.title}</p>
                                                            <p className="text-xs text-gray-400 font-bold">{new Date(e.start_time).toLocaleTimeString()}</p>
                                                        </div>
                                                    </div>
                                                    <ArrowRight size={18} className="text-gray-200 group-hover/item:text-indigo-600 group-hover/item:translate-x-2 transition-all" />
                                                </div>
                                            ))}
                                            {events.length === 0 && <p className="text-center py-10 text-gray-400 font-bold uppercase text-xs tracking-widest">No operations scheduled.</p>}
                                        </div>
                                    </Card>

                                    <Card className="border-none shadow-premium rounded-[3rem] bg-white dark:bg-gray-900 p-8">
                                        <div className="flex items-center justify-between mb-8">
                                            <h3 className="text-xl font-black italic">Recent Signal Activity</h3>
                                            <Badge className="bg-indigo-50 text-indigo-600 border-none font-black">REALTIME</Badge>
                                        </div>
                                        <div className="space-y-6">
                                            {members.slice(0, 4).map(m => (
                                                <div key={m.id} className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-black text-xs text-gray-500">
                                                            {m.name?.[0]}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-black text-gray-900">{m.name}</p>
                                                            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-tighter">{m.pivot?.role}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Members' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <Card className="md:col-span-2 border-none shadow-premium rounded-[3rem] bg-white p-8">
                                    <div className="flex items-center justify-between mb-10">
                                        <h3 className="text-2xl font-black italic">Active Command Roster</h3>
                                        {/* Search removed until backend implementation */}
                                    </div>
                                    <div className="space-y-4">
                                        {members.filter((m: any) => m.pivot.status === 'active').map((member: any) => (
                                            <div key={member.id} className="p-6 bg-gray-50/50 rounded-3xl flex justify-between items-center group/member hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-indigo-50">
                                                <div className="flex items-center gap-5">
                                                    <div className="h-14 w-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-xl font-black text-indigo-600 border border-gray-100">
                                                        {member.name.substring(0, 1)}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-900 group-hover/member:text-indigo-600 transition-colors uppercase tracking-tight">{member.name}</p>
                                                        <p className="text-xs text-gray-400 font-medium">{member.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <Badge variant={member.pivot.role === 'president' ? 'default' : 'secondary'} className="capitalize h-7 px-4 rounded-xl font-black text-[9px] tracking-widest">
                                                        {member.pivot.role}
                                                    </Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>

                                <Card className="border-none shadow-premium rounded-[3rem] bg-indigo-600 text-white p-8 group">
                                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <Sparkles size={120} />
                                    </div>
                                    <h3 className="text-2xl font-black italic mb-2 relative z-10">Join Signals</h3>
                                    <p className="text-indigo-100 font-medium mb-10 relative z-10">Pending requests to join {club.name}.</p>
                                    <div className="space-y-4 relative z-10">
                                        {members.filter((m: any) => m.pivot.status === 'pending').map((m: any) => (
                                            <div key={m.id} className="p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem]">
                                                <p className="font-black text-white mb-1 uppercase tracking-tighter -mt-1">{m.name}</p>
                                                <p className="text-[10px] text-white/60 mb-6 font-bold uppercase tracking-widest">{m.email}</p>
                                                <div className="flex gap-2">
                                                    <Button size="sm" className="flex-1 bg-white text-indigo-600 hover:bg-indigo-50 font-black rounded-xl" onClick={() => handleMemberAction(m.id, 'active', 'member')}>Approve</Button>
                                                    <Button size="icon" variant="ghost" className="text-white hover:bg-red-500/20" onClick={() => handleMemberAction(m.id, 'rejected')}><X size={18} /></Button>
                                                </div>
                                            </div>
                                        ))}
                                        {members.filter((m: any) => m.pivot.status === 'pending').length === 0 && (
                                            <div className="text-center py-12">
                                                <div className="bg-white/10 h-16 w-16 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/20">
                                                    <ShieldCheck size={32} />
                                                </div>
                                                <p className="font-black text-white/40 uppercase tracking-[0.2em] text-[10px]">Ecosystem Secure</p>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'Recruitment' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <Card className="border-none shadow-premium rounded-[3rem] bg-white p-10">
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="bg-amber-50 p-4 rounded-2xl">
                                            <Briefcase size={28} className="text-amber-500" />
                                        </div>
                                        <h3 className="text-3xl font-black italic text-gray-900 tracking-tight">Deploy Role</h3>
                                    </div>
                                    <form onSubmit={handleCreateRole} className="space-y-8">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Role Title</Label>
                                            <Input
                                                value={newRole.title}
                                                onChange={e => setNewRole({ ...newRole, title: e.target.value })}
                                                placeholder="e.g. Lead Technologist"
                                                className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Objective & Description</Label>
                                            <Textarea
                                                value={newRole.description}
                                                onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                                                placeholder="Detail the mission requirements..."
                                                className="h-48 px-6 py-4 rounded-3xl bg-gray-50 border-none font-medium text-gray-600"
                                                required
                                            />
                                        </div>
                                        <Button type="submit" disabled={creatingAction} className="h-16 w-full rounded-2xl bg-black hover:bg-gray-950 text-white font-black text-lg shadow-xl">
                                            {creatingAction ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <Plus className="mr-2 h-6 w-6" />}
                                            Authorize Recruitment
                                        </Button>
                                    </form>
                                </Card>

                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] mb-4">Active Openings</h4>
                                    {roleOpenings.map(role => (
                                        <Card key={role.id} className="border-none shadow-premium rounded-[2.5rem] bg-white p-8 group overflow-hidden relative">
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                            <div className="flex justify-between items-start mb-6 relative z-10">
                                                <div>
                                                    <h4 className="text-xl font-black uppercase tracking-tight italic text-gray-900 mb-1 group-hover:text-indigo-600 transition-colors">{role.title}</h4>
                                                    <Badge className="bg-indigo-50 text-indigo-500 border-none font-black text-[8px] uppercase tracking-widest">OPEN</Badge>
                                                </div>
                                                <Button
                                                    onClick={() => handleDeleteRole(role.id)}
                                                    variant="ghost"
                                                    size="icon"
                                                    className="rounded-full text-gray-200 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                >
                                                    <X size={18} />
                                                </Button>
                                            </div>
                                            <p className="text-sm text-gray-500 font-medium leading-relaxed relative z-10 line-clamp-3 mb-6">{role.description}</p>
                                        </Card>
                                    ))}
                                    {roleOpenings.length === 0 && <p className="py-20 text-center text-gray-300 font-bold uppercase text-xs">No active signals.</p>}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Applications' && (
                            <div className="space-y-10">
                                <div className="flex items-center gap-6">
                                    <div className="h-16 w-16 rounded-[2rem] bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                        <FileText size={32} />
                                    </div>
                                    <div>
                                        <h3 className="text-4xl font-black italic tracking-tighter">Candidate Intakes</h3>
                                        <p className="text-gray-400 font-bold">Reviewing the next generation of club leaders.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    {applications.map((app) => (
                                        <Card key={app.id} className="overflow-hidden border-none shadow-premium rounded-[3rem] bg-white group hover:y-[-4px] transition-all">
                                            <div className="p-10 flex flex-col md:flex-row justify-between gap-8">
                                                <div className="flex gap-6">
                                                    <div className="h-20 w-20 rounded-[2.2rem] bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-100 flex items-center justify-center font-black text-2xl text-white uppercase group-hover:rotate-6 transition-transform">
                                                        {app.user.name.substring(0, 1)}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-2xl text-gray-900 group-hover:text-indigo-600 transition-colors">{app.user.name}</h4>
                                                        <div className="flex flex-wrap gap-3 mt-3">
                                                            <Badge className="bg-indigo-50 text-indigo-600 border-none font-black text-[9px] uppercase transition-all">
                                                                {app.role_opening?.title || 'General Entry'}
                                                            </Badge>
                                                            <Badge className="bg-gray-100 text-gray-500 border-none font-black text-[9px] uppercase">
                                                                {app.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex md:flex-col lg:flex-row gap-3">
                                                    <Button asChild variant="outline" className="rounded-2xl h-12 border-indigo-100 text-indigo-600 font-bold hover:bg-indigo-50">
                                                        <a href={app.cv_path} target="_blank" rel="noopener noreferrer">
                                                            <Upload size={18} className="mr-2" /> CV
                                                        </a>
                                                    </Button>
                                                    {app.status === 'pending' && (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                className="bg-green-600 hover:bg-green-700 rounded-2xl h-12 px-6 font-bold"
                                                                onClick={() => setFeedbackModal({ appId: app.id, status: 'accepted', studentName: app.user.name })}
                                                            >
                                                                Accept
                                                            </Button>
                                                            <Button
                                                                className="bg-red-50 text-red-600 hover:bg-red-100 rounded-2xl h-12 px-6 border-none font-bold"
                                                                onClick={() => setFeedbackModal({ appId: app.id, status: 'rejected', studentName: app.user.name })}
                                                            >
                                                                Refuse
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {app.motivation_letter && (
                                                <div className="px-10 pb-10 pt-4 bg-gray-50/50">
                                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Letter of Intent</h5>
                                                    <div className="relative">
                                                        <span className="absolute -top-4 -left-2 text-4xl text-indigo-100 font-black">"</span>
                                                        <p className="text-md text-gray-600 font-medium italic leading-relaxed pl-6 relative z-10">
                                                            {app.motivation_letter}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </Card>
                                    ))}
                                    {applications.length === 0 && <p className="text-center py-40 text-gray-400 font-bold col-span-2 uppercase text-xs tracking-widest">No candidates in pipeline.</p>}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Events' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                                <Card className="border-none shadow-premium rounded-[3rem] bg-white p-10">
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="bg-indigo-50 p-4 rounded-2xl">
                                            <Calendar size={28} className="text-indigo-600" />
                                        </div>
                                        <h3 className="text-3xl font-black italic text-gray-900 tracking-tight">{editingEvent ? 'Modify Operation' : 'Schedule Event'}</h3>
                                    </div>
                                    <form onSubmit={handleCreateEvent} className="space-y-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Event Title</Label>
                                            <Input
                                                value={newEvent.title}
                                                onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                                placeholder="Mission Name..."
                                                className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Description</Label>
                                            <Textarea
                                                value={newEvent.description}
                                                onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                                                className="h-32 px-6 rounded-2xl bg-gray-50 border-none font-medium"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Launch Date</Label>
                                                <Input
                                                    type="datetime-local"
                                                    value={newEvent.start_time}
                                                    onChange={e => setNewEvent({ ...newEvent, start_time: e.target.value })}
                                                    className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Location</Label>
                                                <Input
                                                    value={newEvent.location}
                                                    onChange={e => setNewEvent({ ...newEvent, location: e.target.value })}
                                                    className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Ticket Price ($)</Label>
                                                <Input
                                                    type="number"
                                                    value={newEvent.ticket_price}
                                                    onChange={e => setNewEvent({ ...newEvent, ticket_price: e.target.value })}
                                                    className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Capacity</Label>
                                                <Input
                                                    type="number"
                                                    value={newEvent.max_capacity}
                                                    onChange={e => setNewEvent({ ...newEvent, max_capacity: e.target.value })}
                                                    className="h-14 px-6 rounded-2xl bg-gray-50 border-none font-bold"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button type="submit" disabled={creatingAction} className="flex-1 h-16 rounded-2xl bg-black hover:bg-gray-950 text-white font-black text-lg">
                                                {creatingAction ? <Loader2 className="animate-spin" /> : (editingEvent ? 'Update Mission' : 'Deploy Event')}
                                            </Button>
                                            {editingEvent && (
                                                <Button type="button" variant="outline" className="h-16 rounded-2xl px-6 border-red-100 text-red-500" onClick={() => { setEditingEvent(null); setNewEvent({ title: '', description: '', start_time: '', location: '', ticket_price: '0', max_capacity: '', banner_image: '' }); }}>
                                                    Abort
                                                </Button>
                                            )}
                                        </div>
                                    </form>
                                </Card>

                                <div className="md:col-span-2 space-y-6">
                                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] mb-4">Active Operations</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {events.map(e => (
                                            <Card key={e.id} className="border-none shadow-premium rounded-[2.5rem] bg-white p-8 group relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                                                    <Calendar size={100} className="text-indigo-600" />
                                                </div>
                                                <div className="relative z-10 flex flex-col h-full">
                                                    <div className="flex justify-between items-start mb-6">
                                                        <div>
                                                            <h4 className="text-2xl font-black italic tracking-tighter text-gray-900 group-hover:text-indigo-600 transition-colors uppercase leading-tight mb-2">{e.title}</h4>
                                                            <div className="flex gap-3 items-center">
                                                                <Badge className="bg-green-50 text-green-600 border-none font-black text-[8px] uppercase tracking-widest">LIVE</Badge>
                                                                <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest flex items-center gap-1"><Users size={10} /> {e.attendees_count || 0}/{e.max_capacity || '∞'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-500 font-medium mb-8 flex-grow">{e.description || 'No mission summary provided.'}</p>
                                                    <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-50 mt-auto">
                                                        <Button size="sm" variant="outline" className="h-11 rounded-xl border-indigo-100 text-indigo-600 font-black flex-1" onClick={() => fetchEventAttendees(e)}>Attendees</Button>
                                                        <Button size="sm" variant="outline" className="h-11 rounded-xl border-gray-100 text-gray-500 font-bold flex-1" onClick={() => { setEditingEvent(e); setNewEvent({ ...e, start_time: e.start_time.substring(0, 16) }); }}>Edit</Button>
                                                        <Button size="icon" variant="ghost" className="h-11 w-11 rounded-xl text-gray-200 hover:text-red-500 hover:bg-red-50" onClick={() => handleDeleteEvent(e.id)}><X size={18} /></Button>
                                                    </div>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                    {events.length === 0 && (
                                        <div className="bg-white/50 border-2 border-dashed border-gray-100 rounded-[3rem] p-20 text-center">
                                            <p className="font-black text-gray-300 uppercase tracking-widest text-xs">No active operation signals.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Sponsorships' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                                <Card className="border-none shadow-premium rounded-[3rem] bg-purple-600 text-white p-10 group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:rotate-12 transition-transform">
                                        <Zap size={140} className="fill-white" />
                                    </div>
                                    <div className="relative z-10">
                                        <h3 className="text-3xl font-black italic mb-2 tracking-tight">Venture Capital</h3>
                                        <p className="text-purple-100 font-medium mb-10">Pitch your club's vision to corporate partners and secure funding for your mission.</p>

                                        <form onSubmit={handlePitchSponsor} className="space-y-6">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-purple-200 tracking-widest">Target Partner</Label>
                                                <select
                                                    value={newPitch.sponsor_id}
                                                    onChange={e => setNewPitch({ ...newPitch, sponsor_id: e.target.value })}
                                                    className="w-full h-14 px-6 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-white font-bold appearance-none hover:bg-white/20 transition-all custom-select"
                                                    required
                                                >
                                                    <option value="" className="text-gray-900">Select Corporate Hub...</option>
                                                    {availableSponsors.map(s => (
                                                        <option key={s.id} value={s.id} className="text-gray-900">{s.company_name || s.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-purple-200 tracking-widest">Requested Capital ($)</Label>
                                                <Input
                                                    type="number"
                                                    value={newPitch.amount}
                                                    onChange={e => setNewPitch({ ...newPitch, amount: e.target.value })}
                                                    placeholder="Execution Budget..."
                                                    className="h-14 px-6 rounded-2xl bg-white/10 border-white/20 text-white placeholder:text-white/40 font-bold"
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-black uppercase text-purple-200 tracking-widest">Sponsorship Plan & Strategy</Label>
                                                <Textarea
                                                    value={newPitch.plan_details}
                                                    onChange={e => setNewPitch({ ...newPitch, plan_details: e.target.value })}
                                                    placeholder="Detail the collaborative value exchange and execution plan..."
                                                    className="h-40 px-6 py-4 rounded-3xl bg-white/10 border-white/20 text-white placeholder:text-white/40 font-medium"
                                                    required
                                                />
                                            </div>
                                            <Button type="submit" disabled={creatingAction} className="h-16 w-full rounded-2xl bg-white text-purple-600 hover:bg-purple-50 font-black text-lg shadow-2xl">
                                                {creatingAction ? <Loader2 className="animate-spin" /> : <Send className="mr-2 h-6 w-6" />}
                                                Transmit Proposal
                                            </Button>
                                        </form>
                                    </div>
                                </Card>

                                <div className="md:col-span-2 space-y-6">
                                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] mb-4">Capital Pipeline</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {sponsorships.map(s => (
                                            <Card key={s.id} className="border-none shadow-premium rounded-[3rem] bg-white p-8 group transition-all hover:bg-gray-50/50">
                                                <div className="flex flex-col h-full">
                                                    <div className="flex justify-between items-start mb-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className="h-14 w-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black text-xl shadow-sm group-hover:rotate-3 transition-transform">
                                                                {s.sponsor?.company_name?.[0] || s.sponsor?.name?.[0]}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-black text-gray-900 italic tracking-tighter uppercase leading-tight">{s.sponsor?.company_name || s.sponsor?.name}</h4>
                                                                <Badge className={`border-none font-black text-[8px] uppercase tracking-widest mt-1 ${s.status === 'accepted' ? 'bg-green-50 text-green-600' :
                                                                    s.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                                                                    }`}>
                                                                    {s.status}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                        <p className="text-xl font-black text-gray-900 group-hover:text-purple-600 transition-colors">${s.amount}</p>
                                                    </div>
                                                    <div className="bg-gray-50/80 p-6 rounded-2xl flex-grow mb-6">
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-3">Sponsorship Conditions</p>
                                                        <p className="text-xs text-gray-500 font-medium italic line-clamp-4 leading-relaxed">
                                                            {s.contract_details || 'No conditions specified.'}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100/50">
                                                        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
                                                            Signal Sent: {new Date(s.created_at).toLocaleDateString()}
                                                        </p>
                                                        {s.status === 'pending' && s.initiator === 'sponsor' ? (
                                                            (userRole === 'president' || userRole === 'admin') ? (
                                                                <div className="flex gap-2">
                                                                    <Button size="sm" className="bg-green-600 hover:bg-green-700 h-8 px-4 font-bold" onClick={() => handleSponsorshipDecision(s.id, 'accepted')}>
                                                                        Accept Offer
                                                                    </Button>
                                                                    <Button size="icon" variant="outline" className="h-8 w-8 text-red-500 border-red-100 hover:bg-red-50" onClick={() => handleSponsorshipDecision(s.id, 'rejected')}>
                                                                        <X size={14} />
                                                                    </Button>
                                                                </div>
                                                            ) : (
                                                                <Badge variant="outline" className="text-gray-400 border-gray-100 font-bold uppercase text-[8px] tracking-widest">LEADERSHIP ONLY</Badge>
                                                            )
                                                        ) : (
                                                            <Button size="icon" variant="ghost" className="h-9 w-9 text-gray-200 hover:text-purple-600"><ArrowRight size={18} /></Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                    {sponsorships.length === 0 && (
                                        <div className="bg-white/50 border-2 border-dashed border-purple-100 rounded-[3rem] p-20 text-center">
                                            <p className="font-black text-purple-300 uppercase tracking-widest text-xs">No capital signals in range.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Event Attendees Modal */}
                <Dialog open={!!viewingEventAttendees} onOpenChange={() => setViewingEventAttendees(null)}>
                    <DialogContent className="sm:max-w-[500px] rounded-[2rem] border-none shadow-premium dark:bg-gray-900">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Operation Roster</DialogTitle>
                            <DialogDescription className="font-medium text-gray-500">
                                Active participants for <span className="text-indigo-600 font-bold">{viewingEventAttendees?.event.title}</span>
                            </DialogDescription>
                        </DialogHeader>
                        <div className="max-h-[400px] overflow-y-auto space-y-4 py-4 pr-1 scrollbar-hide">
                            {viewingEventAttendees?.attendees.map((attendee: any) => (
                                <div key={attendee.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-3xl hover:bg-white dark:hover:bg-gray-700 transition-all border border-transparent hover:border-indigo-100 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white text-xs uppercase shadow-md rotate-[-3deg]">
                                            {attendee.user?.name?.[0]}
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900 dark:text-white text-sm uppercase tracking-tight italic">{attendee.user?.name}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                                <Badge className="bg-indigo-50 text-indigo-600 border-none font-black text-[7px] px-2 py-0">UNIT {attendee.id}</Badge>
                                                {attendee.checked_in_at ? 'DEPLOYED' : 'ENLISTED'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-300 uppercase italic">Active Status</p>
                                    </div>
                                </div>
                            ))}
                            {viewingEventAttendees?.attendees.length === 0 && (
                                <div className="text-center py-16 opacity-30">
                                    <Users className="mx-auto text-indigo-300 mb-4 animate-pulse" size={48} />
                                    <p className="text-xs font-black text-indigo-900 uppercase tracking-widest italic">No signals from the roster.</p>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Recruitment Feedback Modal */}
                <Dialog open={!!feedbackModal} onOpenChange={() => setFeedbackModal(null)}>
                    <DialogContent className="sm:max-w-[500px] rounded-[3rem] border-none shadow-premium dark:bg-gray-900">
                        <DialogHeader>
                            <DialogTitle className="text-3xl font-black uppercase tracking-tighter italic">
                                {feedbackModal?.status === 'accepted' ? 'Accept Candidate' : 'Decline Intake'}
                            </DialogTitle>
                            <DialogDescription className="font-medium text-gray-500">
                                Sending final recruitment signal to <span className="text-indigo-600 font-black">{feedbackModal?.studentName}</span>
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 py-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-2">Broadcast Message (Final Feedback)</Label>
                                <Textarea
                                    placeholder={feedbackModal?.status === 'accepted' ? "Candidate suitable for the mission. Team access granted." : "Candidate did not meet mission parameters. Signal terminated."}
                                    value={feedbackMsg}
                                    onChange={(e) => setFeedbackMsg(e.target.value)}
                                    className="h-40 px-6 py-5 rounded-[2rem] bg-gray-50 dark:bg-gray-800 border-none font-medium text-gray-600 dark:text-gray-300 text-md shadow-inner focus-visible:ring-indigo-600"
                                />
                            </div>
                        </div>
                        <DialogFooter className="gap-3 sm:justify-start">
                            <Button variant="ghost" className="rounded-2xl font-black uppercase tracking-widest text-xs h-14 px-8" onClick={() => setFeedbackModal(null)}>Abort</Button>
                            <Button 
                                className={`rounded-2xl font-black uppercase tracking-widest text-xs h-14 px-10 shadow-xl flex-1 ${feedbackModal?.status === 'accepted' ? 'bg-green-600 hover:bg-green-700 shadow-green-100' : 'bg-red-600 hover:bg-red-700 shadow-red-100'}`}
                                onClick={() => feedbackModal && handleUpdateAppStatus(feedbackModal.appId, feedbackModal.status, feedbackMsg)}
                            >
                                Dispatch Signal
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
