import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Megaphone } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/contexts/AuthContext';

const breadcrumbs = [
    { title: 'Sponsor Offers', href: '/offers' },
    { title: 'Create', href: '/offers/create' }
];

export default function CreateOffer() {
    const { token } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('discount');
    const [priceSalary, setPriceSalary] = useState('');
    const [validUntil, setValidUntil] = useState('');
    const [broadcast, setBroadcast] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!token) {
            setError('You must be logged in to create an offer.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await axios.post('/api/offers', {
                title,
                description,
                type,
                price_salary: priceSalary,
                valid_until: validUntil,
                broadcast,
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            router.visit('/offers');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error creating offer.');
            setLoading(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Publish Offer" />

            <div className="py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <Button variant="ghost" onClick={() => router.visit('/offers')} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Megaphone className="h-5 w-5 mr-2 text-orange-600" />
                                Publish a New Offer
                            </CardTitle>
                            <CardDescription>This content will be public to all users.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Offer Title</Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        placeholder="e.g. 50% off Web Hosting"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Category</Label>
                                    <Select value={type} onValueChange={setType}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="discount">Product Discount</SelectItem>
                                            <SelectItem value="service">Service Promotion</SelectItem>
                                            <SelectItem value="internship">Internship Offer</SelectItem>
                                            <SelectItem value="job">Recruitment/Job Offer</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Detailed Description</Label>
                                    <Textarea
                                        id="description"
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="What are you offering?"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="price">Price / Salary (Optional)</Label>
                                        <Input
                                            id="price"
                                            value={priceSalary}
                                            onChange={e => setPriceSalary(e.target.value)}
                                            placeholder="e.g. $15/hr or Free"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="valid">Valid Until</Label>
                                        <Input
                                            id="valid"
                                            type="date"
                                            value={validUntil}
                                            onChange={e => setValidUntil(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                                    <input 
                                        type="checkbox" 
                                        id="broadcast" 
                                        className="h-5 w-5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-600"
                                        checked={broadcast}
                                        onChange={(e) => setBroadcast(e.target.checked)}
                                    />
                                    <div className="flex flex-col">
                                        <Label htmlFor="broadcast" className="font-bold text-gray-900 cursor-pointer">Broadcast to Nexus Feed</Label>
                                        <span className="text-xs text-indigo-600">Automatically share this opportunity with your followers and the campus feed.</span>
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                                <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white" disabled={loading}>
                                    {loading ? 'Publishing...' : 'Publish Public Offer'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
