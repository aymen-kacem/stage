import { Head, Link } from '@inertiajs/react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Download, User } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface Course {
    id: number;
    title: string;
    description: string;
    subject: string;
    file_path: string;
    file_type: string;
    user: {
        id: number;
        name: string;
    };
    created_at: string;
}

const breadcrumbs = [{ title: 'Courses', href: '/courses' }];

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/courses')
            .then(res => {
                setCourses(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleDownload = (courseId: number, title: string) => {
        window.open(`/api/courses/${courseId}/download`, '_blank');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Course Sharing" />

            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shared Courses</h1>
                            <p className="text-gray-500 dark:text-gray-400">View and download course summaries from your friends.</p>
                        </div>
                        <Button asChild>
                            <Link href="/courses/upload">Upload Course</Link>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : courses.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No courses shared yet</h3>
                                <p className="text-gray-500 dark:text-gray-400">Be the first to share a summary with your friends!</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {courses.map(course => (
                                <Card key={course.id} className="overflow-hidden">
                                    <CardHeader className="bg-white dark:bg-gray-800">
                                        <div className="flex justify-between items-start">
                                            <span className="px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-full uppercase">
                                                {course.subject}
                                            </span>
                                            <span className="text-xs text-gray-500">{new Date(course.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <CardTitle className="mt-2">{course.title}</CardTitle>
                                        <CardDescription>{course.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                <User className="h-4 w-4" />
                                                <span>{course.user.name}</span>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex items-center space-x-2"
                                                onClick={() => handleDownload(course.id, course.title)}
                                            >
                                                <Download className="h-4 w-4" />
                                                <span>Download</span>
                                            </Button>
                                        </div>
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
