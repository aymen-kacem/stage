import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Briefcase, MessageSquare, CheckCircle2, XCircle, Clock, ExternalLink } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

export default function StudentApplications() {
    const { token } = useAuth();
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const breadcrumbs = [
        { title: 'The Nexus', href: '/dashboard' },
        { title: 'My Career Pathway', href: '/my-applications' }
    ];

    useEffect(() => {
        if (token) fetchMyApplications();
    }, [token]);

    const fetchMyApplications = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/applications/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplications(res.data);
        } catch (error) {
            console.error('Failed to fetch my applications', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'accepted': return <CheckCircle2 className="text-green-500" />;
            case 'rejected': return <XCircle className="text-red-500" />;
            case 'reviewed': return <Clock className="text-blue-500" />;
            default: return <Clock className="text-amber-500" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'accepted': return 'bg-green-50 text-green-700 border-green-200';
            case 'rejected': return 'bg-red-50 text-red-700 border-red-200';
            case 'reviewed': return 'bg-blue-50 text-blue-700 border-blue-200';
            default: return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Applications - Campus Ecosystem" />

            <div className="flex h-full flex-col gap-12 p-6 md:p-12 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-5xl mx-auto w-full space-y-12">

                    {/* Futuristic Header */}
                    <div className="relative p-12 bg-black rounded-[4rem] overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 opacity-20">
                            <img
                                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2070"
                                className="w-full h-full object-cover"
                                alt="Background"
                            />
                        </div>
                        <div className="relative z-10">
                            <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 mb-4 px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">Career Sync Protocol</Badge>
                            <h1 className="text-5xl md:text-7xl font-black text-white italic tracking-tighter uppercase leading-none">
                                Application <br /> <span className="text-indigo-500">Telemetry.</span>
                            </h1>
                            <p className="text-gray-400 mt-6 text-xl font-medium max-w-lg italic">
                                Real-time tracking of your professional engagements across the campus matrix.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-24">
                            <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
                        </div>
                    ) : (
                        <div className="grid gap-8">
                            {applications.map((app, idx) => (
                                <motion.div
                                    key={app.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Card className="rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-900 group overflow-hidden">
                                        <CardContent className="p-10">
                                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-8">
                                                <div className="flex items-center gap-6">
                                                    <div className="h-20 w-20 rounded-3xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100 dark:border-indigo-800">
                                                        <Briefcase size={36} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-3xl font-black italic tracking-tight text-gray-900 dark:text-white uppercase leading-none mb-2">
                                                            {app.offer?.title || app.role_opening?.title}
                                                        </h3>
                                                        <div className="flex items-center gap-3">
                                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest italic">
                                                                with {app.offer?.user?.company_name || app.role_opening?.club?.name}
                                                            </p>
                                                            <Badge className={`${getStatusColor(app.status)} rounded-full px-4 border shadow-sm uppercase text-[9px] font-black tracking-widest`}>
                                                                {app.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-right">
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Status Code</p>
                                                        <div className="flex items-center gap-2 justify-end">
                                                            {getStatusIcon(app.status)}
                                                            <span className="font-bold text-gray-900 dark:text-white italic">{app.status.toUpperCase()}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Recruiter Message / Feedback */}
                                            <div className={`p-8 rounded-[2rem] transition-all border ${app.feedback_message ? 'bg-indigo-50/50 border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-800' : 'bg-gray-50/50 border-gray-100 dark:bg-gray-800/40 dark:border-gray-700'}`}>
                                                <div className="flex items-start gap-4">
                                                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${app.feedback_message ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-100' : 'bg-gray-200 text-gray-400'}`}>
                                                        <MessageSquare size={18} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Internal Feedback Signal</p>
                                                        {app.feedback_message ? (
                                                            <p className="text-lg font-bold text-gray-800 dark:text-gray-200 italic leading-snug">
                                                                "{app.feedback_message}"
                                                            </p>
                                                        ) : (
                                                            <p className="text-sm font-medium text-gray-400 italic">
                                                                Waiting for organizational response...
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                                                <div className="flex gap-10">
                                                    <div>
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Transmission Date</p>
                                                        <p className="text-xs font-bold text-gray-500">{new Date(app.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Reference ID</p>
                                                        <p className="text-xs font-bold text-gray-500 tracking-tighter">APP-SYNC-{app.id.toString().padStart(4, '0')}</p>
                                                    </div>
                                                </div>
                                                <a href={app.cv_path} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-widest hover:underline">
                                                    Transmission Data <ExternalLink size={14} />
                                                </a>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}

                            {applications.length === 0 && (
                                <div className="text-center py-32 bg-white dark:bg-gray-900 rounded-[4rem] shadow-sm border border-dashed border-gray-200">
                                    <Clock size={80} className="text-gray-100 mx-auto mb-8" />
                                    <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-4">No Engagements Found</h3>
                                    <p className="text-gray-400 max-w-sm mx-auto font-medium text-lg italic mb-10">
                                        Your career telemetry is currently silent. Synchronize with some opportunities in the Nexus.
                                    </p>
                                    <a href="/offers">
                                        <Badge className="px-8 py-4 bg-black text-white rounded-2xl hover:bg-indigo-600 transition-all font-black text-xs uppercase tracking-widest cursor-pointer shadow-xl">Scan Market</Badge>
                                    </a>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
