import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import ProfileCard from '../components/ProfileCard';
import EditBioModal from '../components/EditBioModal';
import AppLayout from '@/layouts/app-layout';

const breadcrumbs = [{ title: 'Profile', href: '/profile' }];

export default function Profile() {
    const { user, token, updateUser, logout } = useAuth();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleUpdateProfile = async (data: any) => {
        if (!token || !user) return;

        try {
            const response = await fetch('/api/profile/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });

            const updatedData = await response.json();

            if (response.ok) {
                updateUser(updatedData);
            } else {
                throw new Error(updatedData.message || 'Failed to update profile');
            }
        } catch (error: any) {
            console.error('Update profile error:', error);
            throw error; // Rethrow to be caught by the modal
        }
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    if (!user) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Profile" />

            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mx-auto space-y-6">
                    <ProfileCard
                        user={user}
                        isCurrentUser={true}
                        onEdit={() => setIsEditModalOpen(true)}
                    />

                    <EditBioModal
                        isOpen={isEditModalOpen}
                        onClose={() => setIsEditModalOpen(false)}
                        currentUser={user}
                        onUpdate={handleUpdateProfile}
                    />

                    <Card>
                        <CardHeader>
                            <CardTitle>Account Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-gray-500">
                                You are currently logged in as <span className="font-semibold">{user.email}</span>.
                            </p>
                            <Button variant="destructive" onClick={handleLogout}>
                                Logout of Application
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap gap-4">
                        <Button asChild variant="outline">
                            <Link href="/users">Browse Community</Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/friends">Connections</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
