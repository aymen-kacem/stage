import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { send } from '@/routes/verification';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ShieldCheck, User as UserIcon, Mail, Fingerprint, Activity, Sparkles, Save } from 'lucide-react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit } from '@/routes/profile';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Badge } from '@/components/ui/badge';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Identity Matrix',
        href: edit().url,
    },
];

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <ProtectedRoute>
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Identity Matrix | Settings" />

                <SettingsLayout>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-12 max-w-4xl"
                    >
                        {/* High-Authority Header */}
                        <div className="relative p-10 bg-black rounded-[3rem] text-white overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-transparent" />
                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Personal Core</Badge>
                                        <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                                    </div>
                                    <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">Identity Matrix</h1>
                                    <p className="text-gray-400 font-medium text-sm">Configure your primary campus nodes and synchronization credentials.</p>
                                </div>
                                <div className="p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 group-hover:rotate-12 transition-transform">
                                    <Fingerprint size={32} className="text-indigo-400" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-[3.5rem] p-12 shadow-premium border border-gray-50 dark:border-gray-800 space-y-10">
                            <div className="flex items-center gap-4 py-4 border-b border-gray-100 dark:border-gray-800">
                                <Activity size={20} className="text-indigo-600" />
                                <h3 className="text-xl font-black italic tracking-tight uppercase">Base Credentials</h3>
                            </div>

                            <Form
                                {...ProfileController.update.form()}
                                options={{
                                    preserveScroll: true,
                                }}
                                className="space-y-10"
                            >
                                {({ processing, recentlySuccessful, errors }) => (
                                    <>
                                        <div className="grid md:grid-cols-2 gap-10">
                                            <div className="space-y-3">
                                                <Label htmlFor="name" className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                    <UserIcon size={14} /> Global Display Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    className="h-16 px-6 font-black italic text-xl tracking-tight rounded-2xl bg-gray-50 dark:bg-black border-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all placeholder:text-gray-200"
                                                    defaultValue={auth.user.name}
                                                    name="name"
                                                    required
                                                    autoComplete="name"
                                                    placeholder="Synthesize name..."
                                                />
                                                <InputError
                                                    className="mt-2"
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div className="space-y-3">
                                                <Label htmlFor="email" className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                    <Mail size={14} /> Synchronized Email
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    className="h-16 px-6 font-black italic text-xl tracking-tight rounded-2xl bg-gray-50 dark:bg-black border-none focus-visible:ring-2 focus-visible:ring-indigo-600 transition-all placeholder:text-gray-200"
                                                    defaultValue={auth.user.email}
                                                    name="email"
                                                    required
                                                    autoComplete="username"
                                                    placeholder="Node address..."
                                                />
                                                <InputError
                                                    className="mt-2"
                                                    message={errors.email}
                                                />
                                            </div>
                                        </div>

                                        {mustVerifyEmail &&
                                            auth.user.email_verified_at === null && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="p-6 rounded-[2rem] bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <ShieldCheck className="text-amber-500" />
                                                        <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                                                            Your credential remains unverified.{' '}
                                                            <Link
                                                                href={send()}
                                                                as="button"
                                                                className="underline decoration-amber-400 underline-offset-4 hover:text-amber-900 transition-colors"
                                                            >
                                                                Re-broadcast verification link?
                                                            </Link>
                                                        </p>
                                                    </div>

                                                    {status === 'verification-link-sent' && (
                                                        <div className="mt-4 text-xs font-black uppercase tracking-widest text-green-600 bg-green-50 p-2 rounded-lg text-center">
                                                            New signal deployed to inbox.
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )
                                        }

                                        <div className="flex items-center gap-6 pt-6">
                                            <Button
                                                disabled={processing}
                                                className="h-16 px-12 rounded-[1.5rem] bg-black hover:bg-indigo-600 text-white font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-gray-100 dark:shadow-none flex items-center gap-3 group"
                                            >
                                                <Save size={18} className="group-hover:scale-110 transition-transform" />
                                                {processing ? 'Processing...' : 'Confirm Identity'}
                                            </Button>

                                            <Transition
                                                show={recentlySuccessful}
                                                enter="transition ease-in-out"
                                                enterFrom="opacity-0"
                                                leave="transition ease-in-out"
                                                leaveTo="opacity-0"
                                            >
                                                <div className="flex items-center gap-2 text-green-600 font-black italic text-sm">
                                                    <Sparkles size={16} /> Matrix Updated.
                                                </div>
                                            </Transition>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>

                        <div className="pt-12 border-t border-gray-100 dark:border-gray-800">
                            <DeleteUser />
                        </div>
                    </motion.div>
                </SettingsLayout>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    .shadow-premium {
                        box-shadow: 0 50px 100px -20px rgba(0,0,0,0.05), 0 30px 60px -30px rgba(0,0,0,0.1);
                    }
                `}} />
            </AppLayout>
        </ProtectedRoute>
    );
}
