import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Event } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, MapPin, Users, Search, Filter, Loader2, Zap, ArrowRight, Sparkles, Trophy, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Nexus Events', href: '/events' },
];

export default function EventsHub() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'club' | 'company' | 'publisher'>('all');
    const { token, user } = useAuth();
    const [attendingId, setAttendingId] = useState<number | null>(null);
    const [attendingEventIds, setAttendingEventIds] = useState<number[]>([]);

    useEffect(() => {
        fetchEvents();
        if (token) fetchMyAttendances();
    }, [token, filterType]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const params: any = { upcoming: true };
            if (filterType !== 'all') params.type = filterType;
            if (searchTerm) params.search = searchTerm;

            const response = await axios.get('/api/events', { params });
            setEvents(response.data.data);
        } catch (error) {
            console.error('Failed to fetch events', error);
            toast.error("Signal lost. Could not retrieve operations.");
        } finally {
            setLoading(false);
        }
    };

    const fetchMyAttendances = async () => {
        try {
            const response = await axios.get('/api/my-attendances', {
                 headers: { Authorization: `Bearer ${token}` }
            });
            setAttendingEventIds(response.data || []);
        } catch (e) {
            console.error('Failed to sync registrations', e);
        }
    };

    const handleAttend = async (eventId: number) => {
        if (!token) {
            toast.error("Unauthorized. Please identify yourself (Login).");
            router.visit('/login');
            return;
        }

        setAttendingId(eventId);
        try {
            await axios.post(`/api/events/${eventId}/attend`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Roster updated. Mission start sequence initiated!");
            setAttendingEventIds(prev => [...prev, eventId]);
            fetchEvents(); // Refresh counts
        } catch (error: any) {
            if (error.response?.status === 409 && error.response?.data?.message.includes('already registered')) {
                setAttendingEventIds(prev => [...prev].includes(eventId) ? prev : [...prev, eventId]);
                toast.info("Status synchronized. You are already on the roster.");
            } else {
                toast.error(error.response?.data?.message || "Deployment failed.");
            }
        } finally {
            setAttendingId(null);
        }
    };

    const filteredEvents = events.filter(e => 
        e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Operations Hub | Campus Nexus" />

            <div className="flex h-full flex-1 flex-col overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 pb-32">
                
                {/* Cinematic Header */}
                <div className="relative h-[450px] w-full flex items-center justify-center overflow-hidden">
                    <img 
                        src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=2070" 
                        className="absolute inset-0 w-full h-full object-cover opacity-30 scale-110 blur-sm"
                        alt="Events Hero"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#F8FAFC]/50 dark:via-gray-950/50 to-[#F8FAFC] dark:to-gray-950" />
                    
                    <div className="relative z-10 text-center space-y-8 max-w-4xl px-6">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <Badge className="bg-indigo-600/10 text-indigo-600 border-indigo-600/20 px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.4em] mb-6 backdrop-blur-xl">
                                Live Operations Matrix
                            </Badge>
                            <h1 className="text-6xl md:text-8xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic leading-none">
                                Campus <span className="text-indigo-600">Roadmap.</span>
                            </h1>
                            <p className="text-xl text-gray-500 dark:text-gray-400 font-medium mt-6 max-w-2xl mx-auto italic">
                                From elite hackathons to campus festivals. Every major deployment across the ecosystem, mapped and ready for intake.
                            </p>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="flex flex-col md:flex-row items-center gap-4 bg-white dark:bg-gray-900 p-3 rounded-[2.5rem] shadow-premium max-w-2xl mx-auto border border-white/10"
                        >
                            <div className="flex-1 w-full relative group">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-hover:text-indigo-500 transition-colors" size={20} />
                                <Input 
                                    placeholder="Scanning for specific signals..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="h-14 pl-16 pr-6 border-none bg-transparent font-bold text-lg placeholder:text-gray-300 focus-visible:ring-0"
                                />
                            </div>
                            <div className="flex gap-2 p-1 bg-gray-50 dark:bg-black/40 rounded-3xl">
                                {['all', 'club', 'company', 'publisher'].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setFilterType(type as any)}
                                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${filterType === type ? 'bg-black text-white shadow-xl italic' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Events Grid */}
                <div className="max-w-7xl mx-auto w-full px-6 -mt-10 relative z-20">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-[500px] bg-white dark:bg-gray-900 rounded-[3.5rem] animate-pulse shadow-premium border border-gray-100 dark:border-gray-800" />
                            ))}
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="bg-white dark:bg-gray-900 rounded-[4rem] p-32 text-center shadow-premium border border-gray-100 dark:border-gray-800 border-dashed">
                             <Sparkles size={80} className="text-gray-200 mx-auto mb-10 animate-pulse" />
                             <h3 className="font-black text-gray-900 dark:text-white text-4xl mb-4 italic uppercase tracking-tighter">No Operations Found</h3>
                             <p className="text-gray-400 text-xl font-medium max-w-sm mx-auto">The spectrum is clear. No active signals matching your current filters.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {filteredEvents.map((event, idx) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1, duration: 0.8 }}
                                    className="group bg-white dark:bg-gray-900 rounded-[3.5rem] overflow-hidden shadow-premium border border-gray-100 dark:border-gray-800 transition-all hover:shadow-2xl hover:-translate-y-3"
                                >
                                    <div className="h-56 relative overflow-hidden">
                                        <img 
                                            src={event.banner_image || `https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=2069`} 
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                            alt={event.title}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                                        
                                        <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                                            <Badge className="bg-white/90 backdrop-blur-md text-black border-none font-black text-[10px] px-4 py-2 rounded-2xl shadow-lg">
                                                {new Date(event.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </Badge>
                                            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl italic font-black">
                                                {event.ticket_price > 0 ? `$${Math.round(event.ticket_price)}` : '0'}
                                            </div>
                                        </div>

                                        <div className="absolute bottom-6 left-8 flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-black border border-white/20 p-0.5 overflow-hidden">
                                                <img 
                                                    src={(event.host as any)?.logo ? `/storage/${(event.host as any).logo}` : `https://api.dicebear.com/7.x/shapes/svg?seed=${event.host_id}`} 
                                                    className="w-full h-full object-cover rounded-[0.5rem]"
                                                    alt="Host"
                                                />
                                            </div>
                                            <span className="text-white text-[10px] font-black uppercase tracking-widest bg-black/40 backdrop-blur-md px-3 py-1 rounded-full">
                                                {(event.host as any)?.name}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-10 space-y-8">
                                        <div className="space-y-3">
                                            <h4 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic leading-tight group-hover:text-indigo-600 transition-colors">
                                                {event.title}
                                            </h4>
                                            <div className="flex items-center gap-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                                                <div className="flex items-center gap-1.5"><MapPin size={14} className="text-indigo-400" /> {event.location || 'Nexus Hall'}</div>
                                                <div className="flex items-center gap-1.5"><Calendar size={14} className="text-pink-400" /> {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                            <p className="text-sm text-gray-500 font-medium line-clamp-3 leading-relaxed pt-2">
                                                {event.description || "Mission parameters classified. Direct intake required to access full data spectrum."}
                                            </p>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between p-5 bg-gray-50 dark:bg-black/30 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.2em]">Deployment Stats</p>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex -space-x-2">
                                                            {[1, 2, 3].map(i => (
                                                                <div key={i} className="h-7 w-7 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-400 group-hover:rotate-12 transition-transform">U</div>
                                                            ))}
                                                        </div>
                                                        <span className="text-xs font-black text-gray-600 dark:text-gray-300 ml-2">
                                                            {event.attendees_count} / {event.max_capacity || '∞'} ENLISTED
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                     <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.2em]">Efficiency</p>
                                                     <p className="text-xs font-black text-indigo-600 italic">ACTIVE</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-3">
                                                <Link href={`/clubs/${event.host_id}`} className="flex-1">
                                                    <Button variant="ghost" className="w-full h-16 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest transition-all">
                                                        View Unit
                                                    </Button>
                                                </Link>
                                                <Button 
                                                    onClick={() => handleAttend(event.id)}
                                                    disabled={attendingId === event.id || (event.max_capacity && (event.attendees_count || 0) >= event.max_capacity) || attendingEventIds.includes(event.id)}
                                                    className={`flex-[1.5] h-16 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl transition-all ${attendingEventIds.includes(event.id) ? 'bg-green-600 text-white hover:bg-green-700 shadow-green-100' : 'bg-black text-white hover:bg-indigo-600 shadow-indigo-100'}`}
                                                >
                                                    {attendingId === event.id ? <Loader2 className="animate-spin h-5 w-5" /> : attendingEventIds.includes(event.id) ? 'Already Enlisted' : 'Execute Intake'}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .shadow-premium {
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.03), 0 30px 60px -30px rgba(0,0,0,0.05);
                }
                *::-webkit-scrollbar {
                    width: 8px;
                }
                *::-webkit-scrollbar-track {
                    background: transparent;
                }
                *::-webkit-scrollbar-thumb {
                    background: #E2E8F0;
                    border-radius: 10px;
                }
                .dark *::-webkit-scrollbar-thumb {
                    background: #1F2937;
                }
            `}} />
        </AppLayout>
    );
}
