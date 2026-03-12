import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage, Head } from '@inertiajs/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Users, Briefcase, GraduationCap, ArrowRight, ShieldCheck, Zap, Globe, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;
    const { scrollY } = useScroll();
    const navBg = useTransform(scrollY, [0, 50], ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.8)']);
    const navBorder = useTransform(scrollY, [0, 50], ['rgba(255, 255, 255, 0)', 'rgba(0, 0, 0, 0.05)']);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2, delayChildren: 0.3 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.23, 1, 0.32, 1] as any } }
    };

    const features = [
        {
            icon: <Users className="text-secondary-500" size={32} />,
            title: "Elite Social Network",
            description: "Connect with students who match your ambition. Share your journey in a verified, high-trust ecosystem.",
            image: "/images/hero.png"
        },
        {
            icon: <Zap className="text-amber-500" size={32} />,
            title: "Club Command Center",
            description: "Manage, join, and grow campus organizations with professional-grade tools for events and recruitment.",
            image: "/images/clubs.png"
        },
        {
            icon: <Briefcase className="text-indigo-500" size={32} />,
            title: "Career Trajectory",
            description: "Swipe-match with elite recruiters, sponsors, and companies. From internship to first-day-on-the-job.",
            image: "/images/career.png"
        }
    ];

    return (
        <div className="bg-[#FCFCFC] dark:bg-gray-950 min-h-screen selection:bg-indigo-100 overflow-x-hidden">
            <Head title="Connect. Excel. Thrive." />

            {/* Header / Nav */}
            <motion.header
                style={{ backgroundColor: navBg, borderBottom: `1px solid ${navBorder}`, backdropFilter: 'blur(12px)' }}
                className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 h-24 transition-all"
            >
                <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 h-10 w-10 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                        <Sparkles size={20} className="text-white fill-current" />
                    </div>
                    <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter italic">CAMPUS.PRIME</span>
                </div>

                <nav className="hidden md:flex items-center space-x-12">
                    <Link href="#" className="text-sm font-black text-gray-500 hover:text-indigo-600 uppercase tracking-widest">Ecosystem</Link>
                    <Link href="#" className="text-sm font-black text-gray-500 hover:text-indigo-600 uppercase tracking-widest">Growth</Link>
                    <Link href="#" className="text-sm font-black text-gray-500 hover:text-indigo-600 uppercase tracking-widest">Pricing</Link>
                </nav>

                <div className="flex items-center space-x-6">
                    {auth.user ? (
                        <Link href={dashboard()}>
                            <Button className="rounded-2xl h-12 px-8 bg-indigo-600 hover:bg-indigo-700 font-bold shadow-xl shadow-indigo-100">
                                Enter Dashboard <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </Link>
                    ) : (
                        <>
                            <Link href={login()} className="text-sm font-black text-gray-500 hover:text-indigo-600 uppercase tracking-widest">Log In</Link>
                            {canRegister && (
                                <Link href={register()}>
                                    <Button className="rounded-2xl h-12 px-8 bg-black text-white hover:bg-gray-900 font-bold shadow-2xl">
                                        Join the Elite <Users size={16} className="ml-2" />
                                    </Button>
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </motion.header>

            {/* Hero Section */}
            <section className="relative pt-48 pb-32 px-10 flex flex-col items-center text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
                    className="max-w-5xl"
                >
                    <Badge className="mb-10 bg-indigo-50 text-indigo-700 border-none px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.3em] animate-pulse">
                        The Multi-Actor Campus SaaS
                    </Badge>
                    <h1 className="text-7xl md:text-[10rem] font-black text-gray-900 dark:text-white leading-[0.85] tracking-tight mb-12">
                        STUDENTS COME FOR <br />
                        <span className="bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-500 bg-clip-text text-transparent italic">COMMUNITY</span>, <br />
                        STAY FOR CAREER.
                    </h1>
                    <p className="text-xl md:text-2xl font-medium text-gray-400 max-w-2xl mx-auto mb-16 leading-relaxed">
                        The world's first student super-app connecting your social life, academic excellence, and professional trajectory in one unified, elite ecosystem.
                    </p>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-24">
                        <Link href={register()}>
                            <Button size="lg" className="h-20 px-12 rounded-[2rem] bg-indigo-600 hover:bg-indigo-700 font-black text-xl shadow-[0_20px_40px_rgba(79,70,229,0.3)] transition-transform hover:scale-105 active:scale-95">
                                Start Your Journey
                            </Button>
                        </Link>
                        <Button variant="ghost" size="lg" className="h-20 px-12 rounded-[2rem] font-black text-xl text-gray-500 hover:bg-gray-50">
                            Watch Showcase <Zap size={20} className="ml-3 text-amber-500" />
                        </Button>
                    </div>

                    <div className="relative w-full max-w-6xl mx-auto rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] border-8 border-white dark:border-gray-800">
                        <motion.img
                            initial={{ scale: 1.1, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 2 }}
                            src="/images/hero.png"
                            alt="Campus Ecosystem"
                            className="w-full object-cover aspect-video"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                    </div>
                </motion.div>

                {/* Aesthetic Background Orbs */}
                <div className="absolute top-1/4 -left-20 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-1/4 -right-20 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
            </section>

            {/* Features / Mission */}
            <section className="py-32 px-10 bg-white dark:bg-gray-900 relative">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-end justify-between mb-24 gap-10">
                        <div className="max-w-2xl">
                            <h2 className="text-5xl md:text-7xl font-black text-gray-900 dark:text-white tracking-tighter mb-8 italic">THE THREE PILLARS.</h2>
                            <p className="text-xl font-medium text-gray-400">We decoupled the student experience and rebuilt it for the modern era. High-speed networking, verified clubs, and algorithmic career matching.</p>
                        </div>
                        <div className="bg-indigo-50 p-6 rounded-[2rem] flex items-center space-x-6 border border-indigo-100 shadow-inner">
                            <ShieldCheck size={48} className="text-indigo-600" />
                            <div>
                                <p className="text-lg font-black text-gray-900">VERIFIED NETWORK</p>
                                <p className="text-xs font-bold text-gray-400">EDU-ONLY AUTHENTICATION</p>
                            </div>
                        </div>
                    </div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-10"
                    >
                        {features.map((feature, idx) => (
                            <motion.div key={idx} variants={itemVariants}>
                                <Card className="h-full border-none shadow-premium rounded-[3rem] overflow-hidden group hover:bg-gray-50 transition-colors duration-500">
                                    <div className="h-64 overflow-hidden relative">
                                        <img src={feature.image} alt={feature.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                                        <div className="absolute top-8 left-8 bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl">
                                            {feature.icon}
                                        </div>
                                    </div>
                                    <CardContent className="p-10">
                                        <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-6 tracking-tight">{feature.title}</h3>
                                        <p className="text-lg font-medium text-gray-500 leading-relaxed mb-8">{feature.description}</p>
                                        <Button variant="ghost" className="p-0 font-black text-indigo-600 hover:bg-transparent uppercase tracking-widest text-xs flex items-center group/btn">
                                            Learn More <ArrowRight size={14} className="ml-2 group-hover/btn:translate-x-2 transition-transform" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Stats / Showcase */}
            <section className="py-32 px-10 bg-indigo-600 text-white overflow-hidden relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
                        <div className="flex flex-col">
                            <span className="text-6xl md:text-8xl font-black leading-none mb-4 italic tracking-tighter">50K+</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Elite Students</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-6xl md:text-8xl font-black leading-none mb-4 italic tracking-tighter">4.2k</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Verified Clubs</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-6xl md:text-8xl font-black leading-none mb-4 italic tracking-tighter">1.5k</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Hiring Partners</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-6xl md:text-8xl font-black leading-none mb-4 italic tracking-tighter">$2M</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Student Stipends</span>
                        </div>
                    </div>

                    <div className="mt-40 text-center max-w-4xl mx-auto">
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-12">REVOLUTIONIZING THE WAY<br />COLLEGE WORKS.</h2>
                        <Link href={register()}>
                            <Button size="lg" className="h-20 px-16 rounded-[2rem] bg-white text-indigo-600 hover:bg-indigo-50 font-black text-xl shadow-2xl transition-transform hover:scale-105">
                                Get Prime Access Now
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Floating Aesthetics */}
                <motion.div
                    animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-[-100px] left-[-100px] opacity-10"
                >
                    <Globe size={400} />
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="py-20 px-10 border-t border-gray-100 dark:border-gray-800 flex flex-col items-center gap-12">
                <div className="flex items-center space-x-3 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
                    <div className="bg-black h-8 w-8 rounded-xl flex items-center justify-center">
                        <Sparkles size={16} className="text-white fill-current" />
                    </div>
                    <span className="text-xl font-black text-gray-900 dark:text-white tracking-tighter italic">CAMPUS.PRIME</span>
                </div>

                <div className="flex flex-col md:flex-row gap-12 text-center md:text-left">
                    <div className="flex flex-col space-y-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Platforms</p>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Student Portal</Link>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Club Console</Link>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Company Desk</Link>
                    </div>
                    <div className="flex flex-col space-y-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Support</p>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Foundation</Link>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Ethics</Link>
                        <Link href="#" className="text-sm font-bold text-gray-600 hover:text-indigo-600">Security</Link>
                    </div>
                </div>

                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-12 flex items-center gap-2">
                    Handcrafted with <Heart size={10} className="fill-red-400 text-red-400" /> for the Elite Student.
                </p>
            </footer>
        </div>
    );
}
