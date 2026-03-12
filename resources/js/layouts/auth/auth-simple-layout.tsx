import { Link, Head } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ShieldCheck, Sparkles } from 'lucide-react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="relative min-h-screen w-full flex overflow-hidden bg-black selection:bg-indigo-500/30">
            <Head title={title} />

            {/* Cinematic Background Engine */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <motion.img
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1.05, opacity: 0.4 }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover grayscale brightness-50"
                    alt="Campus Nexus Backdrop"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80" />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />

                {/* Kinetic Particle Overlay (Simplified) */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]" />
            </div>

            {/* Left Side: Branding & Kinetic Energy */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 p-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center gap-4"
                >
                    <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                        <Zap size={28} className="text-black fill-current" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black italic tracking-tighter uppercase text-white leading-none">Campus Nexus</h2>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mt-1">Personnel Operating System</p>
                    </div>
                </motion.div>

                <div className="space-y-12">
                    <motion.h1
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 1 }}
                        className="text-8xl font-black text-white italic leading-[0.85] tracking-tighter uppercase"
                    >
                        Access <br /> the <span className="text-indigo-500">Global</span> <br /> Hive.
                    </motion.h1>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2 }}
                        className="flex flex-col gap-6"
                    >
                        <div className="flex items-center gap-4 group cursor-default">
                            <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500">
                                <ShieldCheck size={20} />
                            </div>
                            <span className="text-sm font-black text-gray-400 uppercase tracking-widest group-hover:text-white transition-colors">Neural Encryption Verified</span>
                        </div>
                        <div className="flex items-center gap-4 group cursor-default">
                            <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500">
                                <Sparkles size={20} />
                            </div>
                            <span className="text-sm font-black text-gray-400 uppercase tracking-widest group-hover:text-white transition-colors">Elite Network Synchronization</span>
                        </div>
                    </motion.div>
                </div>

                <div className="flex items-center gap-4 text-gray-500 font-bold text-xs uppercase tracking-[0.3em]">
                    <div className="w-12 h-[1px] bg-gray-800" />
                    <span>Established 2026</span>
                </div>
            </div>

            {/* Right Side: Auth Core */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 lg:p-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full max-w-lg"
                >
                    <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-12 md:p-16 rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
                        <div className="lg:hidden mb-12 flex items-center gap-3">
                            <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center">
                                <Zap size={20} className="text-black fill-current" />
                            </div>
                            <span className="text-xl font-black italic uppercase tracking-tighter text-white">Nexus</span>
                        </div>

                        <div className="space-y-3 mb-12">
                            <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white">{title}</h2>
                            <p className="text-gray-400 font-medium text-lg leading-relaxed">{description}</p>
                        </div>

                        {children}
                    </div>

                    <div className="mt-12 flex justify-center gap-8 md:gap-12">
                        {['Protocol', 'Intelligence', 'Network'].map((tag) => (
                            <div key={tag} className="flex items-center gap-2">
                                <div className="h-1 w-1 rounded-full bg-indigo-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-gray-600">{tag}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                input {
                    background-color: transparent !important;
                    border: none !important;
                    border-bottom: 2px solid rgba(255,255,255,0.05) !important;
                    border-radius: 0 !important;
                    padding-left: 0 !important;
                    height: 60px !important;
                    font-size: 1.25rem !important;
                    font-weight: 800 !important;
                    font-style: italic !important;
                    color: white !important;
                    transition: all 0.4s ease !important;
                }
                input:focus {
                    border-bottom-color: #6366f1 !important;
                    outline: none !important;
                    box-shadow: none !important;
                    padding-left: 12px !important;
                }
                label {
                    color: #4b5563 !important;
                    font-weight: 900 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.2em !important;
                    font-size: 10px !important;
                    margin-bottom: -4px !important;
                }
                button[type="submit"] {
                    background-color: white !important;
                    color: black !important;
                    height: 70px !important;
                    border-radius: 20px !important;
                    font-weight: 900 !important;
                    font-size: 14px !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.3em !important;
                    margin-top: 2rem !important;
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1) !important;
                }
                button[type="submit"]:hover {
                    background-color: #6366f1 !important;
                    color: white !important;
                    transform: translateY(-4px) scale(1.02);
                    box-shadow: 0 20px 40px -10px rgba(99, 102, 241, 0.4) !important;
                }
            `}} />
        </div>
    );
}
