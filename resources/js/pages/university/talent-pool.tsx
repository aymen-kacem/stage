import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Search, Filter, Loader2, Video, Plus, User, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { Badge } from '@/components/ui/badge';

export default function UniversityTalentPool() {
    const { token, user } = useAuth();
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [skillFilter, setSkillFilter] = useState('');

    useEffect(() => {
        fetchTalent();
    }, [search, skillFilter]);

    const fetchTalent = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/professional/talent', {
                params: { search, skill: skillFilter },
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(res.data.data ? res.data.data : (Array.isArray(res.data) ? res.data : []));
        } catch (error) {
            console.error('Failed to fetch talent', error);
        } finally {
            setLoading(false);
        }
    };

    const breadcrumbs = [
        { title: user?.user_type === 'publisher' ? 'Publisher Hub' : 'Institutional Suite', href: '/university/dashboard' },
        { title: 'Talent Pool', href: '/university/talent-pool' }
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${user?.user_type === 'publisher' ? 'Publisher' : 'Institutional'} Talent Access`} />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                                <GraduationCap size={24} />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">
                                    {user?.user_type === 'publisher' ? 'Publisher Talent Access' : 'Talent Access'}
                                </h1>
                                <p className="text-gray-500 font-medium">Access and mentor the next generation of academic leaders.</p>
                            </div>
                        </div>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] shadow-premium">
                        <div className="relative flex-1">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                                placeholder="Search by name, research, or bio..."
                                className="pl-14 h-14 rounded-2xl border-none bg-gray-50 dark:bg-gray-700/50 font-bold"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-3">
                            <Input
                                placeholder="Academic skill..."
                                className="w-56 h-14 rounded-2xl bg-gray-50 dark:bg-gray-700/50 font-bold"
                                value={skillFilter}
                                onChange={(e) => setSkillFilter(e.target.value)}
                            />
                            <Button className="h-14 w-14 rounded-2xl bg-black text-white hover:bg-indigo-600 transition-all shadow-xl" size="icon">
                                <Filter size={24} />
                            </Button>
                        </div>
                    </div>

                    {/* Talent List */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-600 mb-4"></div>
                             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">Synchronizing Academy Roster</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {students.map((student) => (
                                <Card key={student.id} className="group rounded-[3rem] border-none shadow-premium bg-white dark:bg-gray-800 hover:scale-[1.02] transition-all duration-500 overflow-hidden relative">
                                    <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-10 group-hover:opacity-20 transition-opacity" />
                                    <CardContent className="pt-0 -mt-12 flex flex-col items-center p-10">
                                        <div className="h-24 w-24 rounded-[2rem] bg-white dark:bg-gray-700 shadow-2xl flex items-center justify-center text-indigo-600 font-black text-3xl border-[6px] border-white dark:border-gray-800 uppercase group-hover:rotate-6 transition-transform">
                                            {(student.name || 'U')[0]}
                                        </div>
                                        <div className="mt-6 text-center w-full">
                                            <h3 className="font-black text-xl text-gray-900 dark:text-white italic uppercase tracking-tight">{student.name || 'Student'}</h3>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 line-clamp-1">{student.bio || 'Future Innovator'}</p>

                                            <div className="flex flex-wrap justify-center gap-1.5 mb-8">
                                                {(student.skills || []).slice(0, 3).map((skill: string) => (
                                                    <Badge key={skill} variant="secondary" className="text-[9px] font-black uppercase tracking-wider bg-gray-50 dark:bg-gray-700 px-3 py-1 text-gray-400 border-none">
                                                        {skill}
                                                    </Badge>
                                                ))}
                                                {(student.skills || []).length > 3 && (
                                                    <Badge variant="secondary" className="text-[9px] font-black bg-indigo-50 text-indigo-600 border-none px-3 py-1">
                                                        +{(student.skills || []).length - 3}
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="flex gap-3 w-full">
                                                <Button className="flex-1 rounded-2xl bg-black hover:bg-indigo-600 h-14 font-black italic uppercase tracking-widest text-[10px] shadow-xl transition-all" asChild>
                                                    <Link href={`/profile/${student.id}`}>Review Portfolio</Link>
                                                </Button>
                                                {student.video_cv_path && (
                                                    <Button variant="outline" className="rounded-2xl h-14 w-14 border-2 border-gray-100 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100 transition-all" size="icon">
                                                        <Video size={20} />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {!loading && students.length === 0 && (
                        <div className="text-center py-40 bg-white dark:bg-gray-800 rounded-[4rem] shadow-premium">
                            <User className="h-24 w-24 text-gray-100 mx-auto mb-6" />
                            <h3 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter">No Matches Identified</h3>
                            <p className="text-gray-400 font-medium text-lg">Try widening your search criteria for the academic pool.</p>
                        </div>
                    )}
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                .shadow-premium {
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.03), 0 30px 60px -30px rgba(0,0,0,0.05);
                }
            ` }} />
        </AppLayout>
    );
}
