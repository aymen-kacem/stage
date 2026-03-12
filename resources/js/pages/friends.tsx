import { Head, Link } from '@inertiajs/react';
import { useFriends } from '../contexts/FriendsContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import FriendRequestCard from '../components/FriendRequestCard';
import AppLayout from '@/layouts/app-layout';
import StoryBar from '@/components/feed/StoryBar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, MessageCircle, ExternalLink, Loader2, Users, Radio, Sparkles, Zap, Heart, Search, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

const breadcrumbs = [{ title: 'Social Fabric', href: '/friends' }];

export default function Friends() {
    const { token } = useAuth();
    const {
        friendRequests,
        friends,
        loading,
        acceptFriendRequest,
        rejectFriendRequest
    } = useFriends();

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
            <Head title="Social Fabric | Connections" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 pb-12 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-indigo-600 rounded-[1.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none animate-pulse">
                                    <Users size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">SOCIAL.FABRIC</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">Your high-fidelity neural network. Manage your campus circle, review pending signals, and synchronize with peers.</p>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                            <Link href="/users" className="flex-grow md:flex-none">
                                <Button className="h-16 w-full md:px-10 rounded-2xl bg-black hover:bg-gray-900 font-black text-white shadow-2xl flex items-center justify-center gap-3">
                                    Expand Circle <Plus size={20} />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

                        {/* Main Feed / Global Circle */}
                        <div className="lg:col-span-8 space-y-12">

                            {/* Premium Story Area */}
                            <div className="bg-white rounded-[3.5rem] p-10 shadow-premium border-none relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-700">
                                    <Radio size={120} className="text-indigo-600" />
                                </div>
                                <div className="flex items-center gap-3 mb-8 relative z-10">
                                    <Badge className="bg-indigo-50 text-indigo-600 border-none px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">
                                        Live Stories
                                    </Badge>
                                    <h3 className="text-xl font-black text-gray-900 italic">ACTIVE.TRANSMISSIONS</h3>
                                </div>
                                {token && <StoryBar token={token} />}
                            </div>

                            <div className="space-y-8">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-3xl font-black text-gray-900 italic tracking-tighter">THE.CIRCLE <span className="text-indigo-600 opacity-30">[{friends.length}]</span></h2>
                                    <div className="flex bg-gray-100 p-1 rounded-xl">
                                        <Button variant="ghost" size="sm" className="rounded-lg h-8 bg-white shadow-sm font-black text-[10px] uppercase tracking-widest">Active</Button>
                                        <Button variant="ghost" size="sm" className="rounded-lg h-8 font-black text-[10px] uppercase tracking-widest text-gray-400">Archived</Button>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-indigo-500 h-12 w-12" /></div>
                                ) : friends.length === 0 ? (
                                    <div className="bg-white rounded-[4rem] p-24 text-center shadow-premium border-2 border-dashed border-gray-100">
                                        <div className="h-24 w-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mx-auto mb-8">
                                            <Zap size={48} />
                                        </div>
                                        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter italic mb-4">Neural Void</h3>
                                        <p className="text-gray-400 font-medium mb-10 max-w-sm mx-auto">Your circle is waiting for its first spark. High-authority students are ready to connect.</p>
                                        <Button asChild className="rounded-full px-12 h-14 bg-indigo-600 font-black">
                                            <Link href="/users">Scan Ecosystem</Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <motion.div
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="visible"
                                        className="grid gap-6 sm:grid-cols-2"
                                    >
                                        {friends.map(friend => (
                                            <motion.div key={friend.id} variants={itemVariants}>
                                                <Card className="rounded-[3rem] border-none shadow-premium bg-white group hover:scale-[1.02] transition-all duration-500 overflow-hidden relative">
                                                    <div className="h-24 bg-gradient-to-r from-indigo-600 to-purple-600 relative overflow-hidden">
                                                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                                                    </div>
                                                    <CardContent className="-mt-12 p-10 relative z-10">
                                                        <div className="flex flex-col items-center text-center">
                                                            <Avatar className="h-24 w-24 border-[6px] border-white shadow-2xl mb-6 group-hover:rotate-3 transition-transform">
                                                                <AvatarImage src={friend.profile_photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.name}`} />
                                                                <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black text-2xl">{friend.name[0]}</AvatarFallback>
                                                            </Avatar>

                                                            <div className="space-y-1 mb-6">
                                                                <Link href={`/profile/${friend.id}`} className="hover:text-indigo-600 transition-colors block">
                                                                    <h4 className="text-2xl font-black text-gray-900 tracking-tight italic">{friend.name}</h4>
                                                                </Link>
                                                                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-indigo-100 text-indigo-400">
                                                                    {friend.user_type === 'student' ? 'Cluster Index: Verified' : 'Campus Partner'}
                                                                </Badge>
                                                            </div>

                                                            {friend.bio && (
                                                                <p className="text-md text-gray-500 font-medium line-clamp-2 h-12 italic leading-relaxed mb-8">
                                                                    "{friend.bio}"
                                                                </p>
                                                            )}

                                                            <div className="grid grid-cols-2 gap-4 w-full">
                                                                <Button variant="outline" asChild className="rounded-2xl h-12 font-black text-[10px] uppercase border-gray-100 hover:bg-gray-50">
                                                                    <Link href={`/profile/${friend.id}`}>
                                                                        <ExternalLink size={14} className="mr-2" /> Detail
                                                                    </Link>
                                                                </Button>
                                                                <Button className="rounded-2xl h-12 font-black text-[10px] uppercase bg-black hover:bg-gray-900 text-white shadow-xl">
                                                                    <MessageCircle size={14} className="mr-2" /> Signal
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar - Requests & Signals */}
                        <div className="lg:col-span-4 space-y-10 sticky top-10">
                            <Card className="rounded-[3rem] border-none shadow-premium bg-white overflow-hidden">
                                <div className="bg-indigo-600 p-8 text-white relative">
                                    <div className="relative z-10 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-2xl font-black italic">SIGNALS</h3>
                                            <div className="h-8 w-8 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center font-black text-xs">
                                                {friendRequests.length}
                                            </div>
                                        </div>
                                        <p className="text-indigo-100 font-bold text-xs uppercase tracking-widest opacity-80">Pending Connections</p>
                                    </div>
                                    <div className="absolute -right-6 -bottom-6 opacity-10">
                                        <Users size={120} />
                                    </div>
                                </div>
                                <CardContent className="p-8">
                                    {loading ? (
                                        <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
                                    ) : friendRequests.length === 0 ? (
                                        <div className="text-center py-10">
                                            <Heart className="mx-auto text-gray-100 mb-4" size={40} />
                                            <p className="text-xs font-black text-gray-300 uppercase tracking-widest italic">No pending signals</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {friendRequests.map(request => (
                                                <FriendRequestCard
                                                    key={request.id}
                                                    request={request}
                                                    onAccept={acceptFriendRequest}
                                                    onReject={rejectFriendRequest}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Social Stats Callout */}
                            <div className="bg-gradient-to-br from-indigo-900 to-black rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                                <div className="relative z-10 space-y-6">
                                    <div className="bg-white/10 h-12 w-12 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
                                        <Sparkles className="text-indigo-400" />
                                    </div>
                                    <h3 className="text-2xl font-black italic">REPUTATION.MATRIX</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-end border-b border-white/10 pb-2">
                                            <span className="text-[10px] font-black uppercase text-indigo-300">Social Authority</span>
                                            <span className="text-xl font-black">Level 12</span>
                                        </div>
                                        <div className="flex justify-between items-end border-b border-white/10 pb-2">
                                            <span className="text-[10px] font-black uppercase text-indigo-300">Daily Sparks</span>
                                            <span className="text-xl font-black">+42</span>
                                        </div>
                                    </div>
                                    <Button className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Synthesize Profile</Button>
                                </div>
                            </div>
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
