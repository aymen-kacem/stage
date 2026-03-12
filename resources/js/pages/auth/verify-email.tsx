import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, LogOut, MailCheck } from 'lucide-react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/email/verification-notification');
    };

    return (
        <AuthSimpleLayout
            title="Verify Your Email"
            description="Please verify your email address by clicking on the link we just emailed to you."
        >
            <Head title="Verify Email" />

            <div className="space-y-8 text-center">
                {status === 'verification-link-sent' ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-3xl bg-indigo-500/10 border border-indigo-500/20"
                    >
                        <div className="flex justify-center mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                                <Sparkles size={24} className="text-white" />
                            </div>
                        </div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400">
                            New Verification Link Sent
                        </p>
                    </motion.div>
                ) : (
                    <div className="flex justify-center py-8">
                        <div className="h-20 w-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
                            <MailCheck size={32} className="text-gray-500" />
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Button type="submit" className="w-full relative group overflow-hidden" disabled={processing}>
                        <span className="relative z-10 flex items-center justify-center gap-3">
                            {processing ? <Loader2 className="animate-spin" /> : 'Resend Verification Email'}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex items-center justify-center gap-2 w-full text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 hover:text-red-500 transition-colors"
                    >
                        <LogOut size={12} /> Log Out
                    </Link>
                </form>
            </div>
        </AuthSimpleLayout>
    );
}
