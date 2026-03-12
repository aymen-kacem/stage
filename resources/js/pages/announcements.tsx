import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Tag, User, Building, Clock, Sparkles, Zap, ArrowRight, Radio, Filter, Plus } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

interface Announcement {
    id: number;
    title: string;
    description: string;
    event_at: string;
    price: string | null;
    location: string | null;
    user: {
        id: number;
        name: string;
        user_type: 'student' | 'sponsor';
        company_name: string | null;
    };
    created_at: string;
}

const breadcrumbs = [{ title: 'Campus Pulse', href: '/announcements' }];

export default function Announcements() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    const { token } = useAuth();

    useEffect(() => {
        if (!token) return;

        axios.get('/api/announcements', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setAnnouncements(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [token]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.23, 1, 0.32, 1] as any } }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Campus Pulse | Discovery" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-8">
                <div className="max-w-6xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-indigo-600 rounded-[1.2rem] shadow-xl shadow-indigo-100 animate-pulse">
                                    <Radio size={24} className="text-white" />
                                </div>
                                <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter italic">CAMPUS.PULSE</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-lg max-w-xl">Real-time signals from the ecosystem. Discover events, workshops, and exclusive sponsor sessions.</p>
                        </div>
                        <div className="flex gap-4">
                            <Button variant="outline" className="h-14 px-8 rounded-2xl border-indigo-100 text-indigo-600 font-black flex items-center gap-2 hover:bg-indigo-50">
                                <Filter size={18} /> Global Filter
                            </Button>
                            <Link href="/announcements/create">
                                <Button className="h-14 px-10 rounded-2xl bg-black hover:bg-gray-900 font-black text-white shadow-2xl flex items-center gap-2">
                                    Post Signal <Plus size={18} />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-600 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Signals</p>
                        </div>
                    ) : announcements.length === 0 ? (
                        <Card className="border-none shadow-premium rounded-[3rem] bg-white p-20 text-center">
                            <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Zap className="h-12 w-12 text-gray-300" />
                            </div>
                            <h3 className="text-2xl font-black text-gray-900 italic mb-2">PULSE IS SILENT</h3>
                            <p className="text-gray-400 font-medium">Be the first to broadcast a signal to the campus.</p>
                        </Card>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 gap-8"
                        >
                            {announcements.map((item, idx) => (
                                <motion.div key={item.id} variants={itemVariants}>
                                    <Link href={`/announcements/${item.id}`} className="group block">
                                        <Card className="overflow-hidden border-none shadow-premium rounded-[3rem] bg-white group-hover:scale-[1.01] transition-all duration-500 relative">
                                            {/* Glow Effect on Hover */}
                                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 text-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-1" />

                                            <div className="p-10 flex flex-col md:flex-row items-center gap-10 relative z-10">

                                                {/* Visual Date Indicator */}
                                                <div className="flex-shrink-0 text-center relative">
                                                    <div className="bg-indigo-600 rounded-[2.2rem] h-24 w-24 flex flex-col items-center justify-center shadow-2xl shadow-indigo-100 group-hover:rotate-6 transition-transform">
                                                        <span className="text-white text-3xl font-black leading-none tracking-tight">
                                                            {new Date(item.event_at).getDate()}
                                                        </span>
                                                        <span className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mt-1">
                                                            {new Date(item.event_at).toLocaleString('default', { month: 'short' })}
                                                        </span>
                                                    </div>
                                                    {item.price && (
                                                        <div className="absolute -bottom-2 -right-2 bg-amber-400 text-black px-3 py-1 rounded-full text-[10px] font-black border-4 border-white">
                                                            {item.price === '0' ? 'FREE' : `$${item.price}`}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-grow space-y-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg ${item.user.user_type === 'sponsor' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                                                            {item.user.user_type === 'sponsor' ? <Building size={14} /> : <User size={14} />}
                                                        </div>
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                            Broadcast by {item.user.user_type === 'sponsor' ? item.user.company_name : item.user.name}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-3xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors tracking-tight italic">
                                                        {item.title}
                                                    </h3>

                                                    <p className="text-lg text-gray-500 font-medium line-clamp-2 max-w-3xl leading-relaxed">
                                                        {item.description}
                                                    </p>

                                                    <div className="flex flex-wrap gap-8 py-2">
                                                        <div className="flex items-center gap-3 text-gray-400 group-hover:text-indigo-500 transition-colors">
                                                            <div className="h-10 w-10 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                                                                <Clock size={18} />
                                                            </div>
                                                            <span className="font-bold text-sm">{new Date(item.event_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3 text-gray-400 group-hover:text-indigo-500 transition-colors">
                                                            <div className="h-10 w-10 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                                                                <MapPin size={18} />
                                                            </div>
                                                            <span className="font-bold text-sm">{item.location || 'Ecosystem Entry TBA'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0 hidden md:block">
                                                    <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center shadow-xl shadow-indigo-100">
                                                        <ArrowRight size={24} className="text-white" />
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.05), 0 30px 60px -30px rgba(0,0,0,0.1);
                }
            `}} />
        </AppLayout>
    );
}
