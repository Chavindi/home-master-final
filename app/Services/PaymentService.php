<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Payment;
use Stripe\Stripe;
use Stripe\PaymentIntent;
use Stripe\Exception\ApiErrorException;
use Illuminate\Support\Facades\Log;

class PaymentService
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    public function createPaymentIntent(Booking $booking, string $paymentMethod = 'stripe')
    {
        try {
            $paymentIntent = PaymentIntent::create([
                'amount' => $booking->agreed_amount * 100, // Convert to cents
                'currency' => 'usd',
                'metadata' => [
                    'booking_id' => $booking->id,
                    'customer_id' => $booking->customer_id,
                    'laborer_id' => $booking->laborer_id,
                ],
            ]);

            // Create payment record
            $payment = Payment::create([
                'booking_id' => $booking->id,
                'transaction_id' => $paymentIntent->id,
                'amount' => $booking->agreed_amount,
                'currency' => 'USD',
                'payment_method' => $paymentMethod,
                'status' => 'pending',
                'payment_details' => [
                    'client_secret' => $paymentIntent->client_secret,
                    'payment_intent_id' => $paymentIntent->id,
                ],
            ]);

            return [
                'success' => true,
                'client_secret' => $paymentIntent->client_secret,
                'payment_id' => $payment->id,
            ];

        } catch (ApiErrorException $e) {
            Log::error('Stripe payment intent creation failed: ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    public function confirmPayment(string $paymentIntentId)
    {
        try {
            $paymentIntent = PaymentIntent::retrieve($paymentIntentId);
            
            if ($paymentIntent->status === 'succeeded') {
                $payment = Payment::where('transaction_id', $paymentIntentId)->first();
                
                if ($payment) {
                    $payment->update([
                        'status' => 'completed',
                        'paid_at' => now(),
                        'payment_details' => array_merge($payment->payment_details ?? [], [
                            'confirmed_at' => now(),
                            'stripe_status' => $paymentIntent->status,
                        ]),
                    ]);

                    // Update booking status
                    $payment->booking->update(['payment_status' => 'paid']);

                    return [
                        'success' => true,
                        'payment' => $payment,
                    ];
                }
            }

            return [
                'success' => false,
                'error' => 'Payment not confirmed',
            ];

        } catch (ApiErrorException $e) {
            Log::error('Stripe payment confirmation failed: ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    public function processCashOnDelivery(Booking $booking)
    {
        $payment = Payment::create([
            'booking_id' => $booking->id,
            'transaction_id' => 'COD_' . uniqid(),
            'amount' => $booking->agreed_amount,
            'currency' => 'USD',
            'payment_method' => 'cod',
            'status' => 'pending',
            'payment_details' => [
                'method' => 'cash_on_delivery',
                'created_at' => now(),
            ],
        ]);

        return [
            'success' => true,
            'payment' => $payment,
        ];
    }

    public function refundPayment(Payment $payment, float $amount = null)
    {
        try {
            if ($payment->payment_method === 'stripe') {
                $refundAmount = $amount ? $amount * 100 : $payment->amount * 100;
                
                $refund = \Stripe\Refund::create([
                    'payment_intent' => $payment->transaction_id,
                    'amount' => $refundAmount,
                ]);

                $payment->update([
                    'status' => 'refunded',
                    'payment_details' => array_merge($payment->payment_details ?? [], [
                        'refund_id' => $refund->id,
                        'refunded_at' => now(),
                        'refund_amount' => $refundAmount / 100,
                    ]),
                ]);

                return [
                    'success' => true,
                    'refund' => $refund,
                ];
            }

            return [
                'success' => false,
                'error' => 'Refund not supported for this payment method',
            ];

        } catch (ApiErrorException $e) {
            Log::error('Stripe refund failed: ' . $e->getMessage());
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }
}
