<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Job;
use App\Models\Bid;
use App\Models\Booking;
use App\Models\Review;
use App\Models\Payment;
use App\Models\Notification;
use App\Models\ServiceArea;
use App\Models\LaborerProfile;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class TestDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();

        // Get roles
        $adminRole = Role::where('name', 'admin')->first();
        $customerRole = Role::where('name', 'customer')->first();
        $laborerRole = Role::where('name', 'laborer')->first();

        echo "Creating test users with specific credentials...\n";

        // Create specific test users with known credentials
        $testUsers = [
            // Admin users
            [
                'name' => 'Admin User',
                'email' => 'admin@test.com',
                'password' => 'admin123',
                'role' => 'admin',
                'phone' => '+1-555-0001',
                'address' => '123 Admin Street, New York, NY 10001',
                'latitude' => 40.7128,
                'longitude' => -74.0060,
            ],
            [
                'name' => 'System Administrator',
                'email' => 'system@test.com',
                'password' => 'system123',
                'role' => 'admin',
                'phone' => '+1-555-0002',
                'address' => '456 Admin Avenue, New York, NY 10002',
                'latitude' => 40.7589,
                'longitude' => -73.9851,
            ],

            // Customer users
            [
                'name' => 'John Customer',
                'email' => 'customer@test.com',
                'password' => 'customer123',
                'role' => 'customer',
                'phone' => '+1-555-1001',
                'address' => '789 Customer Lane, Brooklyn, NY 11201',
                'latitude' => 40.6782,
                'longitude' => -73.9442,
            ],
            [
                'name' => 'Sarah Homeowner',
                'email' => 'sarah@test.com',
                'password' => 'sarah123',
                'role' => 'customer',
                'phone' => '+1-555-1002',
                'address' => '321 Home Street, Queens, NY 11375',
                'latitude' => 40.7282,
                'longitude' => -73.7949,
            ],
            [
                'name' => 'Mike Property',
                'email' => 'mike@test.com',
                'password' => 'mike123',
                'role' => 'customer',
                'phone' => '+1-555-1003',
                'address' => '654 Property Road, Manhattan, NY 10003',
                'latitude' => 40.7505,
                'longitude' => -73.9934,
            ],

            // Laborer users
            [
                'name' => 'Alex Plumber',
                'email' => 'plumber@test.com',
                'password' => 'plumber123',
                'role' => 'laborer',
                'phone' => '+1-555-2001',
                'address' => '147 Service Street, Bronx, NY 10451',
                'latitude' => 40.8448,
                'longitude' => -73.8648,
                'skills' => ['Plumbing', 'Repairs', 'Installation'],
                'hourly_rate' => 45.00,
                'experience_years' => 8,
            ],
            [
                'name' => 'Maria Electrician',
                'email' => 'electrician@test.com',
                'password' => 'electrician123',
                'role' => 'laborer',
                'phone' => '+1-555-2002',
                'address' => '258 Electric Avenue, Staten Island, NY 10301',
                'latitude' => 40.6415,
                'longitude' => -74.0776,
                'skills' => ['Electrical', 'Installation', 'Repairs'],
                'hourly_rate' => 55.00,
                'experience_years' => 12,
            ],
            [
                'name' => 'Carlos Handyman',
                'email' => 'handyman@test.com',
                'password' => 'handyman123',
                'role' => 'laborer',
                'phone' => '+1-555-2003',
                'address' => '369 Fix Street, Brooklyn, NY 11215',
                'latitude' => 40.6501,
                'longitude' => -73.9497,
                'skills' => ['Carpentry', 'Painting', 'Repairs', 'Maintenance'],
                'hourly_rate' => 35.00,
                'experience_years' => 6,
            ],
            [
                'name' => 'Lisa Cleaner',
                'email' => 'cleaner@test.com',
                'password' => 'cleaner123',
                'role' => 'laborer',
                'phone' => '+1-555-2004',
                'address' => '741 Clean Lane, Manhattan, NY 10016',
                'latitude' => 40.7505,
                'longitude' => -73.9934,
                'skills' => ['Cleaning', 'Maintenance', 'Organization'],
                'hourly_rate' => 25.00,
                'experience_years' => 4,
            ],
            [
                'name' => 'David Painter',
                'email' => 'painter@test.com',
                'password' => 'painter123',
                'role' => 'laborer',
                'phone' => '+1-555-2005',
                'address' => '852 Paint Road, Queens, NY 11368',
                'latitude' => 40.7282,
                'longitude' => -73.7949,
                'skills' => ['Painting', 'Carpentry', 'Repairs'],
                'hourly_rate' => 40.00,
                'experience_years' => 10,
            ],
        ];

        $createdUsers = [];
        $customers = [];
        $laborers = [];

        foreach ($testUsers as $userData) {
            $role = $userData['role'];
            $roleId = ${$role . 'Role'}->id;

            $user = User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'phone' => $userData['phone'],
                    'password' => Hash::make($userData['password']),
                    'role_id' => $roleId,
                    'email_verified_at' => now(),
                    'phone_verified' => true,
                    'status' => 'active',
                    'address' => $userData['address'],
                    'latitude' => $userData['latitude'],
                    'longitude' => $userData['longitude'],
                ]
            );

            $createdUsers[] = $user;

            if ($role === 'customer') {
                $customers[] = $user;
            } elseif ($role === 'laborer') {
                $laborers[] = $user;

                // Create laborer profile
                LaborerProfile::firstOrCreate(
                    ['user_id' => $user->id],
                    [
                        'skills' => json_encode($userData['skills'] ?? ['General Maintenance']),
                        'hourly_rate' => $userData['hourly_rate'] ?? 30.00,
                        'experience_years' => $userData['experience_years'] ?? 5,
                        'available_for_work' => true,
                        'bio' => "Professional {$userData['name']} with {$userData['experience_years']} years of experience in home services.",
                        'experience_description' => "Experienced professional specializing in " . implode(', ', $userData['skills'] ?? ['General Maintenance']) . ".",
                        'languages' => json_encode(['English']),
                        'gender' => 'other',
                        'date_of_birth' => $faker->date('Y-m-d', '1990-01-01'),
                        'working_hours' => json_encode([
                            'monday' => ['start' => '08:00', 'end' => '18:00'],
                            'tuesday' => ['start' => '08:00', 'end' => '18:00'],
                            'wednesday' => ['start' => '08:00', 'end' => '18:00'],
                            'thursday' => ['start' => '08:00', 'end' => '18:00'],
                            'friday' => ['start' => '08:00', 'end' => '18:00'],
                            'saturday' => ['start' => '09:00', 'end' => '17:00'],
                        ]),
                        'latitude' => $userData['latitude'],
                        'longitude' => $userData['longitude'],
                        'location_name' => $userData['address'],
                        'service_radius' => 15.0,
                    ]
                );

                // Create service areas for laborers
                ServiceArea::firstOrCreate(
                    ['user_id' => $user->id, 'name' => 'Primary Service Area'],
                    [
                        'description' => "Main service area for {$user->name}",
                        'coordinates' => json_encode([
                            'type' => 'Polygon',
                            'coordinates' => [[
                                [$userData['longitude'] - 0.1, $userData['latitude'] - 0.1],
                                [$userData['longitude'] + 0.1, $userData['latitude'] - 0.1],
                                [$userData['longitude'] + 0.1, $userData['latitude'] + 0.1],
                                [$userData['longitude'] - 0.1, $userData['latitude'] + 0.1],
                                [$userData['longitude'] - 0.1, $userData['latitude'] - 0.1]
                            ]]
                        ]),
                        'radius' => 15.0,
                        'hourly_rate' => $userData['hourly_rate'] ?? 30.00,
                        'working_hours' => json_encode([
                            'monday' => ['09:00', '17:00'],
                            'tuesday' => ['09:00', '17:00'],
                            'wednesday' => ['09:00', '17:00'],
                            'thursday' => ['09:00', '17:00'],
                            'friday' => ['09:00', '17:00'],
                        ]),
                        'is_active' => true,
                    ]
                );
            }
        }

        echo "Creating sample jobs...\n";

        // Create sample jobs with realistic data
        $sampleJobs = [
            [
                'title' => 'Fix Leaky Kitchen Faucet',
                'description' => 'Kitchen faucet has been dripping for a week. Need someone to fix the leak and ensure it works properly.',
                'location' => '123 Main Street, Manhattan, NY 10001',
                'latitude' => 40.7128,
                'longitude' => -74.0060,
                'urgency' => 'medium',
                'budget_min' => 80,
                'budget_max' => 150,
                'budget_type' => 'fixed',
                'required_skills' => ['Plumbing', 'Repairs'],
                'status' => 'open',
            ],
            [
                'title' => 'Install New Ceiling Fan',
                'description' => 'Need to install a new ceiling fan in the living room. Fan is already purchased, just need installation.',
                'location' => '456 Oak Avenue, Brooklyn, NY 11201',
                'latitude' => 40.6782,
                'longitude' => -73.9442,
                'urgency' => 'low',
                'budget_min' => 120,
                'budget_max' => 200,
                'budget_type' => 'fixed',
                'required_skills' => ['Electrical', 'Installation'],
                'status' => 'open',
            ],
            [
                'title' => 'Paint Living Room Walls',
                'description' => 'Living room needs a fresh coat of paint. Walls are in good condition, just need painting.',
                'location' => '789 Pine Street, Queens, NY 11375',
                'latitude' => 40.7282,
                'longitude' => -73.7949,
                'urgency' => 'low',
                'budget_min' => 200,
                'budget_max' => 400,
                'budget_type' => 'fixed',
                'required_skills' => ['Painting'],
                'status' => 'open',
            ],
            [
                'title' => 'Deep Clean House',
                'description' => 'Need a thorough deep cleaning of the entire house including kitchen, bathrooms, and living areas.',
                'location' => '321 Elm Road, Bronx, NY 10451',
                'latitude' => 40.8448,
                'longitude' => -73.8648,
                'urgency' => 'medium',
                'budget_min' => 150,
                'budget_max' => 300,
                'budget_type' => 'fixed',
                'required_skills' => ['Cleaning'],
                'status' => 'open',
            ],
            [
                'title' => 'Fix Electrical Outlet',
                'description' => 'Kitchen electrical outlet stopped working. Need someone to diagnose and fix the issue.',
                'location' => '654 Maple Lane, Staten Island, NY 10301',
                'latitude' => 40.6415,
                'longitude' => -74.0776,
                'urgency' => 'high',
                'budget_min' => 100,
                'budget_max' => 180,
                'budget_type' => 'fixed',
                'required_skills' => ['Electrical', 'Repairs'],
                'status' => 'open',
            ],
        ];

        $jobs = [];
        foreach ($sampleJobs as $jobData) {
            $job = Job::create([
                'customer_id' => $faker->randomElement($customers)->id,
                'title' => $jobData['title'],
                'description' => $jobData['description'],
                'location' => $jobData['location'],
                'latitude' => $jobData['latitude'],
                'longitude' => $jobData['longitude'],
                'urgency' => $jobData['urgency'],
                'budget_min' => $jobData['budget_min'],
                'budget_max' => $jobData['budget_max'],
                'budget_type' => $jobData['budget_type'],
                'preferred_date' => $faker->dateTimeBetween('+1 day', '+2 weeks')->format('Y-m-d'),
                'preferred_time' => $faker->time('H:i:s'),
                'required_skills' => $jobData['required_skills'],
                'status' => $jobData['status'],
                'is_featured' => $faker->boolean(20),
            ]);
            $jobs[] = $job;
        }

        echo "Creating sample bids...\n";

        // Create sample bids for the jobs
        foreach ($jobs as $job) {
            if ($job->status === 'open') {
                // Create 2-4 bids per job
                $numBids = $faker->numberBetween(2, 4);
                $selectedLaborers = $faker->randomElements($laborers, $numBids);
                
                foreach ($selectedLaborers as $laborer) {
                    $bidAmount = $faker->numberBetween($job->budget_min, $job->budget_max);
                    
                    Bid::create([
                        'job_id' => $job->id,
                        'laborer_id' => $laborer->id,
                        'amount' => $bidAmount,
                        'amount_type' => $faker->randomElement(['fixed', 'hourly']),
                        'proposal' => "I can help with this {$job->title}. I have experience in " . implode(', ', $job->required_skills) . " and can complete this job efficiently.",
                        'available_from' => $faker->dateTimeBetween('+1 day', '+1 week'),
                        'available_until' => $faker->dateTimeBetween('+1 week', '+2 weeks'),
                        'status' => $faker->randomElement(['pending', 'pending', 'pending']), // Mostly pending for testing
                    ]);
                }
            }
        }

        echo "Creating sample bookings...\n";

        // Create a few completed bookings for testing
        $completedJobs = array_slice($jobs, 0, 2);
        foreach ($completedJobs as $job) {
            $acceptedBid = $job->bids()->first();
            if ($acceptedBid) {
                $acceptedBid->update(['status' => 'accepted']);
                
                $booking = Booking::create([
                    'job_id' => $job->id,
                    'customer_id' => $job->customer_id,
                    'laborer_id' => $acceptedBid->laborer_id,
                    'bid_id' => $acceptedBid->id,
                    'agreed_amount' => $acceptedBid->amount,
                    'scheduled_at' => $faker->dateTimeBetween('-1 week', 'now'),
                    'status' => 'completed',
                    'payment_status' => 'paid',
                    'payment_method' => 'online',
                    'notes' => 'Job completed successfully. Customer was satisfied.',
                ]);

                // Create payment record
                Payment::create([
                    'booking_id' => $booking->id,
                    'amount' => $booking->agreed_amount,
                    'payment_method' => 'stripe',
                    'status' => 'completed',
                    'transaction_id' => 'txn_' . $faker->uuid(),
                    'paid_at' => $booking->scheduled_at,
                ]);

                // Create review
                Review::create([
                    'booking_id' => $booking->id,
                    'reviewer_id' => $booking->customer_id,
                    'reviewed_id' => $booking->laborer_id,
                    'rating' => $faker->numberBetween(4, 5),
                    'comment' => 'Excellent work! Professional and efficient. Would definitely hire again.',
                ]);
            }
        }

        echo "Creating sample notifications...\n";

        // Create sample notifications
        foreach ($createdUsers as $user) {
            $notificationTypes = [
                'New job posted in your area',
                'Your bid has been accepted',
                'New bid received on your job',
                'Booking confirmed for tomorrow',
                'Payment received successfully',
                'Job completed - please leave a review',
            ];

            for ($i = 0; $i < $faker->numberBetween(1, 3); $i++) {
                Notification::create([
                    'user_id' => $user->id,
                    'title' => $faker->randomElement($notificationTypes),
                    'message' => $faker->sentence(),
                    'type' => $faker->randomElement(['job', 'bid', 'booking', 'payment', 'system']),
                    'read_at' => $faker->optional(0.3)->dateTime(),
                ]);
            }
        }

        echo "\n=== TEST DATA CREATED SUCCESSFULLY ===\n\n";
        echo "TEST USER CREDENTIALS:\n";
        echo "=====================\n\n";
        
        echo "ADMIN ACCOUNTS:\n";
        echo "admin@test.com / admin123\n";
        echo "system@test.com / system123\n\n";
        
        echo "CUSTOMER ACCOUNTS:\n";
        echo "customer@test.com / customer123\n";
        echo "sarah@test.com / sarah123\n";
        echo "mike@test.com / mike123\n\n";
        
        echo "LABORER ACCOUNTS:\n";
        echo "plumber@test.com / plumber123\n";
        echo "electrician@test.com / electrician123\n";
        echo "handyman@test.com / handyman123\n";
        echo "cleaner@test.com / cleaner123\n";
        echo "painter@test.com / painter123\n\n";
        
        echo "SAMPLE DATA CREATED:\n";
        echo "- " . count($customers) . " customers\n";
        echo "- " . count($laborers) . " laborers\n";
        echo "- " . count($jobs) . " jobs\n";
        echo "- " . Bid::count() . " bids\n";
        echo "- " . Booking::count() . " bookings\n";
        echo "- " . Review::count() . " reviews\n";
        echo "- " . Payment::count() . " payments\n";
        echo "- " . Notification::count() . " notifications\n";
    }
}
