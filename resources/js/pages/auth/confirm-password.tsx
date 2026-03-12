import { Head, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ShieldAlert, Key } from 'lucide-react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/user/confirm-password', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthSimpleLayout
            title="Confirm Password"
            description="This is a secure area of the application. Please confirm your password before continuing."
        >
            <Head title="Confirm Password" />

            <form onSubmit={handleSubmit} className="space-y-10">
                <div className="space-y-6">
                    <div className="flex justify-center mb-8">
                        <div className="h-20 w-20 rounded-full border-2 border-dashed border-indigo-500/30 flex items-center justify-center">
                            <ShieldAlert size={32} className="text-indigo-500 animate-pulse" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password" className="flex items-center gap-2">
                            <Key size={12} className="text-indigo-400" /> Password
                        </Label>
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
                </div>

                <Button type="submit" className="w-full relative group overflow-hidden" disabled={processing}>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {processing ? <Loader2 className="animate-spin" /> : 'Confirm Password'}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
            </form>
        </AuthSimpleLayout>
    );
}
