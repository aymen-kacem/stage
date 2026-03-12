import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import ProfileCard from '../components/ProfileCard';
import EditBioModal from '../components/EditBioModal';
import AppLayout from '@/layouts/app-layout';
import { LogOut, Settings, Users, Handshake, LayoutGrid, Award, Briefcase, FileText, Megaphone, ShieldAlert, Cpu, Fingerprint, Activity, ArrowRight, Layers } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

const breadcrumbs = [{ title: 'Legacy Control Center', href: '/profile' }];

export default function Profile() {
    const { user, token, updateUser, logout } = useAuth();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleUpdateProfile = async (data: any) => {
        if (!token || !user) return;
        try {
            const response = await axios.put('/api/profile/me', data, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.status === 200) {
                updateUser(response.data);
            }
        } catch (error: any) {
            console.error('Update profile error:', error);
            throw error;
        }
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    if (!user) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-600"></div>
                </div>
            </AppLayout>
        );
    }

    const quickActions = {
        student: [
            { title: 'Social Fabric', href: '/dashboard', icon: LayoutGrid, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Ecosystem Scan', href: '/users', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
            { title: 'Neural Links', href: '/friends', icon: Handshake, color: 'text-purple-600', bg: 'bg-purple-50' },
            { title: 'Award Gallery', href: '/profile', icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
        ],
        club: [
            { title: 'Guild Matrix', href: '/clubs/dashboard', icon: LayoutGrid, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { title: 'Sponsor Radar', href: '/offers', icon: Briefcase, color: 'text-orange-600', bg: 'bg-orange-50' },
        ],
        company: [
            { title: 'Recruiter Suite', href: '/company/dashboard', icon: LayoutGrid, color: 'text-cyan-600', bg: 'bg-cyan-50' },
            { title: 'Talent Index', href: '/company/talent-pool', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Opening Board', href: '/company/job-postings', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
            { title: 'Guild Funding', href: '/company/sponsorships', icon: Megaphone, color: 'text-purple-600', bg: 'bg-purple-50' },
        ],
        sponsor: [
            { title: 'Brand Matrix', href: '/sponsor/dashboard', icon: LayoutGrid, color: 'text-pink-600', bg: 'bg-pink-50' },
            { title: 'Active Deals', href: '/company/job-postings', icon: Megaphone, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Partner Guilds', href: '/company/sponsorships', icon: Handshake, color: 'text-blue-600', bg: 'bg-blue-50' },
        ],
        publisher: [
            { title: 'Admin Index', href: '/dashboard', icon: LayoutGrid, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { title: 'Entity Search', href: '/users', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
        ]
    };

    const currentActions = quickActions[user.user_type || 'student'] || quickActions.student;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Legacy Control Center | Campus Identity" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 py-12 px-6 md:px-12 lg:px-24">
                <div className="max-w-4xl mx-auto space-y-16">

                    {/* Glassmorphism Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-10 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-black rounded-[1.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none">
                                    <Cpu size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase leading-none">LEGACY.CTRL</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-lg leading-relaxed">Configure your digital identity, monitor reputation metrics, and manage neural access parameters.</p>
                        </div>
                        <Link href="/settings">
                            <Button variant="outline" className="h-16 w-16 rounded-2xl border-gray-100 bg-white shadow-premium flex items-center justify-center hover:bg-gray-50 transition-all">
                                <Settings size={24} className="text-gray-400" />
                            </Button>
                        </Link>
                    </div>

                    {/* Identity Plate */}
                    <ProfileCard
                        user={user}
                        isCurrentUser={true}
                        onEdit={() => setIsEditModalOpen(true)}
                    />

                    <EditBioModal
                        isOpen={isEditModalOpen}
                        onClose={() => setIsEditModalOpen(false)}
                        currentUser={user}
                        onUpdate={handleUpdateProfile}
                    />

                    {/* Neural Navigation */}
                    <div className="space-y-8">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Neural Navigation Grid</h3>
                            <Activity size={16} className="text-indigo-400 animate-pulse" />
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {currentActions.map((action, idx) => (
                                <motion.div
                                    key={action.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                                >
                                    <Link href={action.href}>
                                        <Card className="hover:scale-[1.05] transition-all cursor-pointer border-none shadow-premium rounded-[2.5rem] bg-white dark:bg-gray-900 p-8 flex flex-col items-center justify-center gap-4 group h-full">
                                            <div className={`h-16 w-16 rounded-[1.5rem] ${action.bg} flex items-center justify-center ${action.color} group-hover:bg-black group-hover:text-white transition-colors duration-500`}>
                                                <action.icon size={28} />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-widest text-gray-500 group-hover:text-black transition-colors text-center">{action.title}</span>
                                        </Card>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Security Protocol Board */}
                    <Card className="border-none shadow-premium bg-white dark:bg-gray-900 rounded-[3.5rem] overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
                            <ShieldAlert size={200} className="text-indigo-600" />
                        </div>

                        <CardHeader className="p-10 pb-6">
                            <div className="flex items-center gap-3 mb-4">
                                <Fingerprint size={24} className="text-indigo-600" />
                                <CardTitle className="text-2xl font-black uppercase tracking-tight italic">Security Protocol</CardTitle>
                            </div>
                            <CardDescription className="text-lg font-medium text-gray-400">Manage sensitive authentication datasets and session life-cycles.</CardDescription>
                        </CardHeader>

                        <CardContent className="p-10 pt-0 space-y-8">
                            <div className="flex flex-col md:flex-row items-center justify-between p-8 rounded-[2.5rem] bg-gray-50 dark:bg-gray-800/50 gap-6 border border-gray-100/50">
                                <div className="space-y-1 text-center md:text-left">
                                    <p className="text-[10px] font-black uppercase text-gray-300 tracking-[0.2em] mb-2">Authenticated Biological Email</p>
                                    <p className="text-xl font-black text-gray-900 dark:text-white italic">{user.email}</p>
                                </div>
                                <div className="flex items-center gap-2 px-6 py-2 bg-white dark:bg-gray-900 text-green-500 text-[10px] font-black rounded-full border border-green-100 uppercase tracking-widest shadow-sm">
                                    <Activity size={12} className="animate-pulse" /> Identity Verified
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Button
                                    variant="outline"
                                    className="h-16 rounded-2xl border-gray-100 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 hover:bg-gray-50 bg-white"
                                >
                                    <Layers size={18} /> Manage Permissions
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={handleLogout}
                                    className="h-16 rounded-2xl bg-black hover:bg-red-600 text-white font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 shadow-2xl transition-all"
                                >
                                    <LogOut size={18} /> Terminate Session
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <footer className="text-center py-12 space-y-4">
                        <div className="flex items-center justify-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-100" />
                        </div>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">
                            Campus Ecosystem v2.0 • Build your legacy
                        </p>
                    </footer>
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
