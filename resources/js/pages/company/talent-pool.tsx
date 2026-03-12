import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Search, Filter, Loader2, Video, Plus, User } from 'lucide-react';
import axios from 'axios';
import { Badge } from '@/components/ui/badge';

const breadcrumbs = [
    { title: 'Recruiter Suite', href: '/company/dashboard' },
    { title: 'Talent Pool', href: '/company/talent-pool' }
];

export default function TalentPool() {
    const { token } = useAuth();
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
            console.log('Fetching talent with params:', { search, skill: skillFilter });
            const res = await axios.get('/api/professional/talent', {
                params: { search, skill: skillFilter },
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Talent API Response:', res.data);
            setStudents(res.data.data ? res.data.data : (Array.isArray(res.data) ? res.data : []));
        } catch (error) {
            console.error('Failed to fetch talent', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Talent Pool - Campus Ecosystem" />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Talent Pool</h1>
                            <p className="text-gray-500">Discover and recruit top student talent.</p>
                        </div>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by name or bio..."
                                className="pl-12 h-12 rounded-2xl border-none bg-gray-50 dark:bg-gray-700/50"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Input
                                placeholder="Filter by skill..."
                                className="w-48 h-12 rounded-2xl bg-gray-50 dark:bg-gray-700/50"
                                value={skillFilter}
                                onChange={(e) => setSkillFilter(e.target.value)}
                            />
                            <Button className="h-12 w-12 rounded-2xl bg-indigo-600 text-white" size="icon">
                                <Filter size={20} />
                            </Button>
                        </div>
                    </div>

                    {/* Talent List */}
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {students.map((student) => (
                                <Card key={student.id} className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 hover:scale-[1.02] transition-transform overflow-hidden">
                                    <div className="h-24 bg-gradient-to-r from-indigo-500/10 to-purple-500/10" />
                                    <CardContent className="pt-0 -mt-8 flex flex-col items-center">
                                        <div className="h-20 w-20 rounded-2xl bg-white dark:bg-gray-700 shadow-xl flex items-center justify-center text-indigo-600 font-black text-2xl border-4 border-white dark:border-gray-800 uppercase">
                                            {(student.name || 'U')[0]}
                                        </div>
                                        <div className="mt-4 text-center">
                                            <h3 className="font-bold text-lg">{student.name || 'Student'}</h3>
                                            <p className="text-xs text-gray-500 mb-4 line-clamp-1">{student.bio || 'Future Innovator'}</p>

                                            <div className="flex flex-wrap justify-center gap-1 mb-6">
                                                {(student.skills || []).slice(0, 3).map((skill: string) => (
                                                    <Badge key={skill} variant="secondary" className="text-[10px] bg-gray-50 dark:bg-gray-700">
                                                        {skill}
                                                    </Badge>
                                                ))}
                                                {(student.skills || []).length > 3 && (
                                                    <Badge variant="secondary" className="text-[10px]">
                                                        +{(student.skills || []).length - 3}
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="flex gap-2 w-full">
                                                <Button className="flex-1 rounded-xl bg-indigo-600 h-9 text-xs" asChild>
                                                    <Link href={`/profile/${student.id}`}>View Profile</Link>
                                                </Button>
                                                {student.video_cv_path && (
                                                    <Button variant="outline" className="rounded-xl h-9 border-indigo-200 text-indigo-600" size="icon">
                                                        <Video size={16} />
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
                        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm">
                            <User className="h-16 w-16 text-gray-200 mx-auto mb-4" />
                            <h3 className="text-xl font-bold">No talent matches found</h3>
                            <p className="text-gray-500">Try adjusting your filters.</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
