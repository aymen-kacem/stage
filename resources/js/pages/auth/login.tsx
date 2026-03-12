import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { ArrowRight, Loader2, Key, Mail } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                login(data.user, data.token);
                window.location.href = '/dashboard';
            } else {
                // Handle Laravel validation format or generic message
                const processedErrors = data.errors || data;
                setErrors(processedErrors);

                if (data.message && !processedErrors.general) {
                    setErrors(prev => ({ ...prev, general: data.message }));
                }
            }
        } catch (error) {
            setErrors({ general: 'An error occurred during synchronization sequence' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    return (
        <AuthSimpleLayout
            title="Log In"
            description="Welcome back. Please enter your credentials to access your account."
        >
            <form onSubmit={handleSubmit} className="space-y-10">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="email" className="flex items-center gap-2">
                            <Mail size={12} className="text-indigo-400" /> Email Address
                        </Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="entity@nexus.edu"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        {errors.email && <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mt-2">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-end mb-2">
                            <Label htmlFor="password" className="flex items-center gap-2">
                                <Key size={12} className="text-indigo-400" /> Password
                            </Label>
                            <Link href="/forgot-password" className="text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-colors">
                                Forgot Password?
                            </Link>
                        </div>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            required
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                        />
                        {errors.password && <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mt-2">{errors.password}</p>}
                    </div>
                </div>

                {errors.general && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                        {errors.general}
                    </div>
                )}

                <Button type="submit" className="w-full relative group overflow-hidden" disabled={loading}>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {loading ? <Loader2 className="animate-spin" /> : 'Log In'}
                        {!loading && <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>

                <div className="pt-8 text-center">
                    <p className="text-sm font-medium text-gray-500">
                        New entity?{' '}
                        <Link href="/register" className="text-white font-black italic uppercase tracking-tighter hover:text-indigo-400 transition-colors ml-2">
                            Create Account
                        </Link>
                    </p>
                </div>
            </form>
        </AuthSimpleLayout>
    );
}
