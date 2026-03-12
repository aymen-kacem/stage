import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Pencil, Globe, ShieldCheck, Zap, Sparkles, Award, Star, Calendar } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface ProfileCardProps {
    user: {
        id: number;
        name: string;
        email: string;
        bio?: string | null;
        created_at: string;
        user_type?: 'student' | 'club' | 'company' | 'sponsor' | 'publisher';
        student_level?: string;
        company_name?: string;
        company_description?: string;
        website?: string;
        xp?: number;
    };
    isCurrentUser: boolean;
    onEdit?: () => void;
}

export default function ProfileCard({ user, isCurrentUser, onEdit }: ProfileCardProps) {
    const roleConfig = {
        student: { label: user.student_level || 'Elite Student', icon: <Star size={14} />, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
        club: { label: 'Guild Hub', icon: <ShieldCheck size={14} />, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
        company: { label: 'Global Recruiter', icon: <Zap size={14} />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
        sponsor: { label: 'Official Sponsor', icon: <Award size={14} />, color: 'bg-pink-50 text-pink-600 border-pink-100' },
        publisher: { label: 'Knowledge Curator', icon: <Globe size={14} />, color: 'bg-purple-50 text-purple-600 border-purple-100' },
    };

    const currentRole = roleConfig[user.user_type || 'student'];
    const isProfessional = ['sponsor', 'company'].includes(user.user_type || '');
    const displayName = user.company_name || user.name;
    const initials = displayName[0].toUpperCase();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as any }}
        >
            <Card className="w-full border-none shadow-premium rounded-[3.5rem] overflow-hidden bg-white dark:bg-gray-900 group">
                {/* Cinematic Banner */}
                <div className="h-44 relative overflow-hidden bg-gray-950">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-purple-900 opacity-60" />
                    <img
                        src={`https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=2064`}
                        className="w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-1000"
                        alt="Banner"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
                </div>

                <div className="px-10 pb-10">
                    <div className="relative -mt-16 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
                        {/* Identity Plate */}
                        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left w-full md:w-auto">
                            <div className="relative group/avatar">
                                <Avatar className="h-32 w-32 border-[8px] border-white dark:border-gray-900 shadow-2xl rounded-[2.5rem] bg-indigo-50 overflow-hidden">
                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} />
                                    <AvatarFallback className="text-4xl font-black text-indigo-600 italic">{initials}</AvatarFallback>
                                </Avatar>
                                {user.xp && user.xp > 500 && (
                                    <div className="absolute -bottom-2 -right-2 p-2 bg-amber-400 rounded-2xl border-4 border-white dark:border-gray-900 shadow-xl animate-bounce">
                                        <Zap size={16} className="text-white fill-current" />
                                    </div>
                                )}
                            </div>

                            <div className="pb-2 space-y-2">
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">
                                        {displayName}
                                    </h2>
                                    <Badge className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm flex items-center gap-2 ${currentRole.color}`}>
                                        {currentRole.icon} {currentRole.label}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                    <p className="text-gray-400 font-bold text-lg tracking-tight">{user.email}</p>
                                    {user.website && (
                                        <>
                                            <span className="text-gray-200 hidden md:block">•</span>
                                            <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-700 font-black italic flex items-center gap-1.5 text-lg truncate group/link">
                                                <Globe size={18} className="group-hover/link:rotate-12 transition-transform" />
                                                <span className="tracking-tighter uppercase">{user.website.replace(/^https?:\/\//, '')}</span>
                                            </a>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        {isCurrentUser && onEdit && (
                            <Button
                                onClick={onEdit}
                                className="h-14 px-8 rounded-2xl bg-black hover:bg-indigo-600 text-white font-black uppercase text-xs tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                            >
                                <Pencil size={18} /> Update Plate
                            </Button>
                        )}
                    </div>

                    {/* Bio & XP Board */}
                    <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-indigo-100 text-indigo-400">
                                        Executive Summary
                                    </Badge>
                                </div>
                                <p className="text-xl leading-relaxed text-gray-500 font-medium italic">
                                    {user.bio || user.company_description || `This ${isProfessional ? 'elite organization' : 'high-authority identity'} is currently finalizing its behavioral indexing. Expect a legacy soon.`}
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-[2.5rem] p-8 flex flex-col justify-center space-y-6 shadow-inner relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.05]">
                                <Sparkles size={80} className="text-indigo-600" />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">XP Reputation</p>
                                    <p className="text-3xl font-black text-indigo-600 italic leading-none">{user.xp || 0} Points</p>
                                </div>
                                <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm">
                                    <Award size={24} className="text-indigo-600" />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs font-black text-gray-400 uppercase tracking-tighter">Level Progression</span>
                                    <span className="text-xs font-black text-indigo-400 italic">Level {Math.floor((user.xp || 0) / 100) + 1}</span>
                                </div>
                                <div className="h-4 w-full bg-white dark:bg-gray-900 rounded-full p-1 overflow-hidden shadow-inner">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(user.xp || 0) % 100}%` }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full relative"
                                    >
                                        <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-[length:20px_20px] animate-[shimmer_2s_linear_infinite]" />
                                    </motion.div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 pt-10 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-8">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                                <Calendar size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Synchronization Date</p>
                                <p className="text-sm font-black text-gray-600 italic tracking-tight">{new Date(user.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Security Status</p>
                                <p className="text-sm font-black text-gray-600 italic tracking-tight uppercase">Verified Identity</p>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes shimmer {
                    from { background-position: 0 0; }
                    to { background-position: 40px 0; }
                }
            `}} />
        </motion.div>
    );
}
