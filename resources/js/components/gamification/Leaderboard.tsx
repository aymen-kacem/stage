import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Medal, Star, Users, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Leaderboard({ token }: { token: string }) {
    const [data, setData] = useState<{ students: any[], clubs: any[] }>({ students: [], clubs: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) return;
        axios.get('/api/leaderboard', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setData(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [token]);

    const getRankIcon = (index: number) => {
        switch (index) {
            case 0: return <Trophy className="text-amber-400" size={20} />;
            case 1: return <Medal className="text-slate-300" size={20} />;
            case 2: return <Medal className="text-amber-600" size={20} />;
            default: return <span className="text-gray-400 font-bold w-5 text-center text-xs">{index + 1}</span>;
        }
    };

    return (
        <Card className="bg-white dark:bg-gray-800 rounded-3xl shadow-premium border-none">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center justify-between">
                    Leaderboard
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-indigo-100">Top XP</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div>
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center">
                            <User className="mr-1" size={12} /> Students
                        </h4>
                        <div className="space-y-3">
                            {data.students.map((student, i) => (
                                <div key={student.id} className="flex items-center justify-between group">
                                    <div className="flex items-center space-x-3">
                                        {getRankIcon(i)}
                                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold">
                                            {student.name[0]}
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate w-24 group-hover:text-indigo-600 transition-colors">
                                            {student.name}
                                        </span>
                                    </div>
                                    <span className="text-xs font-bold text-gray-900 dark:text-white px-2 py-0.5 rounded-full bg-gray-50 dark:bg-gray-700/50">
                                        {student.xp} XP
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-50 dark:border-gray-700/50">
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center">
                            <Users className="mr-1" size={12} /> Clubs
                        </h4>
                        <div className="space-y-3">
                            {data.clubs.map((club, i) => (
                                <div key={club.id} className="flex items-center justify-between group">
                                    <div className="flex items-center space-x-3">
                                        {getRankIcon(i)}
                                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                            <Users size={14} />
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate w-24 group-hover:text-indigo-600 transition-colors">
                                            {club.name}
                                        </span>
                                    </div>
                                    <span className="text-xs font-bold text-gray-900 dark:text-white px-2 py-0.5 rounded-full bg-gray-50 dark:bg-gray-700/50">
                                        {club.xp} XP
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
