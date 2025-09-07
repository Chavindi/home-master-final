<?php

// Simple authentication status checker
session_start();

// Bootstrap Laravel to check auth status
require_once '../vendor/autoload.php';
$app = require_once '../bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

?>
<!DOCTYPE html>
<html>
<head>
    <title>Authentication Status</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .status { padding: 10px; margin: 10px 0; border-radius: 4px; }
        .success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .info { background: #cce8ff; color: #004085; border: 1px solid #b3d7ff; }
    </style>
</head>
<body>
    <h1>Authentication Status</h1>
    
    <?php
    use Illuminate\Support\Facades\Auth;
    use App\Models\Job;
    
    if (Auth::check()) {
        $user = Auth::user();
        echo "<div class='status success'>";
        echo "<strong>✅ Logged in successfully!</strong><br>";
        echo "User ID: {$user->id}<br>";
        echo "Name: {$user->name}<br>";
        echo "Email: {$user->email}<br>";
        echo "Role: {$user->role->name}<br>";
        echo "</div>";
        
        // Check if user can edit job 1
        $job = Job::find(1);
        if ($job) {
            echo "<div class='status info'>";
            echo "<strong>Job Information:</strong><br>";
            echo "Job ID: {$job->id}<br>";
            echo "Job Title: {$job->title}<br>";
            echo "Job Owner ID: {$job->customer_id}<br>";
            echo "</div>";
            
            if ($job->customer_id == $user->id) {
                echo "<div class='status success'>";
                echo "<strong>✅ You can edit this job!</strong><br>";
                echo "<a href='/jobs/1/edit'>Go to Edit Job</a>";
                echo "</div>";
            } else {
                echo "<div class='status error'>";
                echo "<strong>❌ You cannot edit this job</strong><br>";
                echo "This job belongs to user ID {$job->customer_id}, but you are user ID {$user->id}";
                echo "</div>";
            }
        }
    } else {
        echo "<div class='status error'>";
        echo "<strong>❌ Not logged in</strong><br>";
        echo "Please <a href='/login'>log in</a> first";
        echo "</div>";
    }
    ?>
    
    <div style="margin-top: 20px;">
        <h3>Quick Links:</h3>
        <ul>
            <li><a href="/login">Login</a></li>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/jobs/1">View Job 1</a></li>
            <li><a href="/jobs/1/edit">Edit Job 1</a></li>
        </ul>
    </div>
</body>
</html>
