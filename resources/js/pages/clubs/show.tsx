import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Club, ClubMember } from '@/types';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, Users, CheckCircle, AlertCircle, Loader2, Settings, Trash2, Shield, MapPin, ExternalLink, MessageSquare, Zap, Gift, MoreHorizontal, TrendingUp, Star } from 'lucide-react';
import ApplyModal from '@/components/ApplyModal';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { router } from '@inertiajs/react';
import PostCard from '@/components/feed/PostCard';
import { Newspaper } from 'lucide-react';

export default function ClubShow({ id }: { id: string }) {
    const [club, setClub] = useState<Club | null>(null);
    const [membership, setMembership] = useState<ClubMember | null>(null);
    const [isManager, setIsManager] = useState(false);
    const [loading, setLoading] = useState(true);
    const { user, token, initializing } = useAuth();
    const [activeTab, setActiveTab] = useState('about');

    // Application Modal State
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<{ id: number, title: string } | null>(null);
    const [attendingEventId, setAttendingEventId] = useState<number | null>(null);
    const [attendingEventIds, setAttendingEventIds] = useState<number[]>([]);

    const [posts, setPosts] = useState<any[]>([]);
    const [postsLoading, setPostsLoading] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Clubs Hub', href: '/clubs' },
        { title: club?.name || 'Loading...', href: `/clubs/${id}` },
    ];

    useEffect(() => {
        if (!initializing) {
            fetchClubDetails();
        }
    }, [id, initializing, token]);

    const fetchClubDetails = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/clubs/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClub(response.data.club);
            setMembership(response.data.membership);
            setIsManager(response.data.is_manager);
            setAttendingEventIds(response.data.attending_event_ids || []);
            fetchPosts(response.data.club.id);
        } catch (error) {
            console.error('Failed to fetch club details', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPosts = async (clubId: number) => {
        setPostsLoading(true);
        try {
            const response = await axios.get(`/api/posts/author/${clubId}?type=club`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch posts', error);
        } finally {
            setPostsLoading(false);
        }
    };

    const handleJoinRequest = async () => {
        try {
            await axios.post(`/api/clubs/${id}/join`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchClubDetails();
        } catch (error: any) {
            console.error("Join request failed", error);
        }
    };

    const handleUpdateRole = async (memberId: number, role: string) => {
        try {
            await axios.post(`/api/clubs/${id}/members/${memberId}`, { status: 'active', role }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchClubDetails();
        } catch (error) {
            console.error('Update role failed', error);
        }
    };

    const handleRemoveMember = async (memberId: number) => {
        if (!confirm("Are you sure you want to remove this member?")) return;
        try {
            await axios.post(`/api/clubs/${id}/members/${memberId}`, { status: 'rejected' }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchClubDetails();
        } catch (error) {
            console.error('Remove member failed', error);
        }
    };

    const handleAttendEvent = async (eventId: number) => {
        if (!token) {
            toast.error("Please login to register for this event.");
            router.visit('/login');
            return;
        }

        setAttendingEventId(eventId);
        try {
            await axios.post(`/api/events/${eventId}/attend`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Roster updated. You are enlisted for this operation!");
            fetchClubDetails();
        } catch (error: any) {
            if (error.response?.status === 409 && error.response?.data?.message.includes('already registered')) {
                setAttendingEventIds(prev => [...prev].includes(eventId) ? prev : [...prev, eventId]);
                toast.info("Status synchronized. You are already on the roster.");
            } else {
                toast.error(error.response?.data?.message || "Deployment failed. Try again.");
            }
        } finally {
            setAttendingEventId(null);
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={[{ title: 'Clubs Hub', href: '/clubs' }]}>
                <div className="flex flex-col justify-center items-center h-full gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                    <p className="text-gray-400 font-medium animate-pulse">Entering Club Hub...</p>
                </div>
            </AppLayout>
        );
    }

    if (!club) {
        return (
            <AppLayout breadcrumbs={[{ title: 'Clubs Hub', href: '/clubs' }]}>
                <div className="p-8 text-center bg-white dark:bg-gray-800 rounded-3xl shadow-premium border border-gray-100 max-w-md mx-auto mt-20">
                    <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Club Not Found</h2>
                    <p className="text-gray-500 mb-6">This community may have dissolved or the link is incorrect.</p>
                    <Button asChild className="rounded-full w-full bg-indigo-600">
                        <Link href="/clubs">Back to Clubs Fair</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const bannerUrl = club.banner_image || `https://api.dicebear.com/7.x/initials/svg?seed=${club.name}&backgroundColor=6366f1`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${club.name} | Campus Club`} />

            <div className="flex h-full flex-1 flex-col overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 pb-20">

                {/* Modern Hero Section */}
                <div className="relative h-80 md:h-[400px] w-full overflow-hidden">
                    <img
                        src={bannerUrl}
                        alt={club.name}
                        className="w-full h-full object-cover scale-105 blur-[2px] opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-[#F8FAFC]/40 dark:from-gray-950 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 max-w-7xl mx-auto px-6 pb-0 flex flex-col md:flex-row items-end gap-6 md:gap-10">
                        <div className="relative -mb-6 md:-mb-10 w-32 h-32 md:w-56 md:h-56 rounded-[3rem] bg-white dark:bg-gray-800 p-2 shadow-2xl z-20 overflow-hidden border-8 border-[#F8FAFC] dark:border-gray-950 transition-transform hover:scale-105 duration-500">
                            <img
                                src={club.logo ? `/storage/${club.logo}` : `https://api.dicebear.com/7.x/shapes/svg?seed=${club.name}`}
                                alt={club.name}
                                className="w-full h-full object-cover rounded-[2.2rem]"
                            />
                        </div>

                        <div className="flex-1 pb-4 md:pb-10">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white border-none px-3 py-1 font-bold uppercase tracking-widest text-[10px]">
                                    {club.category || 'General'}
                                </Badge>
                                <div className="flex items-center text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full text-[10px] font-bold border border-amber-100 dark:border-amber-800/50">
                                    <Zap size={10} className="mr-1 fill-current" />
                                    LEVEL {Math.floor((club.xp || 0) / 100) + 1}
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white leading-tight">
                                {club.name}
                            </h1>
                            <div className="flex flex-wrap gap-6 mt-4 text-gray-500 font-medium">
                                <div className="flex items-center gap-2">
                                    <MapPin size={18} className="text-indigo-400" />
                                    <span>{club.university_name || 'Campus Wide'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users size={18} className="text-purple-400" />
                                    <span>{club.members_count || 0} Members</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={18} className="text-pink-400" />
                                    <span>{club.events_count || 0} Events Total</span>
                                </div>
                            </div>
                        </div>

                        <div className="pb-10 md:pb-14 flex items-center gap-3">
                            {!user ? (
                                <Button className="rounded-full px-8 bg-gray-200 text-gray-500" disabled>Login to Join</Button>
                            ) : membership ? (
                                <div className="flex gap-3">
                                    {isManager && (
                                        <Link href={`/clubs/${club.id}/dashboard`}>
                                            <Button variant="outline" className="rounded-full px-6 border-indigo-200 bg-white/50 backdrop-blur-md shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-white font-bold">
                                                <Settings className="mr-2 h-4 w-4 text-indigo-500" /> Dashboard
                                            </Button>
                                        </Link>
                                    )}
                                    <Badge variant={membership.status === 'active' ? 'default' : 'secondary'} className="rounded-full px-6 py-2.5 h-10 border-none shadow-premium text-sm font-bold bg-indigo-600">
                                        {membership.status === 'active' ? (
                                            <><CheckCircle className="mr-2 h-4 w-4" /> Active Member</>
                                        ) : (
                                            <><AlertCircle className="mr-2 h-4 w-4 text-amber-500" /> Pending Review</>
                                        )}
                                    </Badge>
                                </div>
                            ) : (
                                <Button onClick={handleJoinRequest} className="rounded-full px-10 bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200 dark:shadow-none font-black text-md h-12 transition-all hover:scale-105 active:scale-95">
                                    Join Community
                                </Button>
                            )}
                            <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/50 backdrop-blur-md shadow-premium">
                                <MessageSquare size={20} className="text-gray-500" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="max-w-7xl mx-auto w-full px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 mt-16 md:mt-24 items-start">

                    {/* Main Content Area */}
                    <div className="lg:col-span-8 space-y-10">
                        {/* Tabs Navigation */}
                        <div className="flex gap-8 border-b border-gray-100 dark:border-gray-800 pb-2">
                            {['about', 'broadcasts', 'events', 'recruitment', 'members'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`relative pb-3 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === tab ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    {tab}
                                    {activeTab === tab && (
                                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full animate-in fade-in slide-in-from-bottom-2" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {activeTab === 'about' && (
                            <div className="space-y-10 animate-in fade-in duration-500">
                                <div className="prose dark:prose-invert max-w-none">
                                    <h3 className="text-2xl font-black mb-4">Our Vision</h3>
                                    <p className="text-lg text-gray-500 dark:text-gray-400 leading-relaxed italic border-l-4 border-indigo-200 pl-6 py-2">
                                        "{club.description || "Building a better campus community through passion, dedication, and shared experiences."}"
                                    </p>
                                </div>

                                {/* Sponsorships / Perks */}
                                <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 shadow-premium border border-gray-50">
                                    <div className="flex justify-between items-center mb-6">
                                        <h4 className="text-xl font-black flex items-center gap-3">
                                            <Gift className="text-pink-500" /> Sponsor Perks
                                        </h4>
                                        <Badge variant="outline" className="border-pink-100 text-pink-600">Exclusive</Badge>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[1, 2].map(i => (
                                            <div key={i} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 transition-hover hover:border-pink-200 group">
                                                <div className="font-bold text-gray-900 mb-1 group-hover:text-pink-600 transition-colors">Discounts on Courses</div>
                                                <p className="text-xs text-gray-400">Sponsored by Academic Partner</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'events' && (
                            <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-1">
                                        <h3 className="text-3xl font-black uppercase tracking-tighter italic">Upcoming Roadmap</h3>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Operations & Gatherings</p>
                                    </div>
                                    <Badge className="bg-indigo-50 text-indigo-600 border-none px-4 py-2 font-black text-[10px] uppercase tracking-widest">{club.events?.length || 0} Scheduled</Badge>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {club.events && club.events.length > 0 ? (
                                        club.events.map((event: any) => (
                                            <div key={event.id} className="group relative bg-white dark:bg-gray-900 rounded-[3rem] overflow-hidden shadow-premium border border-gray-50 dark:border-gray-800 transition-all hover:shadow-2xl hover:-translate-y-2">
                                                <div className="h-48 relative overflow-hidden">
                                                    <img 
                                                        src={event.banner_image || `https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=2070`} 
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                        alt={event.title}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                                                    <div className="absolute top-6 left-6 flex flex-col gap-2">
                                                        <Badge className="w-fit bg-white/20 backdrop-blur-md text-white border-white/30 font-black text-[10px] px-3 py-1">
                                                            {new Date(event.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        </Badge>
                                                        <Badge className="w-fit bg-indigo-600 text-white border-none font-black text-[10px] px-3 py-1">
                                                            {event.ticket_price > 0 ? `$${event.ticket_price}` : 'FREE ENTRY'}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <div className="p-8 space-y-6">
                                                    <div>
                                                        <h4 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight italic mb-2">{event.title}</h4>
                                                        <p className="text-sm text-gray-500 line-clamp-2 font-medium">{event.description || "Mission details classified. Attend to learn more."}</p>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800">
                                                        <div className="space-y-1">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Deployment Rank</p>
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex -space-x-2">
                                                                    {[1, 2, 3].map(i => (
                                                                        <div key={i} className="h-6 w-6 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-[8px] font-bold">U{i}</div>
                                                                    ))}
                                                                </div>
                                                                <span className="text-xs font-bold text-gray-600">
                                                                    {event.attendees_count || 0} / {event.max_capacity || '∞'} Spots
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Button 
                                                            onClick={() => handleAttendEvent(event.id)}
                                                            disabled={attendingEventId === event.id || (event.max_capacity && event.attendees_count >= event.max_capacity) || attendingEventIds.includes(event.id)}
                                                            className={`rounded-2xl px-8 h-12 transition-all font-black text-[10px] uppercase tracking-widest shadow-xl ${attendingEventIds.includes(event.id) ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-black text-white hover:bg-indigo-600'}`}
                                                        >
                                                            {attendingEventId === event.id ? <Loader2 className="animate-spin h-4 w-4" /> : attendingEventIds.includes(event.id) ? 'Already Enlisted' : 'Join Roster'}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="md:col-span-2 bg-white dark:bg-gray-900 rounded-[3rem] p-20 text-center border-2 border-dashed border-gray-100 dark:border-gray-800">
                                            <Calendar size={64} className="text-gray-100 mx-auto mb-6 animate-pulse" />
                                            <h4 className="text-2xl font-black text-gray-900 dark:text-white italic uppercase tracking-tighter">Quiet Period</h4>
                                            <p className="text-gray-400 mt-2 font-medium text-lg">The club hasn't scheduled any upcoming operations yet.</p>
                                            <Button className="mt-10 rounded-[2rem] px-12 h-14 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white font-black uppercase text-xs tracking-widest transition-all">Notify Me of Events</Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'recruitment' && (
                            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-black">Active Openings</h3>
                                    <Badge className="bg-green-50 text-green-600 border-green-100 px-3 py-1">HIRING</Badge>
                                </div>
                                {club.role_openings && club.role_openings.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {club.role_openings.filter(role => role.status === 'open').map(role => (
                                            <Card key={role.id} className="rounded-[2.5rem] border-none shadow-premium group overflow-hidden bg-white hover:-translate-y-2 transition-transform duration-300">
                                                <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
                                                <CardHeader className="p-8">
                                                    <CardTitle className="text-xl font-bold group-hover:text-indigo-600 transition-colors">{role.title}</CardTitle>
                                                    <CardDescription className="line-clamp-2 mt-2 font-medium">{role.description}</CardDescription>
                                                </CardHeader>
                                                <CardContent className="px-8 pb-8 pt-0">
                                                    <div className="flex items-center gap-4 mb-6">
                                                        <Badge variant="secondary" className="bg-gray-50 text-gray-500">Full Time</Badge>
                                                        <Badge variant="secondary" className="bg-gray-50 text-gray-500">+100 XP / mo</Badge>
                                                    </div>
                                                    {!isManager && (
                                                        <Button
                                                            className="w-full rounded-full bg-indigo-600 hover:bg-indigo-700 font-bold"
                                                            onClick={() => {
                                                                setSelectedRole({ id: role.id, title: role.title });
                                                                setIsApplyModalOpen(true);
                                                            }}
                                                        >
                                                            Apply Now
                                                        </Button>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-[3rem] p-16 text-center shadow-premium">
                                        <Shield className="text-gray-100 h-24 w-24 mx-auto mb-6" />
                                        <h4 className="text-lg font-bold">Team is Full</h4>
                                        <p className="text-gray-400 mt-2">Follow the club to be notified of new leadership opportunities.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'members' && (
                            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-black">Community Members</h3>
                                    <Input placeholder="Search members..." className="max-w-[250px] rounded-full bg-white shadow-premium border-none pl-6 h-11" />
                                </div>
                                {isManager && club?.members ? (
                                    <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-1 shadow-premium overflow-hidden border border-gray-100">
                                        <div className="bg-indigo-600 text-white p-6 flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <Shield size={20} />
                                                <span className="font-bold uppercase tracking-widest text-xs">Administrative Control Panel</span>
                                            </div>
                                            <Badge className="bg-white/20 hover:bg-white/30 text-white italic">Club Elite Access</Badge>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {club.members.map(member => (
                                                <div key={member.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 hover:bg-gray-50 transition-colors gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-14 w-14 rounded-[1.2rem] bg-indigo-100 flex items-center justify-center font-black text-indigo-700 text-lg">
                                                            {member.name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2 font-black text-gray-900">
                                                                {member.name}
                                                                {member.pivot.role === 'president' && <Badge className="bg-amber-100 text-amber-600 border-none px-2 text-[10px]">PRESIDENT</Badge>}
                                                                {member.pivot.role === 'admin' && <Badge className="bg-indigo-100 text-indigo-600 border-none px-2 text-[10px]">CORE TEAM</Badge>}
                                                            </div>
                                                            <div className="text-sm text-gray-400 font-medium">{member.email}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {member.pivot.role !== 'president' && (
                                                            <>
                                                                <div className="hidden md:flex bg-gray-100 p-1 rounded-xl">
                                                                    <Button
                                                                        variant={member.pivot.role === 'admin' ? 'default' : 'ghost'}
                                                                        size="sm"
                                                                        onClick={() => handleUpdateRole(member.id, 'admin')}
                                                                        className="h-8 rounded-lg text-xs font-bold"
                                                                    >
                                                                        Core
                                                                    </Button>
                                                                    <Button
                                                                        variant={member.pivot.role === 'member' ? 'default' : 'ghost'}
                                                                        size="sm"
                                                                        onClick={() => handleUpdateRole(member.id, 'member')}
                                                                        className="h-8 rounded-lg text-xs font-bold"
                                                                    >
                                                                        Guard
                                                                    </Button>
                                                                </div>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => handleRemoveMember(member.id)}
                                                                    className="text-red-400 hover:bg-red-50 hover:text-red-600 rounded-full h-10 w-10"
                                                                >
                                                                    <Trash2 size={18} />
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : club?.members ? (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                        {club.members.map(member => (
                                            <div key={member.id} className="bg-white p-6 rounded-[2rem] shadow-premium flex items-center gap-4 hover:shadow-2xl transition-shadow border border-gray-50">
                                                <div className="h-12 w-12 rounded-2xl bg-gray-100 flex items-center justify-center font-bold text-gray-500 uppercase">
                                                    {member.name.substring(0, 2)}
                                                </div>
                                                <div className="overflow-hidden">
                                                    <div className="font-black text-gray-900 truncate">{member.name}</div>
                                                    <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{member.pivot.role}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-center text-gray-400 py-10">Sign in to view members.</p>
                                )}
                            </div>
                        )}

                        {activeTab === 'broadcasts' && (
                            <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-1">
                                        <h3 className="text-3xl font-black uppercase tracking-tighter italic">Broadcast Timeline</h3>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Official Club Signals & Updates</p>
                                    </div>
                                    <Badge className="bg-indigo-50 text-indigo-600 border-none px-4 py-2 font-black text-[10px] uppercase tracking-widest">{posts.length} TRANSMISSIONS</Badge>
                                </div>

                                {postsLoading ? (
                                    <div className="py-20 flex flex-col items-center justify-center bg-white rounded-[3rem] shadow-premium">
                                        <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-4" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Scanning Frequencies</p>
                                    </div>
                                ) : posts.length > 0 ? (
                                    <div className="space-y-8 max-w-2xl mx-auto">
                                        {posts.map(post => (
                                            <PostCard key={post.id} post={post} currentUserToken={token || ''} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-20 text-center bg-white rounded-[4rem] shadow-premium border-2 border-dashed border-gray-50">
                                        <Newspaper size={48} className="text-gray-100 mx-auto mb-6" />
                                        <h4 className="text-2xl font-black text-gray-900 italic uppercase tracking-tighter">Frequency Silent</h4>
                                        <p className="text-gray-400 mt-2 font-medium">This club hasn't broadcasted any signals yet.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* High-End Sidebar */}
                    <div className="lg:col-span-4 space-y-10 sticky top-10 pb-10">
                        {/* Elite Stats Card */}
                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-premium border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
                                <TrendingUp size={120} className="text-indigo-600 rotate-12" />
                            </div>
                            <h4 className="text-xl font-black mb-6 relative z-10">Vital Stats</h4>
                            <div className="space-y-6 relative z-10">
                                <div className="flex items-center justify-between p-4 rounded-3xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600"><Users size={20} /></div>
                                        <span className="font-bold text-gray-600 text-sm">Army Strength</span>
                                    </div>
                                    <span className="font-black text-indigo-700 text-lg">{club.members_count || 0}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-3xl bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-amber-100 rounded-xl text-amber-600"><Zap size={20} /></div>
                                        <span className="font-bold text-gray-600 text-sm">Accumulated XP</span>
                                    </div>
                                    <span className="font-black text-amber-700 text-lg">{club.xp || 0}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-3xl bg-purple-50/50 dark:bg-purple-900/10 border border-purple-100/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-100 rounded-xl text-purple-600"><Star size={20} /></div>
                                        <span className="font-bold text-gray-600 text-sm">Rank Position</span>
                                    </div>
                                    <span className="font-black text-purple-700 text-lg">#14</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions / Info */}
                        <div className="bg-gradient-to-br from-gray-900 to-black rounded-[3rem] p-10 text-white shadow-2xl overflow-hidden relative group">
                            <div className="absolute -left-10 -bottom-10 h-40 w-40 bg-indigo-600/20 rounded-full blur-3xl group-hover:bg-indigo-600/30 transition-colors" />
                            <div className="relative z-10">
                                <h4 className="text-xl font-black mb-6 flex items-center gap-2">
                                    <Shield className="text-indigo-400" size={20} /> Operations Hub
                                </h4>
                                <div className="space-y-4">
                                    <div>
                                        <div className="text-[10px] uppercase tracking-widest text-indigo-400 font-black mb-2">Vault Address</div>
                                        <div className="text-sm font-medium opacity-80 break-all bg-white/5 p-3 rounded-2xl border border-white/10">{club.bank_details || "No secure account linked"}</div>
                                    </div>
                                    <div className="pt-4 flex flex-col gap-3">
                                        <Button className="w-full rounded-2xl bg-white text-black hover:bg-white/90 font-bold h-12 shadow-xl shadow-white/5">
                                            <MessageSquare className="mr-2 h-4 w-4" /> Community Chat
                                        </Button>
                                        <Button variant="outline" className="w-full rounded-2xl border-white/20 hover:bg-white/10 text-white font-bold h-12">
                                            <ExternalLink className="mr-2 h-4 w-4" /> Visit Website
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Campus Partners */}
                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-premium border border-gray-100 dark:border-gray-800">
                            <h4 className="text-xl font-black mb-6">Our Allies</h4>
                            <div className="flex flex-wrap gap-3">
                                {['Microsoft', 'RedBull', 'StudentUnion', 'TechHub'].map(partner => (
                                    <div key={partner} className="px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-[10px] font-black uppercase tracking-tighter text-gray-400 hover:text-indigo-500 hover:border-indigo-100 transition-all cursor-default">{partner}</div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <ApplyModal
                isOpen={isApplyModalOpen}
                onClose={() => setIsApplyModalOpen(false)}
                openingId={selectedRole?.id}
                title={selectedRole?.title || ''}
                token={token}
            />
        </AppLayout>
    );
}

