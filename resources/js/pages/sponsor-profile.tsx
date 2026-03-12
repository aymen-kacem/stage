import { Head, router, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building, Globe, Mail, Users, ArrowLeft, Check, Zap, Sparkles, ShieldCheck, Megaphone, Activity, Target, Plus, Loader2, MessageSquare } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import PostCard from '@/components/feed/PostCard';
import CreatePostModal from '@/components/feed/CreatePostModal';
import { Post } from '@/types';

interface Sponsor {
    id: number;
    name: string;
    company_name: string;
    company_logo: string;
    company_description: string;
    website: string;
    email: string;
    followers_count: number;
    user_type: string;
}

export default function SponsorProfile({ id }: { id: string | number }) {
    const { token, user: activeUser } = useAuth();
    const [sponsor, setSponsor] = useState<Sponsor | null>(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [posts, setPosts] = useState<Post[]>([]);
    const [postsLoading, setPostsLoading] = useState(false);

    const sponsorId = id || new URLSearchParams(window.location.search).get('id');

    useEffect(() => {
        if (!sponsorId || !token) return;

        setLoading(true);
        axios.get(`/api/profile/${sponsorId}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setSponsor(res.data);
                setIsFollowing(res.data.is_followed || false);
                setLoading(false);
                fetchPosts();
            })
            .catch(() => setLoading(false));
    }, [sponsorId, token]);

    const fetchPosts = async () => {
        if (!sponsorId || !token) return;
        setPostsLoading(true);
        try {
            const res = await axios.get(`/api/posts/author/${sponsorId}?type=user`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data.data);
        } catch (err) {
            console.error('Failed to fetch author posts', err);
        } finally {
            setPostsLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!token || !sponsor) return;
        try {
            if (isFollowing) {
                await axios.delete(`/api/follow/${sponsor.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsFollowing(false);
            } else {
                await axios.post(`/api/follow/${sponsor.id}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsFollowing(true);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const breadcrumbs = [
        { 
            title: ['university', 'publisher'].includes(sponsor?.user_type || '') ? 'Publishers Hub' : 'Sponsors Hub', 
            href: ['university', 'publisher'].includes(sponsor?.user_type || '') ? '/universities' : '/offers' 
        },
        { title: sponsor?.company_name || 'Entity Profile', href: '#' }
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <Loader2 className="animate-spin h-12 w-12 text-indigo-600" />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Entity Data</p>
                </div>
            </AppLayout>
        );
    }

    if (!sponsor) return <div className="p-12 text-center text-red-500 font-black uppercase tracking-widest italic">Signal Error: Entity Not Found.</div>;

    const isUniversity = ['university', 'publisher'].includes(sponsor.user_type);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${sponsor.company_name || sponsor.name} | Executive Profile`} />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 py-12 px-6 md:px-12 lg:px-24">
                <div className="max-w-6xl mx-auto">

                    {/* Elite Pivot Controller */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-10"
                    >
                        <Button
                            variant="ghost"
                            onClick={() => window.history.back()}
                            className="h-14 px-6 rounded-2xl bg-white dark:bg-gray-900 shadow-premium hover:bg-black hover:text-white transition-all group"
                        >
                            <ArrowLeft className="h-5 w-5 mr-3 group-hover:-translate-x-1 transition-transform" />
                            <span className="font-black uppercase text-[10px] tracking-widest">Return to Index</span>
                        </Button>
                    </motion.div>

                    <div className="grid lg:grid-cols-12 gap-12 items-start">

                        {/* Executive Identity Sidebar */}
                        <div className="lg:col-span-4 space-y-10 sticky top-12">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6 }}
                            >
                                <Card className="text-center p-12 overflow-hidden border-none shadow-premium rounded-[3.5rem] bg-white dark:bg-gray-900 relative">
                                    <div className={`absolute top-0 inset-x-0 h-32 opacity-10 ${isUniversity ? 'bg-gradient-to-br from-amber-600 to-orange-700' : 'bg-gradient-to-br from-indigo-600 to-purple-700'}`} />

                                    <div className="relative z-10">
                                        <div className="h-32 w-32 bg-white dark:bg-gray-950 rounded-[2.5rem] mx-auto mb-8 flex items-center justify-center text-indigo-600 shadow-2xl border-4 border-gray-50 dark:border-gray-800 overflow-hidden">
                                            {sponsor.company_logo ? (
                                                <img src={sponsor.company_logo} alt={sponsor.company_name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Building size={48} className={isUniversity ? 'text-amber-600' : 'text-indigo-600'} />
                                            )}
                                        </div>

                                        <div className="space-y-4 mb-10">
                                            <Badge className={`${isUniversity ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-900'} border-none px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm`}>
                                                {isUniversity ? 'Academic Institution' : 'Verified Sponsor'}
                                            </Badge>
                                            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">
                                                {sponsor.company_name || sponsor.name}
                                            </h1>
                                            <div className="flex items-center justify-center gap-2 text-gray-400 font-bold italic text-sm">
                                                <Target size={14} className={isUniversity ? 'text-amber-500' : 'text-indigo-500'} /> 
                                                {isUniversity ? 'Learning & Innovation Hub' : 'Official Ecosystem Partner'}
                                            </div>
                                        </div>

                                        {activeUser && activeUser.id !== sponsor.id && (
                                            <Button
                                                onClick={handleFollow}
                                                className={`h-16 w-full rounded-3xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-2xl ${isFollowing
                                                    ? 'bg-green-500 text-white hover:bg-red-500'
                                                    : (isUniversity ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-black text-white hover:bg-indigo-600')
                                                    }`}
                                            >
                                                {isFollowing ? (
                                                    <><Check className="h-5 w-5 mr-3" /> Connected</>
                                                ) : (
                                                    <><Plus className="h-5 w-5 mr-3" /> Follow Entity</>
                                                )}
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <Card className="p-10 border-none shadow-premium rounded-[3rem] bg-white dark:bg-gray-900 relative overflow-hidden group">
                                    <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:scale-125 transition-transform duration-[2s]">
                                        <Activity size={150} className="text-indigo-600" />
                                    </div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.3em] text-gray-300 mb-8 flex items-center gap-2">
                                        <ShieldCheck size={16} className="text-indigo-400" /> Communication Protocol
                                    </h3>
                                    <div className="space-y-6">
                                        <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 transition-hover hover:border-indigo-100 flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-xl bg-white dark:bg-gray-900 flex items-center justify-center text-indigo-600 shadow-sm">
                                                <Mail size={20} />
                                            </div>
                                            <div className="truncate">
                                                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Nexus Email</p>
                                                <p className="text-sm font-black text-gray-900 dark:text-white italic truncate">{sponsor.email}</p>
                                            </div>
                                        </div>

                                        {sponsor.website && (
                                            <a href={sponsor.website} target="_blank" className="block group/link">
                                                <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 transition-all group-hover/link:border-indigo-600 flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-xl bg-white dark:bg-gray-900 flex items-center justify-center text-indigo-600 shadow-sm group-hover/link:bg-indigo-600 group-hover/link:text-white">
                                                        <Globe size={20} />
                                                    </div>
                                                    <div className="truncate">
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Secure Terminal</p>
                                                        <p className="text-sm font-black text-indigo-600 italic truncate tracking-tight uppercase underline-offset-4 decoration-2">{sponsor.website.replace(/^https?:\/\//, '')}</p>
                                                    </div>
                                                </div>
                                            </a>
                                        )}

                                        <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-white flex items-center justify-center text-indigo-600 shadow-sm">
                                                    <Users size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest leading-none mb-1">Network Base</p>
                                                    <p className="text-sm font-black text-indigo-600 italic leading-none">{sponsor.followers_count || 0} Followers</p>
                                                </div>
                                            </div>
                                            <Activity size={16} className="text-indigo-400 animate-pulse" />
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        </div>

                        {/* Intelligence & Opportunities */}
                        <div className="lg:col-span-8 space-y-12">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <Card className="p-12 border-none shadow-premium rounded-[4rem] bg-white dark:bg-gray-900 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:rotate-12 transition-transform duration-[3s]">
                                        <Building size={300} className="text-indigo-600" />
                                    </div>
                                    <div className="relative z-10 space-y-10">
                                        <div className="flex items-center gap-4">
                                            <div className={`h-2 w-10 rounded-full ${isUniversity ? 'bg-amber-600' : 'bg-indigo-600'}`} />
                                            <h2 className="text-xs font-black text-gray-300 uppercase tracking-[0.4em]">Axiom Description</h2>
                                        </div>
                                        <div className="prose prose-xl prose-indigo dark:prose-invert max-w-none">
                                            <p className="text-2xl font-medium text-gray-600 dark:text-gray-300 leading-[1.6] italic">
                                                {sponsor.company_description || 'This high-authority entity is currently migrating its executive data. Full synchronization pending.'}
                                            </p>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>

                            {/* Feed Section */}
                            <div className="space-y-8">
                                <div className="flex justify-between items-center px-4">
                                    <div className="flex items-center gap-4">
                                        <h3 className="text-xl font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white italic">Signal Stream</h3>
                                        {activeUser?.id === sponsor.id && (
                                            <CreatePostModal 
                                                token={token || ''} 
                                                user={activeUser} 
                                                onSuccess={fetchPosts}
                                                trigger={
                                                    <Button className="rounded-full bg-black text-white px-6 h-10 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all">
                                                        <Megaphone className="mr-2 h-3 w-3" /> New Broadcast
                                                    </Button>
                                                }
                                            />
                                        )}
                                    </div>
                                    <Badge variant="outline" className="border-indigo-100 text-indigo-600 uppercase text-[10px] font-black">{posts.length} TRANSMISSIONS</Badge>
                                </div>

                                {postsLoading ? (
                                    <div className="flex flex-col items-center justify-center py-20 bg-white/50 rounded-[3rem] border border-dashed border-gray-100">
                                        <Loader2 className="animate-spin h-8 w-8 text-indigo-400 mb-4" />
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Intercepting Feed...</p>
                                    </div>
                                ) : posts.length > 0 ? (
                                    <div className="space-y-8">
                                        {posts.map(post => (
                                            <PostCard key={post.id} post={post} currentUserToken={token || ''} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-20 text-center bg-white rounded-[4rem] shadow-premium border border-gray-50">
                                        <Megaphone size={48} className="mx-auto text-gray-100 mb-6" />
                                        <h4 className="text-xl font-black text-gray-900 italic uppercase">Silence in the Nexus</h4>
                                        <p className="text-gray-400 font-bold mt-2">This entity has no active broadcasts in the current cycle.</p>
                                    </div>
                                )}
                            </div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Card className="p-12 border-none shadow-premium rounded-[4rem] bg-black text-white relative overflow-hidden group">
                                    {/* Cinematic Background */}
                                    <div className="absolute inset-0 z-0">
                                        <img
                                            src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&q=80&w=2084"
                                            className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-[5s]"
                                            alt="Opportunities"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 to-black" />
                                    </div>

                                    <div className="relative z-10 space-y-10">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/20">
                                                        <Zap size={24} className="text-indigo-400 fill-current" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300">Live Opportunities</span>
                                                </div>
                                                <h2 className="text-4xl font-black italic tracking-tighter uppercase leading-none">The Recruitment Pipeline</h2>
                                                <p className="text-gray-400 font-bold text-lg leading-relaxed max-lg:lg-relaxed max-w-lg">Access exclusive openings, mentorship tracks, and {isUniversity ? 'academic initiatives' : 'sponsorship initiatives'} established by {sponsor.company_name || sponsor.name}.</p>
                                            </div>
                                            <Button
                                                asChild
                                                size="lg"
                                                className="h-20 px-12 rounded-[2rem] bg-indigo-600 hover:bg-white hover:text-black text-white font-black text-xs uppercase tracking-widest shadow-2xl transition-all duration-500 group/btn"
                                            >
                                                <Link href="/offers">
                                                    Scan Pipeline <ArrowLeft className="rotate-180 ml-4 h-6 w-6 group-hover/btn:translate-x-3 transition-transform" />
                                                </Link>
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-10 border-t border-white/10">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-indigo-400">
                                                    <ShieldCheck size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase text-indigo-300 tracking-widest">Security Factor</p>
                                                    <p className="text-sm font-black italic">High-Authority Verified</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-purple-400">
                                                    <Sparkles size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase text-purple-300 tracking-widest">Growth Vector</p>
                                                    <p className="text-sm font-black italic">Accelerator Active</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        </div>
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
