import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Megaphone, Calendar, Tag, Briefcase, Sparkles, Building2, ArrowUpRight, Zap, Gift, Globe, Filter, Plus, Flame, X, Check, MapPin, DollarSign, Trophy, Users } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '../contexts/AuthContext';
import ApplyModal from '@/components/ApplyModal';
import { motion, AnimatePresence, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

interface Offer {
    id: number;
    title: string;
    description: string;
    type: 'discount' | 'service' | 'internship' | 'job' | 'club_role';
    is_club_opening?: boolean;
    price_salary: string | null;
    valid_until: string | null;
    user: {
        id: number;
        name: string;
        company_name: string;
        company_logo: string;
        user_type: string;
    };
    created_at: string;
}

export default function Offers() {
    const { token, user } = useAuth();
    const userType = user?.user_type || 'student';
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'discover'>('list');

    const breadcrumbs = [
        { 
            title: ['university', 'publisher'].includes(userType) ? 'Institutional Suite' : (userType === 'student' ? 'Career Hub' : 'Partner Portal'), 
            href: ['university', 'publisher'].includes(userType) ? '/university/dashboard' : (userType === 'student' ? '/dashboard' : (userType === 'sponsor' ? '/sponsor/dashboard' : '/company/dashboard')) 
        },
        { title: 'Offers Matrix', href: '/offers' }
    ];

    // Discovery States
    const [matches, setMatches] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isMatchFound, setIsMatchFound] = useState(false);

    // Swipe Physics
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const overlayOpacity = useTransform(x, [-100, 0, 100], [1, 0, 1]);
    const overlayColor = useTransform(x, [-100, 0, 100], ['#ef4444', 'transparent', '#22c55e']);
    const controls = useAnimation();

    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState<{ id: number, title: string } | null>(null);

    useEffect(() => {
        if (!token) return;
        fetchOffers();
        fetchMatches();
    }, [token]);

    const fetchOffers = () => {
        setLoading(true);
        axios.get('/api/offers', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setOffers(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const fetchMatches = async () => {
        try {
            const res = await axios.get('/api/professional/matches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMatches(res.data);
        } catch (error) {
            console.error('Discovery fetch failed', error);
        }
    };

    const handleSwipe = async (direction: 'left' | 'right') => {
        const currentOffer = matches[currentIndex];
        if (!currentOffer) return;

        await controls.start({ x: direction === 'right' ? 500 : -450, opacity: 0 });

        if (direction === 'right') {
            if (Math.random() > 0.8) {
                setIsMatchFound(true);
            }
        }

        setCurrentIndex(prev => prev + 1);
        x.set(0);
        await controls.start({ x: 0, opacity: 1, scale: 0.9, transition: { duration: 0 } });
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

    const getTypeConfig = (type: string) => {
        switch (type) {
            case 'discount': return { icon: <Gift size={16} />, color: 'bg-green-50 text-green-600 border-green-100', label: 'Exclusive Deal' };
            case 'internship': return { icon: <Briefcase size={16} />, color: 'bg-indigo-50 text-indigo-600 border-indigo-100', label: 'Internship' };
            case 'job': return { icon: <Zap size={16} />, color: 'bg-amber-50 text-amber-600 border-amber-100', label: 'Full-time' };
            case 'club_role': return { icon: <Users size={16} />, color: 'bg-purple-50 text-purple-600 border-purple-100', label: 'Club Recruitment' };
            default: return { icon: <Sparkles size={16} />, color: 'bg-purple-50 text-purple-600 border-purple-100', label: 'Premium Offer' };
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as any } }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Career Hub | Opportunities" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12 overflow-x-hidden">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 pb-12 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-amber-500 rounded-[1.5rem] shadow-2xl shadow-amber-100 dark:shadow-none">
                                    <Briefcase size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">
                                    {userType === 'student' ? 'CAREER.NEXUS' : (['university', 'publisher'].includes(userType) ? 'ACADEMY.NEXUS' : 'SPONSOR.MATRIX')}
                                </h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">
                                {userType === 'student'
                                    ? 'Personalized career feed. Toggle between your followed companies and global discovery.'
                                    : (userType === 'university' ? 'Institutional Career Hub. Manage official opportunities and track academic recruitment.' : 'Exclusive access to global opportunities. Access corporate discounts, high-fidelity internships, and professional career paths.')}
                            </p>
                        </div>
                        <div className="flex flex-col gap-6 w-full md:w-auto">
                            {userType === 'student' && (
                                <div className="flex bg-white dark:bg-gray-900 p-2 rounded-3xl shadow-premium border border-gray-50 self-end">
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'list' ? 'bg-black text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Your Hub
                                    </button>
                                    <button
                                        onClick={() => setViewMode('discover')}
                                        className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'discover' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Discovery
                                    </button>
                                </div>
                            )}
                            <div className="flex gap-4 justify-end">
                                {userType === 'student' && viewMode === 'list' && (
                                    <Link href="/companies">
                                        <Button className="h-16 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black text-white shadow-2xl flex items-center gap-3">
                                            Explore Companies <Building2 size={20} />
                                        </Button>
                                    </Link>
                                )}
                                {['sponsor', 'company', 'university', 'publisher'].includes(userType) && (
                                    <Link href="/offers/create" className="flex-grow md:flex-none">
                                        <Button className="h-16 w-full md:px-10 rounded-2xl bg-black hover:bg-gray-900 font-black text-white shadow-2xl flex items-center justify-center gap-3">
                                            Deploy Opportunity <Plus size={20} />
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-500 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Your Career Path</p>
                        </div>
                    ) : viewMode === 'list' ? (
                        offers.length === 0 ? (
                            <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium border-none">
                                <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <Building2 size={48} className="text-gray-200" />
                                </div>
                                <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">Your Feed is Quiet</h3>
                                <p className="text-gray-400 font-medium text-lg max-w-md mx-auto mb-10">
                                    {userType === 'student'
                                        ? "Follow companies to synchronize their job and internship postings with your Career Nexus."
                                        : "Sponsor board is currently clearing previous signals. Check back soon for fresh opportunities."}
                                </p>
                                {userType === 'student' && (
                                    <Link href="/companies">
                                        <Button className="px-12 h-16 bg-black text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-600 transition-all">
                                            Browse Companies to Follow
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <motion.div
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                            >
                                {offers.map((offer) => {
                                    const config = getTypeConfig(offer.type);
                                    return (
                                        <motion.div key={offer.id} variants={itemVariants}>
                                            <Card className="group overflow-hidden border-none shadow-premium rounded-[3rem] bg-white hover:scale-[1.02] transition-all duration-500 flex flex-col h-full relative">
                                                <div className="absolute inset-0 bg-gradient-to-br from-amber-50/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                                                <CardHeader className="p-10 space-y-6 relative z-10">
                                                    <div className="flex justify-between items-center">
                                                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${config.color}`}>
                                                            {config.icon}
                                                            <span className="text-[10px] font-black uppercase tracking-widest">{config.label}</span>
                                                        </div>
                                                        {offer.price_salary && (
                                                            <div className="text-xl font-black text-gray-900 italic">
                                                                {offer.price_salary}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="space-y-4">
                                                        <h3 className="text-3xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors tracking-tight italic leading-tight">
                                                            {offer.title}
                                                        </h3>
                                                        <p className="text-lg text-gray-500 font-medium line-clamp-3 leading-relaxed">
                                                            {offer.description}
                                                        </p>
                                                    </div>
                                                </CardHeader>

                                                <CardContent className="mt-auto p-10 pt-0 relative z-10">
                                                    <div className="flex flex-col gap-8">
                                                        <div className="flex items-center gap-4 py-8 border-t border-gray-50">
                                                            <div className="h-14 w-14 rounded-2xl bg-gray-50 flex items-center justify-center overflow-hidden border border-gray-100 group-hover:scale-110 transition-transform">
                                                                {offer.user.company_logo ? (
                                                                    <img src={offer.user.company_logo} alt={offer.user.company_name} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <Building2 size={24} className="text-gray-300" />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <Link href={`/sponsor-profile?id=${offer.user.id}`} className="text-sm font-black text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-widest leading-none">
                                                                    {offer.user.company_name || offer.user.name}
                                                                </Link>
                                                                <div className="flex items-center gap-1.5 mt-1">
                                                                    <Globe size={10} className="text-gray-300" />
                                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                                                                        {['university', 'publisher'].includes(offer.user.user_type) ? 'Verified Academic Institution' : 'Verified Global Partner'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                            {offer.valid_until && (
                                                                <div className="flex items-center gap-2 text-red-500">
                                                                    <Calendar size={14} />
                                                                    <span className="text-[10px] font-black uppercase">Expires {new Date(offer.valid_until).toLocaleDateString()}</span>
                                                                </div>
                                                            )}

                                                            {(offer.type === 'internship' || offer.type === 'job' || offer.type === 'club_role') ? (
                                                                userType === 'student' ? (
                                                                    <Button
                                                                        onClick={() => {
                                                                            setSelectedOffer({ 
                                                                                id: offer.id, 
                                                                                title: offer.title,
                                                                                is_club_role: offer.type === 'club_role'
                                                                            } as any);
                                                                            setIsApplyModalOpen(true);
                                                                        }}
                                                                        className="h-14 px-8 rounded-2xl bg-black group-hover:bg-indigo-600 text-white font-black text-md transition-all flex items-center gap-2 shadow-xl group-hover:shadow-indigo-100"
                                                                    >
                                                                        Initiate Application <ArrowUpRight size={18} />
                                                                    </Button>
                                                                ) : (
                                                                    <div className="text-[10px] font-black uppercase text-gray-400 italic">Recruitment in Progress</div>
                                                                )
                                                            ) : (
                                                                <Button variant="outline" className="h-14 px-8 rounded-2xl border-gray-100 font-black text-gray-900 bg-white hover:bg-gray-50 flex items-center gap-2">
                                                                    Access Deal <Zap size={18} className="text-indigo-500" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    );
                                })}
                            </motion.div>
                        )
                    ) : (
                        /* Discovery Swiper Unified View */
                        <div className="flex flex-col items-center justify-center relative min-h-[600px]">
                            <div className="relative w-full max-w-lg aspect-[3.5/5] flex items-center justify-center z-20">
                                <AnimatePresence mode="popLayout">
                                    {matches[currentIndex] ? (
                                        <motion.div
                                            key={matches[currentIndex].id}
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
                                            <Card className="w-full h-full shadow-premium rounded-[3.5rem] overflow-hidden border-none flex flex-col bg-white dark:bg-gray-900 relative group selection:bg-none">
                                                <motion.div
                                                    style={{ opacity: overlayOpacity, backgroundColor: overlayColor }}
                                                    className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center opacity-0 transition-opacity duration-200"
                                                >
                                                    <span className="text-white text-7xl font-black uppercase tracking-widest opacity-80 select-none rotate-[-12deg]">
                                                        {x.get() > 0 ? 'INTEREST' : 'SKIP'}
                                                    </span>
                                                </motion.div>

                                                <div className="h-[40%] bg-indigo-600 relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                                                    <div className="absolute bottom-6 left-8 z-20 text-white">
                                                        <h2 className="text-2xl font-black mb-1">{matches[currentIndex].title}</h2>
                                                        <p className="text-indigo-200 flex items-center font-bold text-xs uppercase tracking-widest"><MapPin size={12} className="mr-1" /> Global Cluster</p>
                                                    </div>
                                                    <div className="absolute top-6 right-6 z-20 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
                                                        <span className="text-[9px] font-black text-white uppercase tracking-widest">Match Candidate</span>
                                                    </div>
                                                </div>

                                                <CardContent className="flex-1 p-10 overflow-y-auto">
                                                    <div className="space-y-6">
                                                        <p className="text-gray-600 font-medium text-sm leading-relaxed">{matches[currentIndex].description}</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {['System Architecture', 'Critical Thinking', 'Leadership'].map(tag => (
                                                                <Badge key={tag} className="bg-indigo-50 text-indigo-700 border-none rounded-lg text-[9px] font-black uppercase tracking-tight">{tag}</Badge>
                                                            ))}
                                                        </div>
                                                        <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                                                            <div className="flex flex-col">
                                                                <span className="text-[9px] font-black text-gray-300 uppercase">Valuation</span>
                                                                <span className="text-lg font-black text-gray-900 italic">{matches[currentIndex].price_salary || 'Competitive'}</span>
                                                            </div>
                                                            <Trophy size={24} className="text-amber-400 opacity-20" />
                                                        </div>
                                                    </div>
                                                </CardContent>

                                                <CardFooter className="p-8 pb-10 flex justify-center gap-6 bg-gray-50/30">
                                                    <Button onClick={() => handleSwipe('left')} size="icon" className="h-16 w-16 rounded-2xl bg-white shadow-xl hover:text-red-500 border-none group/skip">
                                                        <X size={32} className="text-gray-300 group-hover/skip:scale-110 transition-transform" />
                                                    </Button>
                                                    <Button onClick={() => handleSwipe('right')} size="icon" className="h-20 w-20 rounded-[2rem] bg-indigo-600 text-white shadow-2xl hover:bg-indigo-700 border-none group/match">
                                                        <Flame size={36} className="group-hover/match:scale-125 transition-transform" />
                                                    </Button>
                                                    <Button size="icon" className="h-16 w-16 rounded-2xl bg-white shadow-xl hover:text-amber-500 border-none group/star">
                                                        <Trophy size={24} className="text-gray-300 group-hover/star:text-amber-500 transition-all" />
                                                    </Button>
                                                </CardFooter>
                                            </Card>
                                        </motion.div>
                                    ) : (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center p-12 bg-white rounded-[3.5rem] shadow-premium">
                                            <Sparkles size={60} className="text-indigo-200 mx-auto mb-6" />
                                            <h3 className="text-2xl font-black mb-2 uppercase italic tracking-tighter">Horizon Explored.</h3>
                                            <p className="text-gray-400 text-sm font-medium mb-8">You've seen all current potential matches. Switch to Your Hub to see followed company postings.</p>
                                            <Button onClick={fetchMatches} variant="outline" className="rounded-2xl h-12 px-8 uppercase font-black text-[10px] tracking-widest">Refresh Feed</Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ApplyModal
                isOpen={isApplyModalOpen}
                onClose={() => setIsApplyModalOpen(false)}
                offerId={!(selectedOffer as any)?.is_club_role ? selectedOffer?.id : undefined}
                openingId={(selectedOffer as any)?.is_club_role ? selectedOffer?.id : undefined}
                title={selectedOffer?.title || ''}
                token={token}
            />

            {/* Match Celebration */}
            <AnimatePresence>
                {isMatchFound && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-indigo-600/95 backdrop-blur-2xl p-6 cursor-pointer"
                        onClick={() => setIsMatchFound(false)}
                    >
                        <div className="text-center text-white">
                            <Flame size={100} className="mx-auto mb-6 animate-pulse" />
                            <h2 className="text-6xl font-black mb-4 tracking-tighter italic uppercase">IT'S A MATCH.</h2>
                            <p className="text-xl text-indigo-100 font-medium mb-10">Companies you liked are being notified of your profile affinity.</p>
                            <Button className="h-16 w-full rounded-2xl bg-white text-indigo-600 font-black text-xl hover:bg-gray-50">Continue Swiping</Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style dangerouslySetInnerHTML={{
                __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.05), 0 30px 60px -30px rgba(0,0,0,0.1);
                }
            `}} />
        </AppLayout>
    );
}

