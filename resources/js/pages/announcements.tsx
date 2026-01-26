import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Tag, User, Building, Clock } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface Announcement {
    id: number;
    title: string;
    description: string;
    event_at: string;
    price: string | null;
    location: string | null;
    user: {
        id: number;
        name: string;
        user_type: 'student' | 'sponsor';
        company_name: string | null;
    };
    created_at: string;
}

const breadcrumbs = [{ title: 'Announcements', href: '/announcements' }];

export default function Announcements() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/announcements')
            .then(res => {
                setAnnouncements(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Events & Announcements" />

            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Events & Announcements</h1>
                            <p className="text-gray-500 dark:text-gray-400">Discover upcoming events from students and sponsors.</p>
                        </div>
                        <Button asChild>
                            <Link href="/announcements/create">Post Announcement</Link>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : announcements.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No announcements found</h3>
                                <p className="text-gray-500 dark:text-gray-400">Stay tuned for new events and updates.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-6">
                            {announcements.map(item => (
                                <Card key={item.id} className="overflow-hidden border-l-4 border-l-indigo-500">
                                    <div className="p-6 md:flex items-start">
                                        <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6 text-center">
                                            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-3 w-20">
                                                <span className="block text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                                                    {new Date(item.event_at).getDate()}
                                                </span>
                                                <span className="block text-indigo-500 dark:text-indigo-300 text-xs uppercase font-semibold">
                                                    {new Date(item.event_at).toLocaleString('default', { month: 'short' })}
                                                </span>
                                            </div>
                                            {item.price && (
                                                <div className="mt-2 text-sm font-bold text-green-600 dark:text-green-400">
                                                    {item.price}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-grow">
                                            <div className="flex items-center space-x-2 mb-1">
                                                {item.user.user_type === 'sponsor' ? (
                                                    <Building className="h-4 w-4 text-orange-500" />
                                                ) : (
                                                    <User className="h-4 w-4 text-blue-500" />
                                                )}
                                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    {item.user.user_type === 'sponsor' ? item.user.company_name : item.user.name}
                                                </span>
                                            </div>
                                            <CardTitle className="text-xl mb-2">{item.title}</CardTitle>
                                            <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                                {item.description}
                                            </p>
                                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                                <div className="flex items-center space-x-1">
                                                    <Clock className="h-4 w-4" />
                                                    <span>{new Date(item.event_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{item.location || 'Online / Location TBA'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 md:mt-0 md:ml-6 flex-shrink-0">
                                            <Button variant="outline">View Event</Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
