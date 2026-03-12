import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowRight, ShieldCheck, Key, Mail } from 'lucide-react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/reset-password');
    };

    return (
        <AuthSimpleLayout
            title="Reset Password"
            description="Enter your new password below to regain access to your account."
        >
            <Head title="Reset Password" />

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-6">
                    <div className="space-y-2 opacity-50 cursor-not-allowed">
                        <Label htmlFor="email" className="flex items-center gap-2">
                            <Mail size={12} className="text-indigo-400" /> Email Address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            readOnly
                            className="pointer-events-none"
                        />
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">New Password</Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                required
                                placeholder="••••••••"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoFocus
                            />
                            {errors.password && (
                                <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2">{errors.password}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">Confirm Password</Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                name="password_confirmation"
                                required
                                placeholder="••••••••"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <Button type="submit" className="w-full relative group overflow-hidden" disabled={processing}>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {processing ? <Loader2 className="animate-spin" /> : 'Reset Password'}
                        {!processing && <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
            </form>
        </AuthSimpleLayout>
    );
}
