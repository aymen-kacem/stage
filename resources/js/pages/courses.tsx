import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Download, User, Share2, Sparkles, Database, Search, Filter, Plus, Clock, BookOpen } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface Course {
    id: number;
    title: string;
    description: string;
    subject: string;
    education_level: string;
    file_path: string;
    file_type: string;
    user: {
        id: number;
        name: string;
    };
    created_at: string;
}

const breadcrumbs = [{ title: 'Academic Depository', href: '/courses' }];

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const { token } = useAuth();

    useEffect(() => {
        if (!token) return;

        axios.get('/api/courses', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setCourses(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [token]);

    const handleDownload = async (courseId: number, title: string) => {
        if (!token) return;

        try {
            const response = await axios({
                url: `/api/courses/${courseId}/download`,
                method: 'GET',
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${title}.file`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Download failed:', error);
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

    const filteredCourses = courses.filter(c =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Core Depository | Academic" />

            <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 p-6 md:p-12">
                <div className="max-w-7xl mx-auto space-y-12">

                    {/* Elite Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 pb-12 border-b border-gray-100 dark:border-gray-800">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="p-4 bg-indigo-600 rounded-[1.5rem] shadow-2xl shadow-indigo-100 dark:shadow-none">
                                    <Database size={32} className="text-white" />
                                </div>
                                <h1 className="text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tighter italic uppercase">Core.Depository</h1>
                            </div>
                            <p className="text-gray-400 font-bold text-xl max-w-2xl leading-relaxed">Access the collective academic intelligence of the ecosystem. High-fidelity summaries, guides, and modules.</p>
                        </div>
                        <div className="flex flex-wrap gap-4">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                                <Input
                                    placeholder="Index search..."
                                    className="h-16 w-[300px] pl-12 rounded-2xl border-none bg-white shadow-premium text-lg font-bold"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Link href="/courses/upload">
                                <Button className="h-16 px-10 rounded-2xl bg-black hover:bg-gray-900 font-black text-white shadow-2xl flex items-center gap-3">
                                    Archive Knowledge <Plus size={20} />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-600 mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Synchronizing Archives</p>
                        </div>
                    ) : filteredCourses.length === 0 ? (
                        <div className="bg-white rounded-[4rem] p-32 text-center shadow-premium border-none">
                            <div className="bg-gray-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8">
                                <BookOpen size={48} className="text-gray-200" />
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 italic mb-4 uppercase tracking-tighter">Vault is Empty</h3>
                            <p className="text-gray-400 font-medium text-lg max-w-md mx-auto">Contributing to the depository increases your academic authority. Start the first archival process.</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                        >
                            {filteredCourses.map((course) => (
                                <motion.div key={course.id} variants={itemVariants}>
                                    <Card className="group overflow-hidden border-none shadow-premium rounded-[3rem] bg-white hover:scale-[1.02] transition-all duration-500 flex flex-col h-full relative">
                                        {/* Hover Gradient Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                                        <CardHeader className="p-10 space-y-6 relative z-10">
                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-2">
                                                    <Badge className="bg-indigo-50 text-indigo-600 border-none rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                                                        {course.subject}
                                                    </Badge>
                                                    <Badge className="bg-amber-50 text-amber-600 border-none rounded-lg px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                                                        {course.education_level.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-300 text-[10px] font-black">
                                                    <Clock size={12} />
                                                    {new Date(course.created_at).toLocaleDateString()}
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <h3 className="text-3xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors tracking-tight italic leading-tight">
                                                    {course.title}
                                                </h3>
                                                <p className="text-lg text-gray-500 font-medium line-clamp-2 leading-relaxed">
                                                    {course.description}
                                                </p>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="mt-auto p-10 pt-0 relative z-10">
                                            <div className="flex flex-col gap-6">
                                                <div className="flex items-center gap-4 py-6 border-t border-gray-50 flex-grow">
                                                    <div className="h-12 w-12 rounded-2xl bg-gray-50 flex items-center justify-center font-black text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                                                        {course.user.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-gray-300 uppercase tracking-widest leading-none mb-1">Archived By</p>
                                                        <p className="text-sm font-black text-gray-900 group-hover:text-indigo-600 transition-colors italic">{course.user.name}</p>
                                                    </div>
                                                </div>

                                                <Button
                                                    onClick={() => handleDownload(course.id, course.title)}
                                                    className="h-16 w-full rounded-2xl bg-gray-900 group-hover:bg-indigo-600 text-white font-black text-lg transition-all flex items-center justify-center gap-3 shadow-xl group-hover:shadow-indigo-100"
                                                >
                                                    Access Module <Download size={20} className="group-hover:animate-bounce" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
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
