import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Club } from '@/types';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Search, Filter, Loader2, Compass, Sparkles, TrendingUp, Users, Target, Zap, ArrowRight, Layers } from 'lucide-react';
import ClubCard from '@/components/clubs/ClubCard';
import { motion, AnimatePresence } from 'framer-motion';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Guilds & Communities', href: '/clubs' },
];

export default function ClubsIndex() {
    const [clubs, setClubs] = useState<Club[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);

    const { user, token, initializing } = useAuth();

    useEffect(() => {
        if (!initializing) {
            fetchClubs();
        }
    }, [search, category, page, initializing, token]);

    const fetchClubs = async () => {
        setLoading(true);
        try {
            const params = { search, category, page };
            const response = await axios.get('/api/clubs', {
                params,
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setClubs(response.data.data);
        } catch (error) {
            console.error('Failed to fetch clubs', error);
        } finally {
            setLoading(false);
        }
    };

    const categories = [
        { name: 'Tech', icon: <Zap size={14} />, color: 'hover:bg-indigo-50 hover:text-indigo-600' },
        { name: 'Sports', icon: <Target size={14} />, color: 'hover:bg-green-50 hover:text-green-600' },
        { name: 'Art', icon: <Sparkles size={14} />, color: 'hover:bg-pink-50 hover:text-pink-600' },
        { name: 'Academic', icon: <Compass size={14} />, color: 'hover:bg-amber-50 hover:text-amber-600' },
        { name: 'Social', icon: <Users size={14} />, color: 'hover:bg-blue-50 hover:text-blue-600' },
        { name: 'Gaming', icon: <Layers size={14} />, color: 'hover:bg-purple-50 hover:text-purple-600' }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Guilds & Communities | Discover" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-16">

                    {/* Cinematic Hero */}
                    <div className="relative bg-white dark:bg-gray-900 rounded-[4rem] p-12 md:p-24 shadow-premium overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity pointer-events-none duration-1000">
                            <Compass size={600} className="text-indigo-600 rotate-12 transition-transform duration-1000 group-hover:rotate-[20deg]" />
                        </div>

                        <div className="relative z-10 max-w-3xl space-y-8">
                            <Badge className="bg-indigo-50 text-indigo-600 border-none px-6 py-2 rounded-full text-xs font-black uppercase tracking-[0.3em] animate-pulse">
                                Collective Intelligence
                            </Badge>
                            <h1 className="text-6xl md:text-8xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-[0.9]">
                                Find Your <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Tribe.</span>
                            </h1>
                            <p className="text-xl md:text-2xl text-gray-400 font-bold leading-relaxed max-w-2xl">
                                Join the ecosystem's most elite organizations. From advanced research to competitive sports, build your legacy within the campus social fabric.
                            </p>

                            <div className="flex flex-wrap gap-6 pt-4">
                                {user && (
                                    <Link href="/clubs/create">
                                        <Button className="h-20 px-12 rounded-3xl bg-black hover:bg-gray-900 font-black text-white text-xl shadow-2xl flex items-center gap-4 transition-all hover:scale-105">
                                            Initiate Guild <Plus size={24} />
                                        </Button>
                                    </Link>
                                )}
                                <Button className="h-20 px-10 rounded-3xl bg-white border-2 border-gray-100 font-black text-gray-900 text-xl shadow-xl hover:bg-gray-50 flex items-center gap-4">
                                    <TrendingUp size={24} className="text-indigo-600" /> Viral Hub
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Filter Ecosystem */}
                    <div className="space-y-10">
                        <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center justify-between">
                            <div className="relative w-full xl:w-[500px] group">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-300 group-focus-within:text-indigo-600 transition-colors" />
                                <Input
                                    placeholder="Index search for guilds..."
                                    className="pl-16 h-20 rounded-[2rem] border-none bg-white shadow-premium text-xl font-black placeholder:text-gray-200"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="flex gap-4 overflow-x-auto pb-4 w-full xl:w-auto scrollbar-hide no-scrollbar">
                                <Button
                                    onClick={() => setCategory('')}
                                    className={`h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${category === '' ? 'bg-indigo-600 text-white shadow-indigo-100 shadow-xl' : 'bg-white text-gray-400 hover:bg-gray-50'}`}
                                >
                                    Global Matrix
                                </Button>
                                {categories.map((cat) => (
                                    <Button
                                        key={cat.name}
                                        onClick={() => setCategory(cat.name)}
                                        className={`h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3 ${category === cat.name ? 'bg-black text-white shadow-xl' : `bg-white text-gray-400 ${cat.color}`}`}
                                    >
                                        {cat.icon} {cat.name}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Matrix Grid */}
                    <div className="relative">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <div key={i} className="h-[500px] bg-white rounded-[3.5rem] animate-pulse shadow-premium" />
                                ))}
                            </div>
                        ) : clubs.length > 0 ? (
                            <motion.div
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-20"
                            >
                                {clubs.map((club) => (
                                    <motion.div
                                        key={club.id}
                                        variants={{
                                            hidden: { opacity: 0, y: 30 },
                                            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as any } }
                                        }}
                                    >
                                        <ClubCard club={club} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium">
                                <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <Search size={48} className="text-gray-200" />
                                </div>
                                <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">Null Search Frequency</h3>
                                <p className="text-gray-400 font-medium text-lg max-w-md mx-auto mb-12">
                                    The guild index returned zero results for your query. Clear filters to reset the matrix.
                                </p>
                                <Button
                                    className="h-16 px-12 rounded-2xl bg-black text-white font-black uppercase text-xs tracking-widest shadow-2xl"
                                    onClick={() => { setSearch(''); setCategory(''); }}
                                >
                                    Reset Discovery Matrix
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.05), 0 30px 60px -30px rgba(0,0,0,0.1);
                }
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}} />
        </AppLayout>
    );
}

