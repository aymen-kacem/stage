import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../contexts/FriendsContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, UserPlus, Check, Clock, ShieldCheck, Zap, Sparkles, Filter, Users as UsersIcon, Loader2, ArrowRight } from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string | null;
    bio?: string | null;
    created_at: string;
    has_pending_request: boolean;
    has_received_request: boolean;
    user_type?: string;
}

const breadcrumbs = [{ title: 'Ecosystem Navigator', href: '/users' }];

export default function Users() {
    const { user: currentUser, token } = useAuth();
    const { friends, sendFriendRequest } = useFriends();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sendingRequests, setSendingRequests] = useState<Set<number>>(new Set());

    useEffect(() => {
        fetchUsers();
    }, [token]);

    const fetchUsers = async () => {
        if (!token) return;

        try {
            const response = await fetch('/api/users?type=student', {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendRequest = async (userId: number) => {
        setSendingRequests(prev => new Set(prev).add(userId));
        try {
            await sendFriendRequest(userId);
            setUsers(prevUsers =>
                prevUsers.map(u =>
                    u.id === userId ? { ...u, has_pending_request: true } : u
                )
            );
        } catch (error) {
            console.error('Failed to send friend request:', error);
        } finally {
            setSendingRequests(prev => {
                const newSet = new Set(prev);
                newSet.delete(userId);
                return newSet;
            });
        }
    };

    const isFriend = (userId: number) => friends.some(friend => friend.id === userId);
    const isCurrentUser = (userId: number) => currentUser?.id === userId;
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase())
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
            <Head title="Peer Network | Discover" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 pb-12 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-indigo-600 rounded-[1.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none animate-pulse">
                                    <UsersIcon size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">PEER.NETWORK</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">Connect with fellow students. Browse verified academic identities and initiate peer-to-peer relationships.</p>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                            <div className="relative group flex-1 md:w-[320px]">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600 transition-colors" size={20} />
                                <Input
                                    placeholder="Scan biological name..."
                                    className="h-16 pl-14 rounded-2xl border-none bg-white shadow-premium text-lg font-bold placeholder:text-gray-200"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Button variant="outline" className="h-16 px-8 rounded-2xl border-gray-100 bg-white font-black text-gray-600 flex items-center justify-center gap-2 hover:bg-gray-50">
                                <Filter size={18} /> Global Filter
                            </Button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-600 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Filtering Signal Intersections</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                        >
                            {filteredUsers.map((user) => {
                                const is_friend = isFriend(user.id);
                                const is_self = isCurrentUser(user.id);
                                const is_sending = sendingRequests.has(user.id);

                                return (
                                    <motion.div key={user.id} variants={itemVariants} className={is_self ? 'hidden' : ''}>
                                        <div className="group overflow-hidden border-none shadow-premium rounded-[3rem] bg-white hover:scale-[1.02] transition-all duration-500 flex flex-col h-full relative p-8 items-center text-center">
                                            {/* Hover Glow */}
                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                                            <div className="relative mb-6">
                                                <Avatar className="h-24 w-24 border-[6px] border-white shadow-xl group-hover:rotate-6 transition-transform">
                                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} />
                                                    <AvatarFallback className="bg-indigo-50 text-indigo-600 font-black text-2xl">{user.name[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-green-500 border-4 border-white rounded-full flex items-center justify-center animate-pulse">
                                                    <Zap size={12} className="text-white" />
                                                </div>
                                            </div>

                                            <div className="space-y-1 mb-6 flex-grow ">
                                                <Link href={`/profile/${user.id}`} className="block">
                                                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors tracking-tighter italic">
                                                        {user.name}
                                                    </h3>
                                                </Link>
                                                <div className="flex items-center justify-center gap-2">
                                                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-gray-100 text-gray-400">
                                                        Student ID: {user.id.toString().padStart(4, '0')}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <div className="w-full space-y-4">
                                                <div className="grid grid-cols-2 gap-3 mb-4">
                                                    <div className="p-3 bg-gray-50 rounded-2xl">
                                                        <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mb-1">Reputation</p>
                                                        <p className="text-xs font-black text-gray-900 italic">Level 04</p>
                                                    </div>
                                                    <div className="p-3 bg-gray-50 rounded-2xl">
                                                        <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mb-1">Status</p>
                                                        <p className="text-xs font-black text-gray-900 italic">Active</p>
                                                    </div>
                                                </div>

                                                <Button
                                                    onClick={() => !is_friend && !user.has_pending_request && !user.has_received_request && handleSendRequest(user.id)}
                                                    disabled={is_friend || is_sending || user.has_pending_request || user.has_received_request}
                                                    className={`w-full h-14 rounded-2xl font-black text-xs uppercase tracking-widest transition-all gap-2 shadow-xl ${is_friend
                                                        ? 'bg-green-50 text-green-600 hover:bg-green-50 shadow-none'
                                                        : user.has_pending_request
                                                            ? 'bg-amber-50 text-amber-600 hover:bg-amber-50 shadow-none'
                                                            : user.has_received_request
                                                                ? 'bg-blue-50 text-blue-600 hover:bg-blue-50 shadow-none'
                                                                : 'bg-black hover:bg-indigo-600 text-white'
                                                        }`}
                                                >
                                                    {is_sending ? <Loader2 size={16} className="animate-spin" /> : (
                                                        <>
                                                            {is_friend ? (
                                                                <><Check size={16} /> Connection Synchronized</>
                                                            ) : user.has_pending_request ? (
                                                                <><Clock size={16} /> Signal Pending</>
                                                            ) : user.has_received_request ? (
                                                                <><Sparkles size={16} /> Signal Received</>
                                                            ) : (
                                                                <><Plus size={16} /> Initiate Connection</>
                                                            )}
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}

                    {filteredUsers.length === 0 && !loading && (
                        <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium border-none">
                            <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Search size={48} className="text-gray-200" />
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">Signal Frequency: Zero</h3>
                            <p className="text-gray-400 font-medium text-lg max-w-md mx-auto">The ecosystem navigator could not locate any students matching your criteria.</p>
                        </div>
                    )}

                    <div className="pt-12 border-t border-gray-100 flex justify-center">
                        <Link href="/friends">
                            <Button variant="ghost" className="h-16 px-10 rounded-2xl font-black text-gray-900 text-lg gap-4 group">
                                Back to Social Fabric <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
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
