import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Megaphone, Calendar, Tag, Briefcase } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface Offer {
    id: number;
    title: string;
    description: string;
    type: 'discount' | 'service' | 'internship' | 'job';
    price_salary: string | null;
    valid_until: string | null;
    user: {
        id: number;
        name: string;
        company_name: string;
        company_logo: string;
    };
    created_at: string;
}

const breadcrumbs = [{ title: 'Sponsor Offers', href: '/offers' }];

export default function Offers() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const [userType, setUserType] = useState('student');

    useEffect(() => {
        axios.get('/api/offers')
            .then(res => {
                setOffers(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });

        axios.get('/api/profile/me').then(res => setUserType(res.data.user_type));
    }, []);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'discount': return <Tag className="h-4 w-4" />;
            case 'internship':
            case 'job': return <Briefcase className="h-4 w-4" />;
            default: return <Megaphone className="h-4 w-4" />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sponsor Offers" />

            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Sponsor Offers</h1>
                            <p className="text-gray-500 dark:text-gray-400">Exclusive discounts, internships, and job opportunities from our partners.</p>
                        </div>
                        {userType === 'sponsor' && (
                            <Button asChild className="bg-orange-600 hover:bg-orange-700">
                                <Link href="/offers/create">Publish Offer</Link>
                            </Button>
                        )}
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : offers.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Megaphone className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No offers available</h3>
                                <p className="text-gray-500 dark:text-gray-400">Check back later for exciting opportunities from our sponsors.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {offers.map(offer => (
                                <Card key={offer.id} className="flex flex-col border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
                                    <div className="h-2 bg-indigo-600 rounded-t-lg"></div>
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center space-x-2 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs font-medium text-gray-600 dark:text-gray-300">
                                                {getTypeIcon(offer.type)}
                                                <span className="capitalize">{offer.type}</span>
                                            </div>
                                            {offer.price_salary && (
                                                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{offer.price_salary}</span>
                                            )}
                                        </div>
                                        <CardTitle className="mt-4">{offer.title}</CardTitle>
                                        <CardDescription className="line-clamp-3">{offer.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="mt-auto pt-6">
                                        <div className="flex items-center space-x-3 mb-4">
                                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold overflow-hidden">
                                                {offer.user.company_logo ? <img src={offer.user.company_logo} alt="" /> : (offer.user.company_name?.charAt(0) || 'C')}
                                            </div>
                                            <div>
                                                <Link href={`/sponsor-profile?id=${offer.user.id}`} className="text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600">
                                                    {offer.user.company_name || offer.user.name}
                                                </Link>
                                                <p className="text-xs text-gray-500">Sponsor</p>
                                            </div>
                                        </div>
                                        {offer.valid_until && (
                                            <div className="flex items-center space-x-1 text-xs text-red-500 font-medium">
                                                <Calendar className="h-3 w-3" />
                                                <span>Ends {new Date(offer.valid_until).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                        <Button className="w-full mt-4" variant="default">
                                            View Details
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
