import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, Offer } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, X, Check, Briefcase, MapPin, DollarSign, Star, Zap, Sparkles, Trophy, ArrowUpRight, Flame } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

export default function InternshipMatch() {
    const [matches, setMatches] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isMatchFound, setIsMatchFound] = useState(false);
    const { token, user, initializing } = useAuth();

    // Swipe Physics
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const overlayOpacity = useTransform(x, [-100, 0, 100], [1, 0, 1]);
    const overlayColor = useTransform(x, [-100, 0, 100], ['#ef4444', 'transparent', '#22c55e']);

    const controls = useAnimation();

    useEffect(() => {
        if (!initializing && user && user.user_type !== 'student') {
            window.location.href = user.user_type === 'company' ? '/company/dashboard' : '/sponsor/dashboard';
        }
    }, [user, initializing]);

    useEffect(() => {
        if (token) fetchMatches();
    }, [token]);

    const fetchMatches = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/professional/matches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMatches(res.data);
        } catch (error) {
            console.error('Failed to fetch matches', error);
            toast.error('Failed to sync with career network.');
        } finally {
            setLoading(false);
        }
    };

    const handleSwipe = async (direction: 'left' | 'right') => {
        const currentOffer = matches[currentIndex];
        if (!currentOffer) return;

        // Animate out
        await controls.start({ x: direction === 'right' ? 500 : -500, opacity: 0 });

        // Logical update
        if (direction === 'right') {
            // 30% chance of an instant match for demo/vibe
            if (Math.random() > 0.7) {
                setIsMatchFound(true);
                toast.success('It\'s a Match!', { icon: <Flame className="text-orange-500" /> });
            } else {
                toast.success('Interest sent to recruiter!');
            }
        }

        setCurrentIndex(prev => prev + 1);
        x.set(0);
        await controls.start({ x: 0, opacity: 1, scale: 0.9 });
        await controls.start({ scale: 1, transition: { type: 'spring', stiffness: 300, damping: 20 } });

        try {
            await axios.post('/api/professional/swipe', {
                offer_id: currentOffer.id,
                direction: direction
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Swipe recorded offline.');
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Campus Dashboard', href: '/dashboard' },
        { title: 'Talent Discovery', href: '/internships/match' },
    ];

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex flex-col justify-center items-center h-full bg-[#FAFAFA] dark:bg-gray-950">
                    <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mb-4" />
                    <p className="text-gray-400 font-black uppercase tracking-widest text-xs">Syncing Opportunity Feed</p>
                </div>
            </AppLayout>
        );
    }

    const currentOffer = matches[currentIndex];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Discovery Swiper" />

            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] p-6 md:p-12 overflow-hidden bg-[#F8FAFC] dark:bg-gray-950 relative">

                {/* Background Aesthetics */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[-100px] right-[-100px] w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

                <div className="text-center mb-12 relative z-10">
                    <Badge className="mb-4 bg-indigo-50 text-indigo-600 border-indigo-100 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                        Professional Hub
                    </Badge>
                    <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-4 leading-tight tracking-tight">
                        Discover Your <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Trajectory.</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg font-medium max-w-sm mx-auto">
                        Swipe right to express interest, left to explore other avenues.
                    </p>
                </div>

                <div className="relative w-full max-w-lg aspect-[3.5/5] flex items-center justify-center z-20">
                    <AnimatePresence mode="popLayout">
                        {currentOffer ? (
                            <motion.div
                                key={currentOffer.id}
                                style={{ x, rotate, opacity }}
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                onDragEnd={(e, info) => {
                                    if (info.offset.x > 150) handleSwipe('right');
                                    else if (info.offset.x < -150) handleSwipe('left');
                                }}
                                animate={controls}
                                whileDrag={{ scale: 1.05, cursor: 'grabbing' }}
                                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                className="absolute w-full h-full"
                            >
                                <Card className="w-full h-full shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] rounded-[3.5rem] overflow-hidden border-none flex flex-col bg-white dark:bg-gray-900 relative group selection:bg-none">

                                    {/* Swipe Feedback Overlay */}
                                    <motion.div
                                        style={{ opacity: overlayOpacity, backgroundColor: overlayColor }}
                                        className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center opacity-0 transition-opacity duration-200"
                                    >
                                        <div className="border-8 border-white rounded-[2rem] p-10 rotate-[-12deg] flex items-center justify-center">
                                            <span className="text-white text-7xl font-black uppercase tracking-widest opacity-80 select-none">
                                                {x.get() > 0 ? 'INTEREST' : 'SKIP'}
                                            </span>
                                        </div>
                                    </motion.div>

                                    <div className="h-[45%] bg-indigo-600 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />

                                        {/* Mock visual pattern or company brand color */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-10 scale-125 rotate-12">
                                            <Trophy size={400} className="text-white" />
                                        </div>

                                        <div className="absolute bottom-8 left-8 z-20 text-white right-8">
                                            <h2 className="text-3xl font-black mb-2 leading-tight group-hover:tracking-tight transition-all">{currentOffer.title}</h2>
                                            <p className="text-indigo-200 flex items-center font-bold text-sm">
                                                <MapPin size={16} className="mr-2" /> Campus Remote Cluster
                                            </p>
                                        </div>

                                        <div className="absolute top-8 left-8 z-20">
                                            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl">
                                                <Briefcase size={20} className="text-white" />
                                            </div>
                                        </div>

                                        {currentOffer.match_score > 0 && (
                                            <div className="absolute top-8 right-8 z-20 bg-white text-indigo-950 px-4 py-2 rounded-2xl text-xs font-black flex items-center shadow-xl border border-indigo-100">
                                                <Sparkles size={14} className="mr-2 text-indigo-500 animate-pulse" />
                                                {Math.round(currentOffer.match_score * 20)}% AFFINITY
                                            </div>
                                        )}
                                    </div>

                                    <CardContent className="flex-1 p-10 overflow-y-auto">
                                        <div className="space-y-8">
                                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
                                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Context & Mission</h3>
                                                <p className="text-gray-700 dark:text-gray-300 text-md font-medium leading-relaxed">
                                                    {currentOffer.description}
                                                </p>
                                            </div>

                                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
                                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Required Assets</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {(currentOffer.requirements || ['System Architecture', 'Critical Thinking', 'Leadership']).map((req: string) => (
                                                        <Badge key={req} variant="secondary" className="px-4 py-1.5 bg-indigo-50 text-indigo-700 border-none rounded-xl text-[10px] font-black uppercase tracking-tight">
                                                            {req}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-300">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black text-gray-400 uppercase">Valuation</span>
                                                    <div className="flex items-center text-gray-900 dark:text-white mt-1">
                                                        <DollarSign size={18} className="text-green-500 mr-1" />
                                                        <span className="text-xl font-black tracking-tighter">{currentOffer.price_salary || 'Elite Package'}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[9px] font-black text-gray-400 uppercase">Expiry</span>
                                                    <p className="text-xs font-bold mt-1 text-gray-600">{new Date(currentOffer.valid_until).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>

                                    <CardFooter className="p-10 pb-12 flex justify-center gap-8 bg-gray-50/50 dark:bg-gray-800/20">
                                        <Button
                                            onClick={() => handleSwipe('left')}
                                            size="icon"
                                            className="h-16 w-16 rounded-[1.8rem] bg-white dark:bg-gray-800 shadow-xl shadow-gray-200 dark:shadow-none hover:bg-red-50 hover:text-red-500 transition-all group scale-100 active:scale-90 border-none group/btn-skip"
                                        >
                                            <X size={32} className="text-gray-400 group-hover/btn-skip:text-red-500 group-hover/btn-skip:rotate-90 transition-transform duration-300" />
                                        </Button>
                                        <Button
                                            onClick={() => handleSwipe('right')}
                                            size="icon"
                                            className="h-20 w-20 rounded-[2.2rem] bg-indigo-600 text-white border-none shadow-2xl shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all scale-100 active:scale-90 group/btn-match"
                                        >
                                            <Flame size={36} className="text-white group-hover/btn-match:scale-125 transition-transform" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            className="h-16 w-16 rounded-[1.8rem] bg-white dark:bg-gray-800 shadow-xl shadow-gray-200 dark:shadow-none hover:bg-amber-50 hover:text-amber-500 transition-all scale-100 active:scale-90 border-none group/btn-star"
                                        >
                                            <Star size={32} className="text-gray-400 group-hover/btn-star:text-amber-500 group-hover/btn-star:fill-current group-hover/btn-star:scale-110 transition-all" />
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="w-full h-full flex flex-col items-center justify-center p-16 text-center border-dashed border-4 border-gray-100 dark:border-gray-800 rounded-[3.5rem] bg-white/50 backdrop-blur-sm"
                            >
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-10 rounded-[3rem] mb-10 shadow-inner">
                                    <Trophy size={80} className="text-indigo-400 animate-bounce" />
                                </div>
                                <h3 className="text-3xl font-black mb-4 text-gray-900 dark:text-white">Discovery Complete.</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-12 max-w-xs mx-auto">
                                    You've explored the entire current talent landscape. Your preferences are being analyzed for the next wave.
                                </p>
                                <Button onClick={fetchMatches} size="lg" className="rounded-full px-12 h-16 bg-indigo-600 hover:bg-indigo-700 font-black text-lg shadow-xl shadow-indigo-100">
                                    Refresh Ecosystem
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Statistics / Quick Links */}
                <div className="mt-16 flex gap-10 opacity-30 group hover:opacity-100 transition-opacity">
                    <div className="flex flex-col items-center">
                        <span className="text-3xl font-black text-gray-900 dark:text-white">1.2k</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase">Live Offers</span>
                    </div>
                    <div className="flex flex-col items-center border-x border-gray-200 px-10">
                        <span className="text-3xl font-black text-gray-900 dark:text-white">45</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase">Matches Today</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-3xl font-black text-gray-900 dark:text-white">98%</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase">Success Rate</span>
                    </div>
                </div>

                {/* Match Modal Overlay (Celebration) */}
                <AnimatePresence>
                    {isMatchFound && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] flex items-center justify-center bg-indigo-600/95 backdrop-blur-2xl p-6"
                            onClick={() => setIsMatchFound(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                exit={{ scale: 0.5, opacity: 0 }}
                                className="text-center text-white max-w-lg"
                            >
                                <div className="relative mb-10">
                                    <Sparkles size={120} className="mx-auto text-amber-400 animate-pulse" />
                                    <Flame size={60} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white" />
                                </div>
                                <h2 className="text-6xl font-black mb-6 tracking-tighter italic">BOOM! MATCHED.</h2>
                                <p className="text-xl text-indigo-100 font-medium mb-12">
                                    Your profile resonated with the recruiter. A connection channel is being initialized.
                                </p>
                                <Button size="lg" className="w-full h-16 rounded-full bg-white text-indigo-600 hover:bg-indigo-50 font-black text-xl shadow-2xl">
                                    Send First Signal <ArrowUpRight className="ml-2" />
                                </Button>
                                <button className="mt-8 text-indigo-200 font-bold hover:text-white transition-colors">Continue Discovery</button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </AppLayout>
    );
}
