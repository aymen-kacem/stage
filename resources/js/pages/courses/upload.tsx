import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Upload as UploadIcon } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { useAuth } from '@/contexts/AuthContext';

const breadcrumbs = [
    { title: 'Courses', href: '/courses' },
    { title: 'Upload', href: '/courses/upload' }
];

export default function UploadCourse() {
    const { token } = useAuth();
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [educationLevel, setEducationLevel] = useState('university');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a file.');
            return;
        }

        if (!token) {
            setError('You must be logged in to upload.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('subject', subject);
        formData.append('education_level', educationLevel);
        formData.append('description', description);
        formData.append('file', file);

        try {
            await axios.post('/api/courses', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            router.visit('/courses');
        } catch (err: any) {
            console.error('Upload error details:', err.response?.data);
            if (err.response?.status === 422 && err.response?.data?.errors) {
                const errors = err.response.data.errors;
                const errorMessages = Object.keys(errors)
                    .map(key => `${key}: ${errors[key].join(', ')}`)
                    .join(' | ');
                setError(errorMessages);
            } else {
                setError(err.response?.data?.message || 'Error uploading course.');
            }
            setLoading(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Upload Course Summary" />

            <div className="py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <Button variant="ghost" onClick={() => router.visit('/courses')} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>

                    <Card>
                        <CardHeader>
                            <CardTitle>Share a Course Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        placeholder="e.g. Introduction to Algorithms"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="subject">Subject</Label>
                                        <Input
                                            id="subject"
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                            placeholder="e.g. Computer Science"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="level">Education Level</Label>
                                        <Select value={educationLevel} onValueChange={setEducationLevel}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="university">University</SelectItem>
                                                <SelectItem value="high_school">High School</SelectItem>
                                                <SelectItem value="lower">Middle/Primary</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="Briefly describe the content..."
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="file">File (PDF, DOC, Images)</Label>
                                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                                        <input
                                            type="file"
                                            id="file"
                                            className="hidden"
                                            onChange={e => setFile(e.target.files?.[0] || null)}
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                        />
                                        <label htmlFor="file" className="cursor-pointer flex flex-col items-center">
                                            <UploadIcon className="h-10 w-10 text-gray-400 mb-2" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                {file ? file.name : 'Click to select or drag and drop'}
                                            </span>
                                            <span className="text-xs text-gray-400 mt-2">
                                                Maximum file size: 2MB (Server limit)
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Uploading...' : 'Publish Course'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
