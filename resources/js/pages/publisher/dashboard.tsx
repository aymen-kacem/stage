import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Megaphone, Users, Settings, Plus, BarChart, Bell } from 'lucide-react';
import axios from 'axios';

const breadcrumbs = [{ title: 'Publisher Panel', href: '/dashboard' }];

export default function PublisherDashboard() {
    const { token, user } = useAuth();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Publisher Panel" />

            <div className="flex h-full flex-col gap-8 p-4 md:p-8 overflow-y-auto bg-[#F8FAFC] dark:bg-gray-950">
                <div className="max-w-6xl mx-auto w-full space-y-10">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Publisher Panel</h1>
                            <p className="text-gray-500">Official university voice & platform administration.</p>
                        </div>
                        <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200" asChild>
                            <Link href="/announcements/create"><Plus className="mr-2 h-4 w-4" /> Global Announcement</Link>
                        </Button>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Main Tools */}
                        <div className="lg:col-span-8 grid md:grid-cols-2 gap-6">
                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform cursor-pointer group">
                                <div className="h-14 w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <Megaphone size={28} />
                                </div>
                                <h3 className="text-xl font-bold mb-2">Manage News</h3>
                                <p className="text-gray-500 text-sm">Post official faculty updates, exam schedules, and holiday notices.</p>
                            </Card>

                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform cursor-pointer group">
                                <div className="h-14 w-14 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                                    <Users size={28} />
                                </div>
                                <h3 className="text-xl font-bold mb-2">User Directory</h3>
                                <p className="text-gray-500 text-sm">Review student registrations and manage club verification status.</p>
                            </Card>

                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform cursor-pointer group">
                                <div className="h-14 w-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 mb-6 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                                    <BarChart size={28} />
                                </div>
                                <h3 className="text-xl font-bold mb-2">Site Analytics</h3>
                                <p className="text-gray-500 text-sm">Monitor campus engagement, feed activity, and popular clubs.</p>
                            </Card>

                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-8 hover:scale-[1.02] transition-transform cursor-pointer group">
                                <div className="h-14 w-14 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 mb-6 group-hover:bg-red-600 group-hover:text-white transition-colors">
                                    <Bell size={28} />
                                </div>
                                <h3 className="text-xl font-bold mb-2">Push Alerts</h3>
                                <p className="text-gray-500 text-sm">Send urgent emergency notifications to all students via Reverb.</p>
                            </Card>
                        </div>

                        {/* Recent Alerts */}
                        <div className="lg:col-span-4 space-y-6">
                            <Card className="rounded-[2.5rem] border-none shadow-premium bg-white dark:bg-gray-800 p-6">
                                <h3 className="font-bold mb-4 flex items-center">
                                    <Settings className="mr-2 h-4 w-4" /> Faculty Config
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500">Auto-Verify Students</span>
                                        <div className="h-5 w-10 bg-indigo-600 rounded-full relative">
                                            <div className="absolute right-1 top-1 h-3 w-3 bg-white rounded-full"></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500">Allow External Sponsors</span>
                                        <div className="h-5 w-10 bg-gray-200 rounded-full relative">
                                            <div className="absolute left-1 top-1 h-3 w-3 bg-white rounded-full"></div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
