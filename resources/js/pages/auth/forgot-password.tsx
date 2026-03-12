import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowRight, ShieldAlert, Mail } from 'lucide-react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <AuthSimpleLayout
            title="Forgot Password"
            description="Enter your email address to receive a password reset link."
        >
            <Head title="Forgot Password" />

            {status && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest text-center"
                >
                    {status}
                </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-10">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="email" className="flex items-center gap-2">
                            <Mail size={12} className="text-indigo-400" /> Email Address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            required
                            placeholder="entity@nexus.edu"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        {errors.email && (
                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.email}</p>
                        )}
                    </div>
                </div>

                <Button type="submit" className="w-full relative group overflow-hidden" disabled={processing}>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {processing ? <Loader2 className="animate-spin" /> : 'Send Reset Link'}
                        {!processing && <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>

                <div className="pt-8 text-center">
                    <p className="text-sm font-medium text-gray-500">
                        Remembered your key?{' '}
                        <Link href="/login" className="text-white font-black italic uppercase tracking-tighter hover:text-indigo-400 transition-colors ml-2">
                            Back to Log In
                        </Link>
                    </p>
                </div>
            </form>
        </AuthSimpleLayout>
    );
}
