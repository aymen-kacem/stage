import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Video, Clock, Monitor, User, Calendar as CalendarIcon } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface StudySession {
    id: number;
    title: string;
    description: string;
    scheduled_at: string;
    status: 'scheduled' | 'live' | 'ended';
    user: {
        id: number;
        name: string;
    };
}

const breadcrumbs = [{ title: 'Study Sessions', href: '/study-sessions' }];

export default function StudySessions() {
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/study-sessions')
            .then(res => {
                setSessions(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'live': return 'bg-red-500 text-white animate-pulse';
            case 'scheduled': return 'bg-blue-100 text-blue-700';
            case 'ended': return 'bg-gray-100 text-gray-600';
            default: return 'bg-gray-100';
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Study Sessions" />

            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Study Sessions</h1>
                            <p className="text-gray-500 dark:text-gray-400">Join your friends in audio and screen sharing study sessions.</p>
                        </div>
                        <Button asChild>
                            <Link href="/study-sessions/create">Create Session</Link>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : sessions.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Video className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No active sessions</h3>
                                <p className="text-gray-500 dark:text-gray-400">Schedule or start a study session with your friends.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {sessions.map(session => (
                                <Card key={session.id} className="relative overflow-hidden hover:border-indigo-500 transition-colors">
                                    <CardHeader>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${getStatusColor(session.status)}`}>
                                                {session.status}
                                            </span>
                                            <div className="flex items-center text-xs text-gray-500">
                                                <Clock className="h-3 w-3 mr-1" />
                                                {new Date(session.scheduled_at).toLocaleString()}
                                            </div>
                                        </div>
                                        <CardTitle>{session.title}</CardTitle>
                                        <CardDescription>{session.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center space-x-4 mb-4">
                                            <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                                <User className="h-4 w-4" />
                                                <span>{session.user.name}</span>
                                            </div>
                                            <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                                                <Monitor className="h-4 w-4" />
                                                <span>Screen Sharing</span>
                                            </div>
                                        </div>
                                        <Button className="w-full" variant={session.status === 'live' ? 'default' : 'outline'}>
                                            {session.status === 'live' ? 'Join Now' : 'Set Reminder'}
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
