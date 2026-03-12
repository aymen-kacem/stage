import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clubs', href: '/clubs' },
    { title: 'Create Club', href: '/clubs/create' },
];

export default function ClubCreate() {
    const { token } = useAuth();
    const { data, setData } = useForm({
        name: '',
        category: '',
        description: '',
        university_id: '',
        bank_details: '',
        logo: null as File | null,
    });

    const [loading, setLoading] = useState(false);
    const [universities, setUniversities] = useState<any[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const fetchUniversities = async () => {
            try {
                const res = await axios.get('/api/universities', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUniversities(res.data);
                if (res.data.length > 0) {
                    setData('university_id', res.data[0].id.toString());
                }
            } catch (error) {
                console.error('Failed to fetch universities', error);
            }
        };
        if (token) fetchUniversities();
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('category', data.category);
        formData.append('description', data.description || '');
        formData.append('university_id', data.university_id);
        formData.append('bank_details', data.bank_details || '');
        if (data.logo) {
            formData.append('logo', data.logo);
        }

        try {
            await axios.post('/api/clubs', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            window.location.href = '/clubs';
        } catch (error: any) {
            console.error('Failed to create club', error);
            if (error.response?.data?.errors) {
                const serverErrors = error.response.data.errors;
                const flattenedErrors: Record<string, string> = {};
                Object.keys(serverErrors).forEach(key => {
                    flattenedErrors[key] = serverErrors[key][0];
                });
                setErrors(flattenedErrors);
            }
        } finally {
            setLoading(false);
        }
    };

    const categories = ['Sports', 'Tech', 'Art', 'Academic', 'Social', 'Gaming', 'Music'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create a Club" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 items-center justify-center overflow-y-auto">
                <Card className="w-full max-w-2xl my-8">
                    <CardHeader>
                        <CardTitle>Start a New Club</CardTitle>
                        <CardDescription>Launch your community and find members.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="name">Club Name</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    placeholder="e.g. Robotics Club"
                                    required
                                />
                                {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="category">Category</Label>
                                    <Select
                                        value={data.category}
                                        onValueChange={(val) => setData('category', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map(cat => (
                                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.category && <p className="text-sm text-red-500">{errors.category}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="university_id">University</Label>
                                    <Select
                                        value={data.university_id}
                                        onValueChange={(val) => setData('university_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select your university" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {universities.map(uni => (
                                                <SelectItem key={uni.id} value={uni.id.toString()}>{uni.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.university_id && <p className="text-sm text-red-500">{errors.university_id}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="What is your club about?"
                                    className="h-32"
                                />
                                {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="logo">Logo / Banner</Label>
                                <Input
                                    id="logo"
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setData('logo', e.target.files ? e.target.files[0] : null)}
                                />
                                {errors.logo && <p className="text-sm text-red-500">{errors.logo}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bank_details">Bank Details (Optional)</Label>
                                <Textarea
                                    id="bank_details"
                                    value={data.bank_details}
                                    onChange={e => setData('bank_details', e.target.value)}
                                    placeholder="IBAN or internal accounting reference..."
                                />
                                {errors.bank_details && <p className="text-sm text-red-500">{errors.bank_details}</p>}
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button type="submit" disabled={loading} className="w-full md:w-auto px-8 bg-indigo-600 hover:bg-indigo-700">
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Create Club
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
