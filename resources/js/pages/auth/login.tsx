import { Head, useForm, router, Link } from '@inertiajs/react';
import { LoaderCircle, Mail, Phone, AlertCircle, RefreshCw, Shield, User, Lock, ArrowRight } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

import InputError from '@/components/input-error';
import GuestLayout from '@/layouts/guest-layout';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

type VerificationForm = {
    email: string;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    errors?: any;
}

export default function Login({ status, canResetPassword, errors }: LoginProps) {
    const [showVerificationRecovery, setShowVerificationRecovery] = useState(false);
    const [isResendingEmail, setIsResendingEmail] = useState(false);
    const [isResendingPhone, setIsResendingPhone] = useState(false);
    const [emailResendSuccess, setEmailResendSuccess] = useState(false);
    const [phoneResendSuccess, setPhoneResendSuccess] = useState(false);

    const { 
        data: verificationData, 
        setData: setVerificationData, 
        post: postVerification, 
        processing: processingVerification, 
        errors: verificationErrors, 
        reset: resetVerification 
    } = useForm<VerificationForm>({
        email: '',
    });

    const { data, setData, post, processing, errors: loginErrors, reset } = useForm<Required<LoginForm>>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const handleResendEmail = () => {
        setIsResendingEmail(true);
        setEmailResendSuccess(false);

        postVerification(route('verification.resend.email'), {
            data: { email: verificationData.email },
            onSuccess: () => {
                setEmailResendSuccess(true);
                setIsResendingEmail(false);
                setTimeout(() => setEmailResendSuccess(false), 5000);
            },
            onError: () => {
                setIsResendingEmail(false);
            },
        });
    };

    const handleResendPhone = () => {
        setIsResendingPhone(true);
        setPhoneResendSuccess(false);

        postVerification(route('verification.resend.phone'), {
            data: { email: verificationData.email },
            onSuccess: () => {
                setPhoneResendSuccess(true);
                setIsResendingPhone(false);
                setTimeout(() => setPhoneResendSuccess(false), 5000);
            },
            onError: () => {
                setIsResendingPhone(false);
            },
        });
    };

    // Check for verification-related errors and show appropriate guidance
    const hasVerificationError = errors?.verification || 
        (loginErrors?.email && (
            loginErrors.email.includes('verify') || 
            loginErrors.email.includes('verification') ||
            loginErrors.email.includes('email address')
        ));

    return (
        <GuestLayout>
            <Head title="Login" />
            
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#008ACC]/10 via-white to-[#00BBAA]/10">
                <div className="absolute inset-0 bg-gradient-to-r from-[#002C54]/10 to-[#004477]/10"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-bold text-[#002C54] mb-6">
                            Welcome
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#008ACC] to-[#005C99]">
                                Back
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-[#004477]/70 max-w-3xl mx-auto mb-10">
                            Sign in to your account to access your dashboard and manage your profile. 
                            Get back to connecting with trusted professionals.
                        </p>
                        
                        <div className="flex items-center justify-center gap-8 text-sm text-[#004477]/70">
                            <div className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-[#33CC88]" />
                                <span>Secure login</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <User className="h-5 w-5 text-[#008ACC]" />
                                <span>Access dashboard</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Lock className="h-5 w-5 text-[#00BBAA]" />
                                <span>Protected account</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Login Form Section */}
            <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-20">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#008ACC] to-[#005C99] rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Shield className="h-8 w-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-[#002C54] mb-2">
                            Sign in to your account
                        </h2>
                        <p className="text-[#004477]/70">
                            Access your dashboard and manage your profile
                        </p>
                    </div>

                            {status && (
                        <div className="mb-6 p-4 bg-[#33CC88]/10 border border-[#33CC88]/20 rounded-xl">
                            <div className="flex items-center">
                                <Shield className="h-5 w-5 text-[#33CC88] mr-3" />
                                <span className="text-[#002C54] font-medium">{status}</span>
                            </div>
                        </div>
                            )}

                            {/* Verification Error Alert */}
                            {hasVerificationError && (
                        <div className="mb-6 p-4 bg-[#E6CC00]/10 border border-[#E6CC00]/20 rounded-xl">
                            <div className="flex items-start">
                                <AlertCircle className="h-5 w-5 text-[#E6CC00] mr-3 mt-0.5" />
                                <div className="flex-1">
                                    <p className="font-semibold text-[#002C54] mb-2">Account Verification Required</p>
                                    <p className="text-sm text-[#004477]/70 mb-3">
                                                {errors?.verification || loginErrors?.email}
                                            </p>
                                    <button
                                                onClick={() => router.visit(route('verification.notice'))}
                                        className="px-4 py-2 bg-[#E6CC00]/20 text-[#002C54] rounded-lg hover:bg-[#E6CC00]/30 transition-colors text-sm font-medium"
                                            >
                                                Go to Verification Page
                                    </button>
                                </div>
                            </div>
                                        </div>
                            )}

                            <form onSubmit={submit} className="space-y-6">
                                <div>
                            <label htmlFor="email" className="block text-sm font-medium text-[#002C54] mb-3">Email Address</label>
                                    <div className="relative">
                                <User className="absolute left-4 top-4 h-5 w-5 text-[#004477]/50" />
                                <input
                                            id="email"
                                            type="email"
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="email@example.com"
                                    className="block w-full rounded-xl border border-[#005C99]/20 bg-white px-3 py-2 pl-12 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                        />
                                    </div>
                                    <InputError message={loginErrors.email} />
                                </div>

                                <div>
                            <label htmlFor="password" className="block text-sm font-medium text-[#002C54] mb-3">Password</label>
                                    <div className="relative">
                                <Lock className="absolute left-4 top-4 h-5 w-5 text-[#004477]/50" />
                                <input
                                            id="password"
                                            type="password"
                                            required
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Password"
                                    className="block w-full rounded-xl border border-[#005C99]/20 bg-white px-3 py-2 pl-12 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                        />
                                    </div>
                                    <InputError message={loginErrors.password} />
                                </div>

                                <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <input
                                            id="remember"
                                    type="checkbox"
                                            checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="w-4 h-4 text-[#008ACC] border-[#005C99]/20 rounded focus:ring-[#FFCC00]"
                                        />
                                <label htmlFor="remember" className="text-sm text-[#004477]/70 font-medium">
                                            Remember me
                                </label>
                                    </div>

                                    {canResetPassword && (
                                <Link href={route('password.request')} className="text-sm text-[#008ACC] hover:text-[#005C99] font-medium">
                                            Forgot password?
                                </Link>
                                    )}
                                </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full px-8 py-4 bg-gradient-to-r from-[#FFCC00] to-[#FFB300] text-[#002C54] rounded-xl hover:from-[#FFB300] hover:to-[#FF9900] focus:outline-none focus:ring-4 focus:ring-[#FFCC00]/50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                        >
                            {processing && <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />}
                                    Sign in
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </button>
                            </form>

                    <div className="mt-8 text-center">
                        <p className="text-[#004477]/70">
                                    Don't have an account?{' '}
                            <Link href={route('register')} className="font-semibold text-[#008ACC] hover:text-[#005C99] transition-colors">
                                        Sign up
                            </Link>
                                </p>
                            </div>

                            {/* Verification Recovery Section */}
                    <div className="mt-8 pt-8 border-t border-[#005C99]/10">
                                <div className="text-center">
                            <button
                                        onClick={() => setShowVerificationRecovery(!showVerificationRecovery)}
                                className="text-[#008ACC] hover:text-[#005C99] font-medium text-sm flex items-center mx-auto"
                                    >
                                        <AlertCircle className="h-4 w-4 mr-2" />
                                        Can't login? Need verification help?
                            </button>
                                </div>

                                {showVerificationRecovery && (
                            <div className="mt-6 p-6 bg-[#008ACC]/10 border border-[#008ACC]/20 rounded-xl">
                                <h3 className="text-lg font-semibold text-[#002C54] mb-3">
                                            Verification Recovery
                                        </h3>
                                <p className="text-sm text-[#004477]/70 mb-6">
                                            If you haven't received verification emails or SMS, enter your email below to resend them.
                                        </p>

                                <div className="space-y-4">
                                            <div>
                                        <label htmlFor="recovery-email" className="block text-sm font-medium text-[#002C54] mb-2">
                                                    Email Address
                                        </label>
                                        <input
                                                    id="recovery-email"
                                                    type="email"
                                                    value={verificationData.email}
                                                    onChange={(e) => setVerificationData('email', e.target.value)}
                                                    placeholder="Enter your email"
                                            className="block w-full rounded-xl border border-[#005C99]/20 bg-white px-3 py-2 text-sm text-[#002C54] placeholder-[#004477]/50 focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-transparent transition"
                                                />
                                                <InputError message={verificationErrors.email} />
                                            </div>

                                    <div className="flex gap-3">
                                        <button
                                                    onClick={handleResendEmail}
                                                    disabled={processingVerification || isResendingEmail || !verificationData.email}
                                            className="flex-1 px-4 py-3 bg-[#008ACC] text-white rounded-lg hover:bg-[#005C99] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-sm font-medium"
                                                >
                                                    {isResendingEmail ? (
                                                        <>
                                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                            Sending...
                                                        </>
                                                    ) : (
                                                        <>
                                                    <Mail className="h-4 w-4 mr-2" />
                                                            Resend Email
                                                        </>
                                                    )}
                                        </button>

                                        <button
                                                    onClick={handleResendPhone}
                                                    disabled={processingVerification || isResendingPhone || !verificationData.email}
                                            className="flex-1 px-4 py-3 bg-[#33CC88] text-white rounded-lg hover:bg-[#66CC66] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-sm font-medium"
                                                >
                                                    {isResendingPhone ? (
                                                        <>
                                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                            Sending...
                                                        </>
                                                    ) : (
                                                        <>
                                                    <Phone className="h-4 w-4 mr-2" />
                                                            Resend SMS
                                                        </>
                                                    )}
                                        </button>
                                            </div>

                                            {(emailResendSuccess || phoneResendSuccess) && (
                                        <div className="p-3 bg-[#33CC88]/10 border border-[#33CC88]/20 rounded-lg">
                                            <p className="text-sm text-[#002C54] font-medium">
                                                    {emailResendSuccess && "Email verification sent! Check your inbox."}
                                                    {phoneResendSuccess && "SMS verification sent! Check your messages."}
                                            </p>
                                                </div>
                                            )}

                                    <div className="text-xs text-[#008ACC] space-y-1">
                                                <p>• Check your spam/junk folder for emails</p>
                                                <p>• Make sure your email and phone are correct</p>
                                                <p>• Contact support if you continue having issues</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                </div>
            </div>
        </GuestLayout>
    );
}
