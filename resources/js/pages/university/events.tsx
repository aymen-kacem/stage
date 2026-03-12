import { Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Calendar, Users, MapPin, Plus, Loader2, Sparkles, Building2, Ticket } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';
import { toast } from 'sonner';

interface Event {
    id: number;
    title: string;
    description: string;
    start_time: string;
    location: string;
    ticket_price: number;
    max_capacity: number;
    attendees_count: number;
    banner_image: string | null;
}

export default function UniversityEvents() {
    const { token, user } = useAuth();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Create Mode
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        start_time: '',
        location: '',
        ticket_price: '0',
        max_capacity: '',
    });

    // Attendees Mode
    const [viewingEvent, setViewingEvent] = useState<Event | null>(null);
    const [attendees, setAttendees] = useState<any[]>([]);
    const [loadingAttendees, setLoadingAttendees] = useState(false);

    useEffect(() => {
        if (token && user) fetchMyEvents();
    }, [token, user]);

    const fetchMyEvents = async () => {
        setLoading(true);
        try {
            // Fetch events created by logging university user
            const response = await axios.get('/api/events', {
                params: { host_id: user?.id, upcoming: 'false' },
                headers: { Authorization: `Bearer ${token}` }
            });
            setEvents(response.data.data);
        } catch (error) {
            console.error('Failed to load events', error);
            toast.error('Failed to synchronize event data.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        try {
            await axios.post('/api/events', {
                ...formData,
                host_id: user?.id,
                host_type: 'university' // Maps to App/Models/User logic internally on backend mapped as user type but Event controller accepts host type university for University users
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Event officially scheduled & broadcasted.');
            setIsCreateOpen(false);
            setFormData({ title: '', description: '', start_time: '', location: '', ticket_price: '0', max_capacity: '' });
            fetchMyEvents();
        } catch (error: any) {
             toast.error(error.response?.data?.message || 'Failed to initialize event.');
        } finally {
            setCreating(false);
        }
    };

    const viewAttendees = async (event: Event) => {
        setViewingEvent(event);
        setLoadingAttendees(true);
        try {
            const response = await axios.get(`/api/events/${event.id}/attendees`, {
                 headers: { Authorization: `Bearer ${token}` }
            });
            setAttendees(response.data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch roster.');
        } finally {
            setLoadingAttendees(false);
        }
    };

    return (
        <AppLayout breadcrumbs={[
            { title: user?.user_type === 'publisher' ? 'Publisher Hub' : 'Institutional Suite', href: '/university/dashboard' },
            { title: 'Events Management', href: '/university/events' }
        ]}>
            <Head title={`Events Management | ${user?.user_type === 'publisher' ? 'Publisher' : 'University'} Hub`} />

            <div className="flex h-full flex-col p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 pb-32">
                <div className="max-w-6xl mx-auto w-full space-y-10">
                    
                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-black dark:bg-white flex items-center justify-center shadow-xl rotate-3">
                                <Calendar size={32} className="text-white dark:text-black" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">Global Events</h1>
                                <p className="text-gray-500 font-medium text-sm mt-2">Manage workshops, corporate faires, and university milestones.</p>
                            </div>
                        </div>
                        <Button 
                            onClick={() => setIsCreateOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-12 px-6 shadow-xl font-bold uppercase tracking-widest text-xs"
                        >
                            <Plus className="mr-2 h-4 w-4" /> Schedule Deployment
                        </Button>
                    </div>

                    {/* Events List */}
                    {loading ? (
                        <div className="flex flex-col items-center py-20">
                            <Loader2 className="animate-spin h-10 w-10 text-indigo-600 mb-4" />
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Loading Event Operations...</p>
                        </div>
                    ) : events.length === 0 ? (
                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-32 text-center shadow-premium border-none border-dashed border-gray-100">
                            <Sparkles size={64} className="text-gray-200 mx-auto mb-6 animate-pulse" />
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white">No Active Operations</h3>
                            <p className="text-gray-400 font-medium max-w-sm mx-auto mt-2">Begin organizing academic events or campus-wide assemblies to engage talent.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {events.map(event => (
                                <Card key={event.id} className="rounded-[2.5rem] border-none shadow-premium overflow-hidden group hover:scale-[1.02] transition-transform duration-500 bg-white dark:bg-gray-900">
                                    <div className="h-40 relative bg-gray-100 dark:bg-gray-800 overflow-hidden">
                                         <img 
                                            src={event.banner_image || `https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=2069`} 
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                            alt={event.title}
                                        />
                                        <div className="absolute inset-0 bg-black/40" />
                                        <div className="absolute top-4 left-4">
                                            <Badge className="bg-white text-black font-black uppercase tracking-widest text-[9px] px-3 py-1 rounded-full shadow-lg border-none">
                                                {new Date(event.start_time).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                                            </Badge>
                                        </div>
                                    </div>
                                    <CardContent className="p-8 space-y-6">
                                        <div>
                                            <h3 className="text-2xl font-black text-gray-900 dark:text-white italic uppercase tracking-tighter hover:text-indigo-600 transition-colors">{event.title}</h3>
                                            <div className="flex items-center gap-4 text-xs font-bold text-gray-400 mt-2 uppercase tracking-wider">
                                                <span className="flex items-center"><MapPin className="mr-1 h-3 w-3" /> {event.location || 'TBA'}</span>
                                                <span className="flex items-center"><Calendar className="mr-1 h-3 w-3" /> {new Date(event.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-black/20 p-4 rounded-3xl">
                                            <div className="text-center">
                                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Enlisted</p>
                                                <p className="font-black italic text-indigo-600 text-lg">{event.attendees_count} / {event.max_capacity || '∞'}</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Ticket Status</p>
                                                <p className="font-black italic text-gray-900 dark:text-white text-lg">{event.ticket_price > 0 ? `$${event.ticket_price}` : 'FREE'}</p>
                                            </div>
                                        </div>

                                        <Button 
                                            onClick={() => viewAttendees(event)}
                                            className="w-full h-14 bg-black text-white hover:bg-gray-800 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all gap-2"
                                        >
                                            <Users size={16} /> Access Event Roster
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Create Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
                    <div className="p-8 bg-indigo-600 text-white">
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">New Operation</DialogTitle>
                        <DialogDescription className="text-indigo-100/80 mt-2 text-sm">
                            Configure event parameters for the global timeline sequence.
                        </DialogDescription>
                    </div>
                    <form onSubmit={handleCreateEvent} className="p-8 space-y-6 bg-white dark:bg-gray-900">
                        <div className="space-y-2">
                            <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Operation Code (Title)</Label>
                            <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border-none font-bold" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Launch Timeline</Label>
                                <Input type="datetime-local" required value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} className="h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border-none font-bold" />
                            </div>
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Deployment Coordinates</Label>
                                <Input required placeholder="Main Hall..." value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border-none font-bold" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Mission Parameters (Description)</Label>
                            <Textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="min-h-[100px] bg-gray-50 dark:bg-gray-800 rounded-xl border-none resize-none font-medium" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Capacity Limit</Label>
                                <Input type="number" value={formData.max_capacity} onChange={e => setFormData({...formData, max_capacity: e.target.value})} className="h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border-none font-bold" placeholder="Infinity..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black tracking-widest text-gray-400">Intake Cost ($)</Label>
                                <Input type="number" min="0" step="0.01" value={formData.ticket_price} onChange={e => setFormData({...formData, ticket_price: e.target.value})} className="h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border-none font-bold" />
                            </div>
                        </div>

                        <DialogFooter className="pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)} className="rounded-xl uppercase font-black text-[10px] tracking-widest h-12 px-6">Abort</Button>
                            <Button type="submit" disabled={creating} className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg uppercase font-black text-[10px] tracking-widest h-12 px-8">
                                {creating ? <Loader2 className="animate-spin h-4 w-4" /> : 'Confirm Authorization'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Attendees Modal */}
            <Dialog open={!!viewingEvent} onOpenChange={(open) => !open && setViewingEvent(null)}>
                <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-gray-900">
                     <div className="p-8 bg-black">
                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Event Roster</DialogTitle>
                        <DialogDescription className="text-gray-400 mt-2 text-sm font-bold uppercase tracking-wider">
                            Viewing personnel cleared for: <span className="text-white italic">{viewingEvent?.title}</span>
                        </DialogDescription>
                    </div>
                    
                    <div className="p-8 max-h-[60vh] overflow-y-auto">
                        {loadingAttendees ? (
                            <div className="flex flex-col justify-center items-center py-10">
                                <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Decrypting Roster...</span>
                            </div>
                        ) : attendees.length === 0 ? (
                            <div className="text-center py-10">
                                <Users className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                                <p className="text-gray-500 font-bold italic">No participants have enlisted for this operation yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {attendees.map(attendee => (
                                    <div key={attendee.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-indigo-100 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 bg-white dark:bg-gray-800 rounded-full border-2 border-indigo-100 shadow-sm overflow-hidden flex items-center justify-center font-black text-indigo-600">
                                                {attendee.user?.company_logo ? (
                                                     <img src={attendee.user.company_logo} className="h-full w-full object-cover" alt="" />
                                                ) : (
                                                    attendee.user?.name[0]
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">{attendee.user?.name}</p>
                                                <p className="text-[10px] font-black tracking-widest uppercase text-gray-400">{attendee.user?.user_type || 'Student'} • {attendee.user?.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {attendee.checked_in_at && (
                                                <Badge className="bg-green-100 text-green-700 border-none font-black text-[9px] uppercase tracking-widest px-3 py-1 rounded-full">Checked In</Badge>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

        </AppLayout>
    );
}
