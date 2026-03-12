import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Video } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/contexts/AuthContext';

const breadcrumbs = [
    { title: 'Study Sessions', href: '/study-sessions' },
    { title: 'Create', href: '/study-sessions/create' }
];

export default function CreateSession() {
    const { token } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            setError('You must be logged in to create a session.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await axios.post('/api/study-sessions', {
                title,
                description,
                scheduled_at: scheduledAt,
                status: 'scheduled'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            router.visit('/study-sessions');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error creating session.');
            setLoading(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Study Session" />

            <div className="py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <Button variant="ghost" onClick={() => router.visit('/study-sessions')} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Video className="h-5 w-5 mr-2 text-indigo-600" />
                                Schedule a New Study Session
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Session Title</Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        placeholder="e.g. Linear Algebra Exam Prep"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Goal / Description</Label>
                                    <Textarea
                                        id="description"
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="What will you study? Friends only."
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="date">Date & Time</Label>
                                    <Input
                                        id="date"
                                        type="datetime-local"
                                        value={scheduledAt}
                                        onChange={e => setScheduledAt(e.target.value)}
                                        required
                                    />
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Creating...' : 'Schedule Session'}
                                </Button>
                                <p className="text-xs text-center text-gray-500 mt-4">
                                    Only your friends will be able to see and join this session.
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
