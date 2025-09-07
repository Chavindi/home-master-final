<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Verify Your Email - Home Master</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #ffffff;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
        }
        .title {
            font-size: 20px;
            color: #1f2937;
            margin-bottom: 20px;
        }
        .content {
            margin-bottom: 30px;
        }
        .button {
            display: inline-block;
            background-color: #2563eb;
            color: #ffffff;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 20px 0;
        }
        .button:hover {
            background-color: #1d4ed8;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
        }
        .warning {
            background-color: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 5px;
            padding: 15px;
            margin: 20px 0;
            color: #92400e;
        }
        .info-box {
            background-color: #dbeafe;
            border: 1px solid #3b82f6;
            border-radius: 5px;
            padding: 15px;
            margin: 20px 0;
            color: #1e40af;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🏠 Home Master</div>
            <div class="title">Step 1: Verify Your Email Address</div>
        </div>
        
        <div class="content">
            <p>Hello <strong>{{ $user->name }}</strong>,</p>
            
            <p>Great! You've successfully registered with Home Master. To complete your account setup, you need to verify both your email and phone number.</p>
            
            <div class="info-box">
                <strong>📧 Step 1:</strong> Verify your email address (this email)<br>
                <strong>📱 Step 2:</strong> Verify your phone number (check your SMS)
            </div>
            
            <p>Let's start with your email verification. Click the button below to verify your email address:</p>
            
            <div style="text-align: center;">
                <a href="{{ $verificationUrl }}" class="button">✅ Verify Email Address</a>
            </div>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #2563eb;">{{ $verificationUrl }}</p>
            
            <div class="warning">
                <strong>⚠️ Important:</strong> This verification link will expire in 24 hours. If you don't verify your email within this time, you'll need to request a new one.
            </div>
            
            <h3>What happens next?</h3>
            <ol>
                <li><strong>Click the button above</strong> to verify your email</li>
                <li><strong>Check your SMS</strong> for a phone verification link</li>
                <li><strong>Click the SMS link</strong> to verify your phone</li>
                <li><strong>You're all set!</strong> Start using Home Master</li>
            </ol>
            
            <p>After completing both verifications, you'll be automatically logged in and can start using Home Master to:</p>
            <ul>
                <li>Post jobs and find skilled laborers</li>
                <li>Browse available work opportunities</li>
                <li>Connect with customers and laborers</li>
                <li>Manage your bookings and payments</li>
            </ul>
        </div>
        
        <div class="footer">
            <p>If you didn't create an account with Home Master, you can safely ignore this email.</p>
            <p>Need help? Contact us at support@homemaster.com</p>
            <p>© {{ date('Y') }} Home Master. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
