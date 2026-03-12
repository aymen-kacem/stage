import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Calendar } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/contexts/AuthContext';

const breadcrumbs = [
    { title: 'Announcements', href: '/announcements' },
    { title: 'Create', href: '/announcements/create' }
];

export default function CreateAnnouncement() {
    const { token } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [eventAt, setEventAt] = useState('');
    const [price, setPrice] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userType, setUserType] = useState('student');

    useEffect(() => {
        if (!token) return;
        axios.get('/api/profile/me', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => setUserType(res.data.user_type));
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            setError('You must be logged in to post an announcement.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await axios.post('/api/announcements', {
                title,
                description,
                event_at: eventAt,
                price: price || null,
                location: location || null
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            router.visit('/announcements');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error creating announcement.');
            setLoading(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Announcement" />

            <div className="py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <Button variant="ghost" onClick={() => router.visit('/announcements')} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Calendar className="h-5 w-5 mr-2 text-indigo-600" />
                                Post a New Event / Announcement
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        placeholder="e.g. End of Semester Party"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="Tell everyone what's happening..."
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="date">Event Date & Time</Label>
                                        <Input
                                            id="date"
                                            type="datetime-local"
                                            value={eventAt}
                                            onChange={e => setEventAt(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="location">Location (Online/Physical)</Label>
                                        <Input
                                            id="location"
                                            value={location}
                                            onChange={e => setLocation(e.target.value)}
                                            placeholder="e.g. Building A, Room 302 or Zoom"
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="price">Price (Optional)</Label>
                                        <Input
                                            id="price"
                                            value={price}
                                            onChange={e => setPrice(e.target.value)}
                                            placeholder="e.g. $5 or Free"
                                        />
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Posting...' : 'Post Announcement'}
                                </Button>
                                <p className="text-xs text-center text-gray-500 mt-4">
                                    {userType === 'student'
                                        ? 'Students only: visible to friends.'
                                        : 'Sponsors: visible to all users.'}
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
