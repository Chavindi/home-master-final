<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Services\PaymentService;
use App\Services\SMSService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    protected $paymentService;
    protected $smsService;

    public function __construct(PaymentService $paymentService, SMSService $smsService)
    {
        $this->paymentService = $paymentService;
        $this->smsService = $smsService;
    }

    public function createPaymentIntent(Request $request, Booking $booking)
    {
        // Check if user has access to this booking
        if ($booking->customer_id !== Auth::id()) {
            abort(403);
        }

        // Check if payment already exists
        if ($booking->payment()->exists()) {
            return response()->json([
                'success' => false,
                'error' => 'Payment already exists for this booking'
            ], 400);
        }

        $result = $this->paymentService->createPaymentIntent($booking, $request->payment_method ?? 'stripe');

        if ($result['success']) {
            return response()->json([
                'success' => true,
                'client_secret' => $result['client_secret'],
                'payment_id' => $result['payment_id'],
            ]);
        }

        return response()->json([
            'success' => false,
            'error' => $result['error']
        ], 500);
    }

    public function confirmPayment(Request $request)
    {
        $request->validate([
            'payment_intent_id' => 'required|string',
        ]);

        $result = $this->paymentService->confirmPayment($request->payment_intent_id);

        if ($result['success']) {
            $payment = $result['payment'];
            $booking = $payment->booking;

            // Send SMS notifications
            $this->smsService->sendBookingConfirmation($booking->customer->phone, [
                'job_title' => $booking->job->title,
                'scheduled_date' => $booking->scheduled_at->format('M d, Y H:i'),
                'amount' => $booking->agreed_amount,
                'laborer_name' => $booking->laborer->name,
                'laborer_phone' => $booking->laborer->phone,
            ]);

            $this->smsService->sendBookingConfirmation($booking->laborer->phone, [
                'job_title' => $booking->job->title,
                'scheduled_date' => $booking->scheduled_at->format('M d, Y H:i'),
                'amount' => $booking->agreed_amount,
                'laborer_name' => $booking->customer->name,
                'laborer_phone' => $booking->customer->phone,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Payment confirmed successfully',
                'payment' => $payment,
            ]);
        }

        return response()->json([
            'success' => false,
            'error' => $result['error']
        ], 400);
    }

    public function processCashOnDelivery(Request $request, Booking $booking)
    {
        // Check if user has access to this booking
        if ($booking->customer_id !== Auth::id()) {
            abort(403);
        }

        $result = $this->paymentService->processCashOnDelivery($booking);

        if ($result['success']) {
            $payment = $result['payment'];

            // Send SMS notifications
            $this->smsService->sendBookingConfirmation($booking->customer->phone, [
                'job_title' => $booking->job->title,
                'scheduled_date' => $booking->scheduled_at->format('M d, Y H:i'),
                'amount' => $booking->agreed_amount,
                'laborer_name' => $booking->laborer->name,
                'laborer_phone' => $booking->laborer->phone,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Cash on delivery payment processed',
                'payment' => $payment,
            ]);
        }

        return response()->json([
            'success' => false,
            'error' => 'Failed to process cash on delivery payment'
        ], 500);
    }

    public function refundPayment(Request $request, Payment $payment)
    {
        // Check if user has access to this payment
        $booking = $payment->booking;
        if ($booking->customer_id !== Auth::id() && $booking->laborer_id !== Auth::id()) {
            abort(403);
        }

        $amount = $request->input('amount');
        $result = $this->paymentService->refundPayment($payment, $amount);

        if ($result['success']) {
            return response()->json([
                'success' => true,
                'message' => 'Payment refunded successfully',
                'refund' => $result['refund'],
            ]);
        }

        return response()->json([
            'success' => false,
            'error' => $result['error']
        ], 400);
    }

    public function webhook(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $endpointSecret = config('services.stripe.webhook_secret');

        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload, $sigHeader, $endpointSecret
            );
        } catch (\UnexpectedValueException $e) {
            Log::error('Invalid payload: ' . $e->getMessage());
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            Log::error('Invalid signature: ' . $e->getMessage());
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        // Handle the event
        switch ($event->type) {
            case 'payment_intent.succeeded':
                $paymentIntent = $event->data->object;
                $this->handlePaymentSucceeded($paymentIntent);
                break;
            case 'payment_intent.payment_failed':
                $paymentIntent = $event->data->object;
                $this->handlePaymentFailed($paymentIntent);
                break;
            default:
                Log::info('Received unknown event type ' . $event->type);
        }

        return response()->json(['status' => 'success']);
    }

    private function handlePaymentSucceeded($paymentIntent)
    {
        $payment = Payment::where('transaction_id', $paymentIntent->id)->first();
        
        if ($payment) {
            $payment->update([
                'status' => 'completed',
                'paid_at' => now(),
                'payment_details' => array_merge($payment->payment_details ?? [], [
                    'webhook_confirmed_at' => now(),
                    'stripe_status' => $paymentIntent->status,
                ]),
            ]);

            $payment->booking->update(['payment_status' => 'paid']);
        }
    }

    private function handlePaymentFailed($paymentIntent)
    {
        $payment = Payment::where('transaction_id', $paymentIntent->id)->first();
        
        if ($payment) {
            $payment->update([
                'status' => 'failed',
                'payment_details' => array_merge($payment->payment_details ?? [], [
                    'webhook_failed_at' => now(),
                    'stripe_status' => $paymentIntent->status,
                    'failure_reason' => $paymentIntent->last_payment_error->message ?? 'Unknown error',
                ]),
            ]);
        }
    }
}
