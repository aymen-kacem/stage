import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, Calendar, DollarSign, Award } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const IconMap: any = {
    'Star': Star,
    'Calendar': Calendar,
    'DollarSign': DollarSign,
};

export default function MyBadges({ token }: { token: string }) {
    const [badges, setBadges] = useState<any[]>([]);

    useEffect(() => {
        if (!token) return;
        axios.get('/api/my-badges', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setBadges(res.data.badges || []);
        }).catch(() => { });
    }, [token]);

    if (badges.length === 0) return null;

    return (
        <Card className="bg-white dark:bg-gray-800 rounded-3xl shadow-premium border-none">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                    <Award className="mr-2 text-amber-500" size={20} />
                    My Achievements
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-4">
                    <TooltipProvider>
                        {badges.map((badge) => {
                            const Icon = IconMap[badge.icon] || Star;
                            return (
                                <Tooltip key={badge.id}>
                                    <TooltipTrigger asChild>
                                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 flex items-center justify-center text-amber-500 hover:scale-110 transition-transform cursor-pointer shadow-sm">
                                            <Icon size={24} className="drop-shadow-sm" />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent className="rounded-2xl border-none shadow-xl p-3 bg-white dark:bg-gray-800">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm text-gray-900 dark:text-white">{badge.name}</span>
                                            <span className="text-[10px] text-gray-500">{badge.description}</span>
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                    </TooltipProvider>
                </div>
            </CardContent>
        </Card>
    );
}
