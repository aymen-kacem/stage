import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, GraduationCap, Check, ExternalLink, ShieldCheck, Bookmark, Loader2, ArrowRight } from 'lucide-react';

interface University {
    id: number;
    name: string;
    bio?: string | null;
    user_type: string;
    company_logo?: string | null;
    is_followed: boolean;
}

const breadcrumbs = [{ title: 'Publishers Hub', href: '/universities' }];

export default function Universities() {
    const { user: currentUser, token } = useAuth();
    const [universities, setUniversities] = useState<University[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [interacting, setInteracting] = useState<Set<number>>(new Set());

    useEffect(() => {
        fetchUniversities();
    }, [token]);

    const fetchUniversities = async () => {
        if (!token) return;
        try {
            const response = await fetch('/api/users?type=university', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setUniversities(data);
            }
        } catch (error) {
            console.error('Failed to fetch universities:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollowToggle = async (universityId: number, currentlyFollowed: boolean) => {
        setInteracting(prev => new Set(prev).add(universityId));
        try {
            const method = currentlyFollowed ? 'DELETE' : 'POST';
            const endpoint = `/api/follow/${universityId}`;
            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
            });

            if (response.ok) {
                setUniversities(prev => prev.map(c =>
                    c.id === universityId ? { ...c, is_followed: !currentlyFollowed } : c
                ));
            }
        } catch (error) {
            console.error('Follow operation failed:', error);
        } finally {
            setInteracting(prev => {
                const newSet = new Set(prev);
                newSet.delete(universityId);
                return newSet;
            });
        }
    };

    const filteredUniversities = universities.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as any } }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Publishers Hub | News & Updates" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 pb-12 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-amber-600 rounded-[1.5rem] shadow-2xl shadow-amber-100 dark:shadow-none animate-pulse">
                                    <GraduationCap size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">PUBLISHERS.HUB</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">Official institution faculties and news publishers. Follow them to stay updated on academic events and official broadcasts.</p>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                            <div className="relative group flex-1 md:w-[320px]">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-600 transition-colors" size={20} />
                                <Input
                                    placeholder="Search publishers..."
                                    className="h-16 pl-14 rounded-2xl border-none bg-white shadow-premium text-lg font-bold placeholder:text-gray-200"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-amber-600 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Institutional Data</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {filteredUniversities.map((university) => {
                                const is_interacting = interacting.has(university.id);

                                return (
                                    <motion.div key={university.id} variants={itemVariants}>
                                        <div className="group overflow-hidden border-none shadow-premium rounded-[3.5rem] bg-white hover:scale-[1.02] transition-all duration-500 flex flex-col h-full relative p-10 items-center text-center">

                                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                                                <GraduationCap size={100} className="text-amber-600" />
                                            </div>

                                            <div className="relative mb-8">
                                                <Avatar className="h-28 w-28 border-[8px] border-white shadow-2xl group-hover:rotate-3 transition-transform">
                                                    <AvatarImage src={university.company_logo || `https://api.dicebear.com/7.x/initials/svg?seed=${university.name}`} />
                                                    <AvatarFallback className="bg-amber-50 text-amber-600 font-black text-2xl">{university.name[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className="absolute -bottom-1 -right-1 h-10 w-10 bg-amber-600 border-4 border-white rounded-full flex items-center justify-center">
                                                    <ShieldCheck size={16} className="text-white" />
                                                </div>
                                            </div>

                                            <div className="space-y-2 mb-8 flex-grow">
                                                <h3 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">
                                                    {university.name}
                                                </h3>
                                                <div className="flex items-center justify-center gap-2">
                                                    <Badge className="bg-amber-100 text-amber-600 border-none text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1">
                                                        Official Publisher
                                                    </Badge>
                                                </div>
                                                {university.bio && (
                                                    <p className="text-sm text-gray-400 font-medium italic mt-4 line-clamp-3">
                                                        "{university.bio}"
                                                    </p>
                                                )}
                                            </div>

                                            <div className="w-full space-y-4">
                                                <div className="grid grid-cols-2 gap-4 mb-6">
                                                    <div className="p-4 bg-gray-50 rounded-[2rem]">
                                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 font-sans">Events</p>
                                                        <p className="text-sm font-black text-gray-900 italic">Active</p>
                                                    </div>
                                                    <div className="p-4 bg-gray-50 rounded-[2rem]">
                                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1 font-sans">Posts</p>
                                                        <p className="text-sm font-black text-gray-900 italic">Daily Updates</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-3">
                                                    <Button
                                                        onClick={() => handleFollowToggle(university.id, university.is_followed)}
                                                        disabled={is_interacting}
                                                        className={`w-full h-16 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all gap-3 shadow-xl ${university.is_followed
                                                                ? 'bg-amber-100 text-amber-600 hover:bg-amber-200'
                                                                : 'bg-black hover:bg-amber-600 text-white'
                                                            }`}
                                                    >
                                                        {is_interacting ? <Loader2 size={18} className="animate-spin" /> : (
                                                            university.is_followed ? (
                                                                <><Check size={18} /> Following Institution</>
                                                            ) : (
                                                                <><Bookmark size={18} /> Follow for Updates</>
                                                            )
                                                        )}
                                                    </Button>
                                                    <Link href={`/profile/${university.id}`} className="w-full">
                                                        <Button variant="ghost" className="w-full h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-400 gap-2 hover:bg-gray-50">
                                                            Visit Headquarters <ExternalLink size={14} />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}

                    {filteredUniversities.length === 0 && !loading && (
                        <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium border-none">
                            <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Search size={48} className="text-gray-200" />
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">No Institutions Found</h3>
                            <p className="text-gray-400 font-medium text-lg max-w-md mx-auto">Try searching for a different university or check back later.</p>
                        </div>
                    )}

                    <div className="pt-12 border-t border-gray-100 flex justify-center">
                        <Link href="/dashboard">
                            <Button variant="ghost" className="h-16 px-10 rounded-2xl font-black text-gray-900 text-lg gap-4 group">
                                Back to Nexus <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                            </Button>
                        </Link>
                    </div>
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
