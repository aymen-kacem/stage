import { Head, router } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building, Globe, Mail, Users, ArrowLeft, Check } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface Sponsor {
    id: number;
    name: string;
    company_name: string;
    company_logo: string;
    company_description: string;
    website: string;
    email: string;
    followers_count: number;
}

const breadcrumbs = [{ title: 'Sponsor Profile', href: '#' }];

export default function SponsorProfile({ id }: { id: string | number }) {
    const [sponsor, setSponsor] = useState<Sponsor | null>(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const sponsorId = id || new URLSearchParams(window.location.search).get('id');
        if (!sponsorId) return;

        axios.get(`/api/profile/${sponsorId}`)
            .then(res => {
                setSponsor(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [id]);

    const handleFollow = async () => {
        try {
            if (isFollowing) {
                await axios.post(`/api/sponsors/${sponsor?.id}/unfollow`);
                setIsFollowing(false);
            } else {
                await axios.post(`/api/sponsors/${sponsor?.id}/follow`);
                setIsFollowing(true);
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500">Loading profile...</div>;
    if (!sponsor) return <div className="p-12 text-center text-red-500">Sponsor not found.</div>;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={sponsor.company_name || sponsor.name} />

            <div className="py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <Button variant="ghost" onClick={() => window.history.back()} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Sidebar */}
                        <div className="md:col-span-1 space-y-6">
                            <Card className="text-center p-6">
                                <div className="h-24 w-24 bg-indigo-100 dark:bg-indigo-900 rounded-2xl mx-auto mb-4 flex items-center justify-center text-indigo-600 dark:text-indigo-300 text-3xl font-bold">
                                    {sponsor.company_name?.charAt(0) || 'C'}
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                    {sponsor.company_name || sponsor.name}
                                </h1>
                                <p className="text-sm text-gray-500 mb-6">Verified Sponsor</p>

                                <Button
                                    onClick={handleFollow}
                                    className={`w-full ${isFollowing ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                                >
                                    {isFollowing ? (
                                        <><Check className="h-4 w-4 mr-2" /> Following</>
                                    ) : (
                                        'Follow'
                                    )}
                                </Button>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Contact Info</h3>
                                <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
                                    <div className="flex items-center space-x-3">
                                        <Mail className="h-4 w-4" />
                                        <span>{sponsor.email}</span>
                                    </div>
                                    {sponsor.website && (
                                        <div className="flex items-center space-x-3">
                                            <Globe className="h-4 w-4" />
                                            <a href={sponsor.website} target="_blank" className="text-indigo-600 hover:underline">
                                                {sponsor.website.replace(/^https?:\/\//, '')}
                                            </a>
                                        </div>
                                    )}
                                    <div className="flex items-center space-x-3">
                                        <Users className="h-4 w-4" />
                                        <span>{sponsor.followers_count || 0} Followers</span>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="md:col-span-2 space-y-6">
                            <Card className="p-8">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About the Company</h2>
                                <div className="prose dark:prose-invert max-w-none">
                                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                        {sponsor.company_description || 'No description provided.'}
                                    </p>
                                </div>
                            </Card>

                            <Card className="p-8">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Current Opportunities</h2>
                                <div className="text-center py-8">
                                    <Building className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">Visit our Offers section to see all active job and internship postings.</p>
                                    <Button asChild variant="link" className="mt-2" onClick={() => router.visit('/offers')}>
                                        View all offers
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
