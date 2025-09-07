import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CreditCard, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';

interface PaymentFormProps {
    booking: {
        id: number;
        agreed_amount: number;
        job: {
            title: string;
        };
    };
    onSuccess: (payment: any) => void;
    onError: (error: string) => void;
}

export default function PaymentForm({ booking, onSuccess, onError }: PaymentFormProps) {
    const [paymentMethod, setPaymentMethod] = useState('stripe');
    const [isLoading, setIsLoading] = useState(false);
    const [clientSecret, setClientSecret] = useState('');
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending');
    const [error, setError] = useState('');

    const handlePaymentMethodChange = (value: string) => {
        setPaymentMethod(value);
        setError('');
    };

    const createPaymentIntent = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`/api/bookings/${booking.id}/payment-intent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    payment_method: paymentMethod,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setClientSecret(data.client_secret);
                setPaymentStatus('processing');
            } else {
                setError(data.error || 'Failed to create payment intent');
                setPaymentStatus('failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            setPaymentStatus('failed');
        } finally {
            setIsLoading(false);
        }
    };

    const processCashOnDelivery = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`/api/bookings/${booking.id}/cod-payment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            const data = await response.json();

            if (data.success) {
                setPaymentStatus('success');
                onSuccess(data.payment);
            } else {
                setError(data.error || 'Failed to process cash on delivery');
                setPaymentStatus('failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            setPaymentStatus('failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleStripePayment = async () => {
        if (!clientSecret) {
            await createPaymentIntent();
            return;
        }

        // This would integrate with Stripe Elements
        // For now, we'll simulate a successful payment
        setPaymentStatus('processing');
        
        setTimeout(() => {
            setPaymentStatus('success');
            onSuccess({ id: 'stripe_payment_' + Date.now() });
        }, 2000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (paymentMethod === 'cod') {
            await processCashOnDelivery();
        } else {
            await handleStripePayment();
        }
    };

    const resetForm = () => {
        setPaymentMethod('stripe');
        setClientSecret('');
        setPaymentStatus('pending');
        setError('');
    };

    if (paymentStatus === 'success') {
        return (
            <Card className="border-green-200 bg-green-50">
                <CardContent className="p-6 text-center">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                        Payment Successful!
                    </h3>
                    <p className="text-green-600 mb-4">
                        Your payment has been processed successfully. You will receive a confirmation shortly.
                    </p>
                    <Button onClick={resetForm} variant="outline">
                        Make Another Payment
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Details
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Booking Summary */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Booking Summary</h4>
                        <div className="text-sm text-gray-600">
                            <p><strong>Job:</strong> {booking.job.title}</p>
                            <p><strong>Amount:</strong> ${booking.agreed_amount}</p>
                        </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="payment-method">Payment Method</Label>
                        <Select value={paymentMethod} onValueChange={handlePaymentMethodChange}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select payment method" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="stripe">Credit/Debit Card</SelectItem>
                                <SelectItem value="cod">Cash on Delivery</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Stripe Payment Form */}
                    {paymentMethod === 'stripe' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="card-number">Card Number</Label>
                                <Input
                                    id="card-number"
                                    placeholder="1234 5678 9012 3456"
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="expiry">Expiry Date</Label>
                                    <Input
                                        id="expiry"
                                        placeholder="MM/YY"
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cvc">CVC</Label>
                                    <Input
                                        id="cvc"
                                        placeholder="123"
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Cash on Delivery Info */}
                    {paymentMethod === 'cod' && (
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Payment will be collected in cash when the service is completed. 
                                No upfront payment required.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Error Display */}
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <DollarSign className="h-4 w-4 mr-2" />
                                {paymentMethod === 'cod' ? 'Confirm Cash on Delivery' : 'Pay Now'}
                            </>
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
