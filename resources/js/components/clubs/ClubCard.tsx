import React from 'react';
import { Link } from '@inertiajs/react';
import { MapPin, Users, Calendar, Star, ChevronRight, Zap, Target, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { motion } from 'framer-motion';

interface ClubCardProps {
    club: any;
}

const ClubCard: React.FC<ClubCardProps> = ({ club }) => {
    const isElite = (club.members_count || 0) > 100 || (club.xp || 0) > 500;

    return (
        <Link href={`/clubs/${club.id}`} className="block group">
            <Card className="overflow-hidden border-none shadow-premium rounded-[3rem] bg-white dark:bg-gray-900 transition-all duration-500 group-hover:shadow-[0_50px_100px_-20px_rgba(99,102,241,0.15)] group-hover:-translate-y-4 h-full flex flex-col relative">
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                <div className="h-56 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gray-950">
                        <img
                            src={club.banner_image || `https://images.unsplash.com/photo-1523240693567-510e807b9a21?auto=format&fit=crop&q=80&w=2069`}
                            alt={club.name}
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-60"
                        />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent" />

                    <div className="absolute top-6 left-6 flex flex-col gap-2">
                        <Badge className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/20 text-[8px] px-4 py-1.5 rounded-full uppercase tracking-[0.2em] font-black">
                            {club.category || 'General'}
                        </Badge>
                        {isElite && (
                            <div className="flex items-center gap-2 bg-amber-400 text-black px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] shadow-xl animate-pulse">
                                <Zap size={10} className="fill-black" /> ELITE GUILD
                            </div>
                        )}
                    </div>

                    <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                        <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-white/50">
                            <ShieldCheck size={20} className="text-indigo-600" />
                        </div>
                    </div>
                </div>

                <CardContent className="flex-1 p-8 flex flex-col relative z-10">
                    <div className="flex-1 mb-8 space-y-3">
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors tracking-tighter italic uppercase leading-none">
                            {club.name}
                        </h3>
                        <p className="text-gray-400 font-medium text-sm line-clamp-2 leading-relaxed">
                            {club.description || "Synthesizing excellence through collective intelligence and peer-to-peer synchronization."}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100/50">
                            <div className="flex items-center gap-2 mb-1">
                                <Users size={14} className="text-indigo-400" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-gray-300">Cohort</span>
                            </div>
                            <p className="text-sm font-black text-gray-900 dark:text-white tracking-tight italic">{(club.members_count || 0) + 24} Operatives</p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100/50">
                            <div className="flex items-center gap-2 mb-1">
                                <Sparkles size={14} className="text-purple-400" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-gray-300">Activity</span>
                            </div>
                            <p className="text-sm font-black text-gray-900 dark:text-white tracking-tight italic">{club.events_count || 3} Live Cycles</p>
                        </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Signal: Active</span>
                        </div>
                        <div className="flex items-center gap-2 text-indigo-600 group/link">
                            <span className="text-xs font-black uppercase tracking-[0.2em]">Enter Hub</span>
                            <ArrowRight size={16} className="group-hover/link:translate-x-2 transition-transform" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
};

export default ClubCard;
