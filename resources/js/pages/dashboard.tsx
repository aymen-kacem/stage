import { ErrorBoundary } from '@/components/error-boundary';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, Post } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Megaphone, Calendar as CalendarIcon, Users, Plus, Image as ImageIcon, Video, Loader2, Star, Zap, X, TrendingUp, Sparkles, Bell, ArrowUpRight, Trophy, LayoutGrid, ShieldCheck, Activity, Search, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import PostCard from '@/components/feed/PostCard';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useEcho } from '@laravel/echo-react';
import StoryBar from '@/components/feed/StoryBar';
import Leaderboard from '@/components/gamification/Leaderboard';
import MyBadges from '@/components/gamification/MyBadges';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'The Nexus', href: '/dashboard' },
];

export default function Dashboard() {
    const [stats, setStats] = useState({ courses: 0, offers: 0, sessions: 0 });
    const [posts, setPosts] = useState<Post[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);
    const [isPosting, setIsPosting] = useState(false);

    // New Post State
    const [newPostContent, setNewPostContent] = useState('');
    const [showPostModal, setShowPostModal] = useState(false);

    const { token, user, initializing } = useAuth();
    const [localUser, setLocalUser] = useState(user);

    // New Modals State
    const [showSkillsModal, setShowSkillsModal] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [newSkill, setNewSkill] = useState('');
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

    useEffect(() => {
        setLocalUser(user);
    }, [user]);

    // @ts-ignore
    const echo = useEcho();

    useEffect(() => {
        if (!initializing && !token) {
            router.visit('/login');
            return;
        }

        if (user) {
            if (user.user_type === 'company') { router.visit('/company/dashboard'); return; }
            if (user.user_type === 'sponsor') { router.visit('/sponsor/dashboard'); return; }
            if (['university', 'publisher'].includes(user.user_type)) { router.visit('/university/dashboard'); return; }
        }

        if (token) {
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Stats
            axios.get('/api/courses', { headers }).then(res => setStats(prev => ({ ...prev, courses: res.data.length }))).catch(() => { });
            axios.get('/api/offers', { headers }).then(res => setStats(prev => ({ ...prev, offers: res.data.length }))).catch(() => { });
            axios.get('/api/study-rooms', { headers }).then(res => setStats(prev => ({ ...prev, sessions: res.data.length }))).catch(() => { });

            // Fetch Campus Feed
            fetchFeed();

            if (echo) {
                // @ts-ignore
                echo.channel('campus-notifications')
                    .listen('.ClubAnnouncementPosted', (data: any) => {
                        toast(`New announcement from ${data.club_name}!`, {
                            description: data.content,
                            icon: <Megaphone className="text-indigo-500" />
                        });
                    })
                    .listen('.EventUpdated', (data: any) => {
                        toast(`Event "${data.event_title}" was updated!`, {
                            description: 'Check the details in the events tab.',
                            icon: <CalendarIcon className="text-pink-500" />
                        });
                    });

                // @ts-ignore
                echo.channel('study-hall')
                    .listen('.StudyRoomCreated', () => {
                        setStats(prev => ({ ...prev, sessions: prev.sessions + 1 }));
                        toast.success('New study room joined the hall!');
                    });
            }
        }

        return () => {
            if (echo) {
                // @ts-ignore
                echo.leave('campus-notifications');
                // @ts-ignore
                echo.leave('study-hall');
            }
        };
    }, [token, initializing, echo]);

    const handleUpdateProfile = async (data: any, isFormData = false) => {
        setIsUpdatingProfile(true);
        try {
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': isFormData ? 'multipart/form-data' : 'application/json'
            };
            const response = await axios.post('/api/professional/profile', data, { headers });
            setLocalUser(response.data);
            toast.success('Profile boosted successfully!');
            return response.data;
        } catch (error) {
            console.error('Update failed', error);
            toast.error('Failed to update profile.');
        } finally {
            setIsUpdatingProfile(false);
        }
    };

    const handleAddSkill = async () => {
        if (!newSkill.trim()) return;
        const currentSkills = localUser?.skills as string[] || [];
        if (currentSkills.includes(newSkill.trim())) return;

        await handleUpdateProfile({ skills: [...currentSkills, newSkill.trim()] });
        setNewSkill('');
        setShowSkillsModal(false);
    };

    const handleRemoveSkill = async (skillToRemove: string) => {
        const currentSkills = localUser?.skills as string[] || [];
        await handleUpdateProfile({ skills: currentSkills.filter(s => s !== skillToRemove) });
    };

    const handleVideoUpload = async () => {
        if (!videoFile) return;
        const formData = new FormData();
        formData.append('video_cv', videoFile);
        await handleUpdateProfile(formData, true);
        setShowVideoModal(false);
        setVideoFile(null);
    };

    const fetchFeed = async () => {
        setLoadingPosts(true);
        try {
            const res = await axios.get('/api/feed', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(res.data.data);
        } catch (error) {
            console.error('Failed to fetch feed', error);
        } finally {
            setLoadingPosts(false);
        }
    };

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim() || !user) return;

        setIsPosting(true);
        try {
            await axios.post('/api/posts', {
                content: newPostContent,
                author_id: user.id,
                author_type: 'user'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewPostContent('');
            setShowPostModal(false);
            toast.success('Post shared with campus!');
            fetchFeed();
        } catch (error) {
            console.error('Post creation failed', error);
            toast.error('Failed to post.');
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <ErrorBoundary>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="The Nexus | Campus Hub" />

                <div className="flex h-full flex-1 flex-col gap-16 p-6 md:p-12 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950 scroll-smooth">

                    {/* Cinematic Global Command Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="relative bg-black rounded-[4rem] p-12 md:p-20 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden border border-white/5 max-w-7xl mx-auto w-full group"
                    >
                        {/* Abstract Background Engine */}
                        <div className="absolute inset-0 z-0">
                            <img
                                src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=2072"
                                className="w-full h-full object-cover opacity-20 group-hover:scale-110 transition-transform duration-[10s]"
                                alt="Nexus Core"
                            />
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-transparent to-purple-900/40" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                        </div>

                        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div className="space-y-8">
                                <div className="flex items-center gap-4">
                                    <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] backdrop-blur-xl animate-pulse">
                                        Nexus Core 2.0
                                    </Badge>
                                    <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-ping" />
                                </div>
                                <h1 className="text-5xl md:text-8xl font-black text-white mb-6 leading-[0.9] tracking-tighter italic uppercase">
                                    SYNCED & <br /> <span className="text-indigo-500">READY.</span>
                                </h1>
                                <p className="text-xl text-gray-400 mb-10 leading-relaxed font-medium max-w-lg italic">
                                    Welcome back, {user?.name.split(' ')[0]}. Your neural feed has been updated with 12 priority signals from the ecosystem.
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    <Button size="lg" className="rounded-2xl px-10 h-16 bg-white text-black hover:bg-indigo-500 hover:text-white transition-all duration-500 font-black text-xs uppercase tracking-widest shadow-2xl">
                                        <Command className="mr-3 h-5 w-5" /> Execute Match
                                    </Button>
                                    <Button size="lg" variant="ghost" className="rounded-2xl px-10 h-16 border border-white/10 text-white font-black text-xs uppercase tracking-widest hover:bg-white/5 backdrop-blur-xl">
                                        <Bell className="mr-3 h-5 w-5 text-indigo-400" /> Notifications
                                    </Button>
                                </div>
                            </div>

                            <div className="hidden lg:grid grid-cols-2 gap-8 relative">
                                <motion.div
                                    whileHover={{ y: -10 }}
                                    className="bg-white/5 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group/card"
                                >
                                    <div className="absolute -right-4 -bottom-4 opacity-10 group-hover/card:scale-125 transition-transform">
                                        <Trophy size={140} className="text-indigo-400" />
                                    </div>
                                    <Trophy size={32} className="text-indigo-400 mb-8" />
                                    <div className="text-6xl font-black text-white mb-2 italic tracking-tighter leading-none">{localUser?.xp || 0}</div>
                                    <div className="text-[10px] font-black text-indigo-300/60 uppercase tracking-[0.3em]">Reputation XP</div>
                                </motion.div>
                                <motion.div
                                    whileHover={{ y: -10 }}
                                    className="bg-white/5 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/10 shadow-2xl relative lg:mt-16 overflow-hidden group/card"
                                >
                                    <div className="absolute -right-4 -bottom-4 opacity-10 group-hover/card:scale-125 transition-transform">
                                        <Star size={140} className="text-purple-400" />
                                    </div>
                                    <Star size={32} className="text-purple-400 mb-8" />
                                    <div className="text-6xl font-black text-white mb-2 italic tracking-tighter leading-none">#14</div>
                                    <div className="text-[10px] font-black text-purple-300/60 uppercase tracking-[0.3em]">Node Rank</div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stories Hub */}
                    <div className="w-full max-w-4xl mx-auto">
                        <StoryBar token={token || ''} />
                    </div>

                    {/* Main Ecosystem Grid */}
                    <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

                        {/* Social Nexus Column */}
                        <div className="lg:col-span-8 space-y-12">

                            {/* Broadcast Entry Point */}
                            <motion.div
                                whileHover={{ scale: 1.01 }}
                                className="bg-white dark:bg-gray-900 rounded-[3.5rem] p-4 shadow-premium border border-gray-100 dark:border-gray-800 relative group overflow-hidden"
                            >
                                <div className="absolute -right-10 -bottom-10 p-4 opacity-5 pointer-events-none group-hover:scale-125 transition-transform duration-[2s]">
                                    <Megaphone size={300} className="text-indigo-800 rotate-12" />
                                </div>
                                <div className="flex items-center space-x-6 p-4 relative z-10 bg-gray-50 dark:bg-black/20 rounded-[3rem] border border-gray-100 dark:border-gray-800/50">
                                    <div className="relative group/avatar">
                                        <div className="h-16 w-16 rounded-[2rem] bg-black p-0.5 shadow-2xl transition-transform group-hover/avatar:rotate-12 cursor-pointer">
                                            <div className="h-full w-full bg-indigo-600 rounded-[1.8rem] flex items-center justify-center font-black text-2xl text-white italic">
                                                {user?.name?.[0].toUpperCase()}
                                            </div>
                                        </div>
                                    </div>
                                    <Dialog open={showPostModal} onOpenChange={setShowPostModal}>
                                        <DialogTrigger asChild>
                                            <button className="flex-1 text-left py-4 px-2 focus:outline-none transition-all">
                                                <p className="text-gray-400 font-bold text-xl italic tracking-tight">Broadcast a signal to the Nexus...</p>
                                            </button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[700px] rounded-[4rem] border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] p-0 overflow-hidden bg-white dark:bg-gray-950">
                                            <div className="bg-black p-10 text-white relative">
                                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 to-transparent" />
                                                <DialogHeader className="text-white relative z-10">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <ShieldCheck size={20} className="text-indigo-400" />
                                                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300/60">Secure Protocol</span>
                                                    </div>
                                                    <DialogTitle className="text-4xl font-black italic tracking-tighter uppercase">Broadcasting Signal</DialogTitle>
                                                </DialogHeader>
                                            </div>
                                            <form onSubmit={handleCreatePost} className="p-12 space-y-10">
                                                <Textarea
                                                    value={newPostContent}
                                                    onChange={(e) => setNewPostContent(e.target.value)}
                                                    placeholder="Synthesize your message..."
                                                    className="min-h-[250px] border-none focus-visible:ring-0 text-3xl font-black italic tracking-tighter resize-none p-0 placeholder:text-gray-200 dark:bg-transparent leading-none"
                                                    autoFocus
                                                />
                                                <div className="flex items-center justify-between pt-10 border-t border-gray-100 dark:border-gray-800">
                                                    <div className="flex gap-4">
                                                        <Button type="button" variant="ghost" className="h-14 w-14 rounded-2xl bg-gray-50 text-indigo-500 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                                                            <ImageIcon size={24} />
                                                        </Button>
                                                        <Button type="button" variant="ghost" className="h-14 w-14 rounded-2xl bg-gray-50 text-pink-500 hover:bg-pink-600 hover:text-white transition-all shadow-sm">
                                                            <Video size={24} />
                                                        </Button>
                                                    </div>
                                                    <Button type="submit" disabled={isPosting || !newPostContent.trim()} className="rounded-3xl px-16 h-16 bg-black text-white hover:bg-indigo-600 shadow-2xl font-black text-xs uppercase tracking-[0.3em] transition-all">
                                                        {isPosting ? <Loader2 className="animate-spin h-6 w-6" /> : 'Execute Hub'}
                                                    </Button>
                                                </div>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                    <div className="flex items-center gap-3 pr-4">
                                        <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 cursor-pointer hover:bg-indigo-600 hover:text-white transition-all">
                                            <ImageIcon size={20} />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Signal Feed */}
                            <div className="space-y-12">
                                {loadingPosts ? (
                                    <div className="space-y-12">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="h-96 bg-white dark:bg-gray-900 rounded-[4rem] animate-pulse shadow-premium" />
                                        ))}
                                    </div>
                                ) : posts.length === 0 ? (
                                    <div className="bg-white dark:bg-gray-900 rounded-[4rem] p-32 text-center shadow-premium border border-gray-100 dark:border-gray-800 border-dashed">
                                        <Activity size={80} className="text-gray-200 mx-auto mb-10 animate-pulse" />
                                        <h3 className="font-black text-gray-900 dark:text-white text-4xl mb-4 italic uppercase tracking-tighter leading-none">Static Detected</h3>
                                        <p className="text-gray-400 text-xl font-medium max-w-sm mx-auto mb-12">No active signals found in this cluster. Initiate a broadcast to start the chain.</p>
                                        <Button asChild className="rounded-3xl px-16 h-16 bg-black text-white font-black text-xs uppercase tracking-widest shadow-2xl" size="lg">
                                            <Link href="/clubs">Scan Guilds</Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-12 pb-32">
                                        {posts.map((post, idx) => (
                                            <motion.div
                                                key={post.id}
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.1, duration: 0.8 }}
                                            >
                                                <PostCard post={post} currentUserToken={token || ''} />
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Intelligence Column */}
                        <div className="lg:col-span-4 space-y-12 lg:sticky lg:top-12">

                            {/* Cluster Core Stats */}
                            <div className="grid grid-cols-1 gap-8">
                                <motion.div
                                    whileHover={{ x: 10 }}
                                    className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-premium border border-gray-50 dark:border-gray-800 relative overflow-hidden group/stat"
                                >
                                    <div className="absolute -right-6 -bottom-6 opacity-5 group-hover/stat:rotate-12 transition-transform duration-700">
                                        <FileText size={200} className="text-blue-600" />
                                    </div>
                                    <div className="flex items-center justify-between mb-10 relative z-10">
                                        <div className="h-16 w-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xl shadow-blue-100 group-hover/stat:scale-110 transition-transform">
                                            <FileText size={28} />
                                        </div>
                                        <Badge className="bg-blue-100 text-blue-600 font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full border-none">
                                            Academic Sync
                                        </Badge>
                                    </div>
                                    <div className="relative z-10">
                                        <div className="text-5xl font-black text-gray-900 dark:text-white mb-2 italic tracking-tighter leading-none">{stats.courses}</div>
                                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Active Courses Matrix</div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    whileHover={{ x: 10 }}
                                    className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-premium border border-gray-50 dark:border-gray-800 relative overflow-hidden group/stat"
                                >
                                    <div className="absolute -right-6 -bottom-6 opacity-5 group-hover/stat:rotate-12 transition-transform duration-700">
                                        <Megaphone size={200} className="text-orange-600" />
                                    </div>
                                    <div className="flex items-center justify-between mb-10 relative z-10">
                                        <div className="h-16 w-16 rounded-3xl bg-orange-50 text-orange-600 flex items-center justify-center shadow-xl shadow-orange-100 group-hover/stat:scale-110 transition-transform">
                                            <Megaphone size={28} />
                                        </div>
                                        <Badge className="bg-orange-100 text-orange-600 font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full border-none">
                                            Live Market
                                        </Badge>
                                    </div>
                                    <div className="relative z-10">
                                        <div className="text-5xl font-black text-gray-900 dark:text-white mb-2 italic tracking-tighter leading-none">{stats.offers}</div>
                                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Talent Requests</div>
                                    </div>
                                </motion.div>
                            </div>

                            {/* High-Authority Callout */}
                            <div className="bg-black rounded-[4rem] p-12 text-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                                <img
                                    src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070"
                                    className="absolute inset-0 w-full h-full object-cover opacity-20 transition-transform duration-[10s] group-hover:scale-110"
                                    alt="Cyber Matrix"
                                />
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 via-black to-transparent" />

                                <div className="relative z-10 space-y-8">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/20">
                                            <Zap size={24} className="text-indigo-400 fill-indigo-400" />
                                        </div>
                                        <span className="font-black text-[10px] uppercase tracking-[0.4em] text-indigo-300">Target Match Detected</span>
                                    </div>
                                    <h3 className="text-3xl font-black italic tracking-tighter leading-none uppercase">Axiom Recruitment Open.</h3>
                                    <p className="text-gray-400 font-medium text-lg leading-relaxed">
                                        We've mapped <span className="text-white font-bold italic underline decoration-indigo-500">5 elite opportunities</span> to your current skill index.
                                    </p>
                                    <Button asChild size="lg" className="w-full rounded-[2rem] bg-indigo-600 hover:bg-white hover:text-black text-white font-black h-16 border-none shadow-[0_20px_50px_-10px_rgba(79,70,229,0.5)] transition-all duration-500 uppercase text-xs tracking-widest">
                                        <Link href="/internships/match">Initialize Match <ArrowUpRight className="ml-3 h-5 w-5" /></Link>
                                    </Button>
                                </div>
                            </div>

                            {/* Neural Profile Booster */}
                            <div className="bg-white dark:bg-gray-900 rounded-[4rem] p-12 shadow-premium border border-gray-100 dark:border-gray-800">
                                <div className="flex items-center justify-between mb-12">
                                    <div className="space-y-1">
                                        <h3 className="font-black text-2xl text-gray-900 dark:text-white italic tracking-tighter uppercase leading-none">Profile Engine</h3>
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Efficiency Protocol</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 dark:bg-black p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800">
                                        <Activity size={24} className="text-indigo-600" />
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    <div className="p-10 rounded-[3rem] bg-gray-50 dark:bg-black/40 border border-gray-100 dark:border-gray-800 transition-all hover:border-indigo-500 group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 mb-2">Social Proof</p>
                                                <p className="text-xl font-black text-gray-900 dark:text-white italic tracking-tight">Video Identity Sync</p>
                                            </div>
                                            <div className="h-12 w-12 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm">
                                                <Video size={20} />
                                            </div>
                                        </div>
                                        <Dialog open={showVideoModal} onOpenChange={setShowVideoModal}>
                                            <DialogTrigger asChild>
                                                <Button size="sm" className="w-full rounded-2xl bg-black text-white hover:bg-indigo-600 font-black h-12 shadow-xl uppercase text-[10px] tracking-widest transition-all">
                                                    {localUser?.video_cv_path ? 'Recalibrate Signal' : 'Initiate Broadcast'}
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[500px] rounded-[4rem] p-12 bg-white dark:bg-gray-950">
                                                <DialogHeader>
                                                    <div className="h-20 w-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-6">
                                                        <Video size={40} className="text-indigo-600" />
                                                    </div>
                                                    <DialogTitle className="text-4xl font-black tracking-tighter italic uppercase">Video Identity</DialogTitle>
                                                    <DialogDescription className="font-medium text-gray-500 text-lg leading-relaxed">
                                                        Deploy a 30-second high-impact introduction for the recruiter matrix.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-8 py-8">
                                                    <div className="p-1 h-20 bg-gray-50 dark:bg-black rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 flex items-center justify-center">
                                                        <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="w-full h-full opacity-0 absolute cursor-pointer" />
                                                        <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{videoFile ? videoFile.name : 'Select Neural Data'}</p>
                                                    </div>
                                                    <Button onClick={handleVideoUpload} className="w-full rounded-[2rem] h-20 bg-indigo-600 hover:bg-black text-white font-black text-xl uppercase tracking-tighter shadow-2xl transition-all" disabled={!videoFile || isUpdatingProfile}>
                                                        {isUpdatingProfile ? <Loader2 className="animate-spin h-8 w-8" /> : 'Execute Deployment'}
                                                    </Button>
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    </div>

                                    <div className="p-10 rounded-[3rem] bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/40 relative overflow-hidden group">
                                        <div className="absolute -right-6 -top-6 opacity-[0.03] group-hover:scale-150 transition-all duration-[2s]">
                                            <Sparkles size={150} className="text-indigo-600" />
                                        </div>
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Skill Matrix</p>
                                                <p className="text-xl font-black text-indigo-900 dark:text-indigo-100 italic tracking-tight">Active Nodes</p>
                                            </div>
                                            <Dialog open={showSkillsModal} onOpenChange={setShowSkillsModal}>
                                                <DialogTrigger asChild>
                                                    <Button className="h-10 w-10 rounded-xl bg-white border border-indigo-100 text-indigo-600 p-0 hover:bg-indigo-600 hover:text-white shadow-sm transition-all"><Plus size={20} /></Button>
                                                </DialogTrigger>
                                                <DialogContent className="sm:max-w-[500px] rounded-[4rem] p-12 bg-white dark:bg-gray-950">
                                                    <DialogHeader>
                                                        <div className="h-20 w-20 bg-purple-50 rounded-3xl flex items-center justify-center mb-6">
                                                            <Sparkles size={40} className="text-purple-600" />
                                                        </div>
                                                        <DialogTitle className="text-4xl font-black tracking-tighter italic uppercase">Node Expansion</DialogTitle>
                                                        <DialogDescription className="font-medium text-gray-500 text-lg">Integrate new capabilities into your professional profile.</DialogDescription>
                                                    </DialogHeader>
                                                    <div className="flex items-center space-x-4 pt-10">
                                                        <Input placeholder="Search Nodes..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()} className="rounded-[1.5rem] h-16 border-gray-100 bg-gray-50 text-xl font-black italic tracking-tight px-8" />
                                                        <Button onClick={handleAddSkill} disabled={isUpdatingProfile} className="rounded-[1.5rem] h-16 w-16 p-0 bg-black text-white hover:bg-indigo-600 transition-all"><Plus size={32} /></Button>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                        <div className="flex flex-wrap gap-2.5">
                                            {(localUser?.skills as string[] || []).length === 0 && <p className="text-xs text-indigo-300 font-bold italic">No node connections detected.</p>}
                                            {(localUser?.skills as string[] || []).map(skill => (
                                                <Badge key={skill} className="px-5 py-2 bg-white dark:bg-gray-950 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all hover:border-indigo-500 relative group/skill">
                                                    {skill}
                                                    <button onClick={() => handleRemoveSkill(skill)} className="absolute right-2 opacity-0 group-hover/skill:opacity-100 transition-opacity">
                                                        <X size={10} className="text-red-400" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Legacy Components */}
                            <MyBadges token={token || ''} />
                            <Leaderboard token={token || ''} />
                        </div>
                    </div>
                </div>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    .shadow-premium {
                        box-shadow: 0 40px 100px -20px rgba(0,0,0,0.03), 0 30px 60px -30px rgba(0,0,0,0.05);
                    }
                    .transition-hover {
                        transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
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
        </ErrorBoundary>
    );
}
