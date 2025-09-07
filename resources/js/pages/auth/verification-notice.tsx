import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Mail, Phone, CheckCircle, AlertCircle, RefreshCw, Shield } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';

interface VerificationNoticeProps {
    user_id: string;
    email: string;
    phone: string;
    email_verified: boolean;
    phone_verified: boolean;
    is_authenticated: boolean;
    verification_complete: boolean;
    status?: string;
    errors?: any;
}

export default function VerificationNotice({ 
    user_id, 
    email, 
    phone, 
    email_verified, 
    phone_verified, 
    is_authenticated,
    verification_complete,
    status,
    errors 
}: VerificationNoticeProps) {
    console.log('VerificationNotice props:', { user_id, email, phone, email_verified, phone_verified, is_authenticated, verification_complete, status, errors });
    const [isResendingEmail, setIsResendingEmail] = useState(false);
    const [isResendingPhone, setIsResendingPhone] = useState(false);
    const [emailResendSuccess, setEmailResendSuccess] = useState(false);
    const [phoneResendSuccess, setPhoneResendSuccess] = useState(false);
    const [emailOTP, setEmailOTP] = useState('');
    const [phoneOTP, setPhoneOTP] = useState('');
    const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
    const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);

    const handleSendEmailOTP = () => {
        if (!email) {
            console.error('Email is empty or undefined!');
            return;
        }
        
        setIsResendingEmail(true);
        setEmailResendSuccess(false);

        router.post(route('verification.send.email.otp'), {
            email: email
        }, {
            onSuccess: () => {
                setEmailResendSuccess(true);
                setTimeout(() => setEmailResendSuccess(false), 5000);
                setIsResendingEmail(false);
            },
            onError: (errors) => {
                console.error('Send email OTP error:', errors);
                setIsResendingEmail(false);
            },
        });
    };

    const handleVerifyEmailOTP = () => {
        if (!email || !emailOTP || emailOTP.length !== 6) {
            return;
        }
        
        setIsVerifyingEmail(true);

        router.post(route('verification.verify.email.otp'), {
            email: email,
            otp: emailOTP
        }, {
            onSuccess: () => {
                setIsVerifyingEmail(false);
                setEmailOTP('');
            },
            onError: (errors) => {
                console.error('Verify email OTP error:', errors);
                setIsVerifyingEmail(false);
            },
        });
    };

    const handleSendPhoneOTP = () => {
        if (!email) {
            console.error('Email is empty or undefined!');
            return;
        }
        
        setIsResendingPhone(true);
        setPhoneResendSuccess(false);

        router.post(route('verification.send.phone.otp'), {
            email: email
        }, {
            onSuccess: () => {
                setPhoneResendSuccess(true);
                setTimeout(() => setPhoneResendSuccess(false), 5000);
                setIsResendingPhone(false);
            },
            onError: (errors) => {
                console.error('Send phone OTP error:', errors);
                setIsResendingPhone(false);
            },
        });
    };

    const handleVerifyPhoneOTP = () => {
        if (!email || !phoneOTP || phoneOTP.length !== 6) {
            return;
        }
        
        setIsVerifyingPhone(true);

        router.post(route('verification.verify.phone.otp'), {
            email: email,
            otp: phoneOTP
        }, {
            onSuccess: () => {
                setIsVerifyingPhone(false);
                setPhoneOTP('');
            },
            onError: (errors) => {
                console.error('Verify phone OTP error:', errors);
                setIsVerifyingPhone(false);
            },
        });
    };

    // Determine what needs verification
    const needsEmailVerification = !email_verified;
    const needsPhoneVerification = !phone_verified;
    const needsBothVerifications = needsEmailVerification && needsPhoneVerification;

    return (
        <AuthLayout title="Verify Your Account" description="Complete verification to access all features">
            <Head title="Verify Your Account" />
            
            {/* Status Message */}
            {status && (
                <div className="status-completed border rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">{status}</span>
                    </div>
                </div>
            )}

            {/* Error Messages */}
            {errors && Object.keys(errors).length > 0 && (
                <div className="status-error border rounded-lg p-4 mb-6">
                    {Object.entries(errors).map(([field, message]) => (
                        <div key={field} className="flex items-center gap-2 mb-2">
                            <AlertCircle className="h-4 w-4" />
                            <span className="text-sm">{message as string}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Email Verification */}
            <Card className={email_verified ? 'border-[#33CC88]/20 bg-[#33CC88]/5' : 'border-[#FFCC00]/10'}>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                email_verified ? 'bg-[#33CC88]/10' : 'bg-[#008ACC]/10'
                            }`}>
                                {email_verified ? (
                                    <CheckCircle className="h-4 w-4 text-[#33CC88]" />
                                ) : (
                                    <Mail className="h-4 w-4 text-[#008ACC]" />
                                )}
                            </div>
                            <div>
                                <CardTitle className={`text-base ${email_verified ? 'text-[#33CC88]' : 'text-[#002C54]'}`}>
                                    Email Verification
                                </CardTitle>
                                <CardDescription className={email_verified ? 'text-[#33CC88]/70' : 'text-[#004477]/70'}>
                                    {email_verified ? '✓ Verified' : email}
                                </CardDescription>
                            </div>
                        </div>
                        {email_verified && (
                            <CheckCircle className="h-5 w-5 text-[#33CC88]" />
                        )}
                    </div>
                </CardHeader>
                {!email_verified && (
                    <CardContent className="pt-0">
                        <div className="space-y-4">
                            <p className="text-sm text-[#004477]/70">
                                Enter the 6-digit code sent to your email address.
                            </p>
                            
                            <div className="space-y-3">
                                <div className="flex gap-2">
                                    <Input
                                        type="text"
                                        placeholder="000000"
                                        value={emailOTP}
                                        onChange={(e) => setEmailOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        maxLength={6}
                                        className="text-center text-lg tracking-widest font-mono"
                                    />
                                    <Button 
                                        onClick={handleVerifyEmailOTP}
                                        disabled={isVerifyingEmail || emailOTP.length !== 6}
                                        size="sm"
                                        className="bg-[#008ACC] hover:bg-[#005C99] text-white"
                                    >
                                        {isVerifyingEmail ? (
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                        ) : (
                                            'Verify'
                                        )}
                                    </Button>
                                </div>
                                
                                <Button 
                                    onClick={handleSendEmailOTP}
                                    disabled={isResendingEmail}
                                    variant="outline"
                                    size="sm"
                                    className="w-full border-[#E6CC00]/20 hover:bg-[#008ACC]/10"
                                >
                                    {isResendingEmail ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="h-4 w-4 mr-2" />
                                            Send OTP Code
                                        </>
                                    )}
                                </Button>
                                
                                {emailResendSuccess && (
                                    <div className="text-sm text-[#33CC88] font-medium text-center">
                                        OTP code sent successfully!
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Phone Verification */}
            <Card className={`mt-4 ${phone_verified ? 'border-[#33CC88]/20 bg-[#33CC88]/5' : 'border-[#FFCC00]/10'}`}>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                phone_verified ? 'bg-[#33CC88]/10' : 'bg-[#008ACC]/10'
                            }`}>
                                {phone_verified ? (
                                    <CheckCircle className="h-4 w-4 text-[#33CC88]" />
                                ) : (
                                    <Phone className="h-4 w-4 text-[#008ACC]" />
                                )}
                            </div>
                            <div>
                                <CardTitle className={`text-base ${phone_verified ? 'text-[#33CC88]' : 'text-[#002C54]'}`}>
                                    Phone Verification
                                </CardTitle>
                                <CardDescription className={phone_verified ? 'text-[#33CC88]/70' : 'text-[#004477]/70'}>
                                    {phone_verified ? '✓ Verified' : phone}
                                </CardDescription>
                            </div>
                        </div>
                        {phone_verified && (
                            <CheckCircle className="h-5 w-5 text-[#33CC88]" />
                        )}
                    </div>
                </CardHeader>
                {!phone_verified && (
                    <CardContent className="pt-0">
                        <div className="space-y-4">
                            <p className="text-sm text-[#004477]/70">
                                Enter the 6-digit code sent to your phone number.
                            </p>
                            
                            <div className="space-y-3">
                                <div className="flex gap-2">
                                    <Input
                                        type="text"
                                        placeholder="000000"
                                        value={phoneOTP}
                                        onChange={(e) => setPhoneOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        maxLength={6}
                                        className="text-center text-lg tracking-widest font-mono"
                                    />
                                    <Button 
                                        onClick={handleVerifyPhoneOTP}
                                        disabled={isVerifyingPhone || phoneOTP.length !== 6}
                                        size="sm"
                                        className="bg-[#008ACC] hover:bg-[#005C99] text-white"
                                    >
                                        {isVerifyingPhone ? (
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                        ) : (
                                            'Verify'
                                        )}
                                    </Button>
                                </div>
                                
                                <Button 
                                    onClick={handleSendPhoneOTP}
                                    disabled={isResendingPhone}
                                    variant="outline"
                                    size="sm"
                                    className="w-full border-[#E6CC00]/20 hover:bg-[#008ACC]/10"
                                >
                                    {isResendingPhone ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Phone className="h-4 w-4 mr-2" />
                                            Send OTP Code
                                        </>
                                    )}
                                </Button>
                                
                                {phoneResendSuccess && (
                                    <div className="text-sm text-[#33CC88] font-medium text-center">
                                        OTP code sent successfully!
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>

            {/* Help Section */}
            <Card className="mt-4 border-[#FFCC00]/10">
                <CardHeader>
                    <CardTitle className="text-base text-[#002C54]">Need Help?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="text-sm text-[#004477]/70 space-y-2">
                        <p>• Check your spam/junk folder for OTP emails</p>
                        <p>• OTP codes expire in 10 minutes</p>
                        <p>• Make sure your email and phone are correct</p>
                        <p>• You can request a new code if the current one expires</p>
                        <p>• Contact support if you continue having issues</p>
                    </div>
                    <div className="text-center pt-2 border-t border-[#FFCC00]/10">
                        <p className="text-sm text-[#004477]/70">
                            Contact: <a href="mailto:support@homemaster.com" className="text-[#008ACC] hover:text-[#005C99] font-medium">
                                support@homemaster.com
                            </a>
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Development Info */}
            {process.env.NODE_ENV === 'development' && (
                <div className="status-pending border rounded-lg p-4 mt-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                        <div className="text-sm">
                            <p className="font-medium mb-1">Development Mode:</p>
                            <p>Check Home Master logs for OTP codes:</p>
                            <p className="font-mono text-xs mt-1">storage/logs/laravel.log</p>
                        </div>
                    </div>
                </div>
            )}
        </AuthLayout>
    );
}
