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

class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();

        // Get roles
        $adminRole = Role::where('name', 'admin')->first();
        $customerRole = Role::where('name', 'customer')->first();
        $laborerRole = Role::where('name', 'laborer')->first();

        // Create admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@homemaster.com'],
            [
                'name' => 'Admin User',
                'phone' => '+1234567890',
                'password' => Hash::make('password'),
                'role_id' => $adminRole->id,
                'email_verified_at' => now(),
                'phone_verified' => true,
                'status' => 'active',
            ]
        );

        // Create sample customers
        $customers = [];
        for ($i = 1; $i <= 10; $i++) {
            $customer = User::firstOrCreate(
                ['email' => $faker->unique()->safeEmail()],
                [
                    'name' => $faker->name(),
                    'phone' => $faker->phoneNumber(),
                    'password' => Hash::make('password'),
                    'role_id' => $customerRole->id,
                    'email_verified_at' => now(),
                    'phone_verified' => true,
                    'status' => 'active',
                    'address' => $faker->address(),
                ]
            );
            $customers[] = $customer;
        }

        // Create sample laborers with profiles
        $laborers = [];
        $skills = ['Plumbing', 'Electrical', 'Carpentry', 'Painting', 'Cleaning', 'Gardening', 'Moving', 'Repairs', 'Installation', 'Maintenance'];
        
        for ($i = 1; $i <= 15; $i++) {
            $laborer = User::firstOrCreate(
                ['email' => $faker->unique()->safeEmail()],
                [
                    'name' => $faker->name(),
                    'phone' => $faker->phoneNumber(),
                    'password' => Hash::make('password'),
                    'role_id' => $laborerRole->id,
                    'email_verified_at' => now(),
                    'phone_verified' => true,
                    'status' => $faker->randomElement(['active', 'pending']),
                    'address' => $faker->address(),
                ]
            );

            // Create laborer profile
            LaborerProfile::firstOrCreate(
                ['user_id' => $laborer->id],
                [
                    'skills' => json_encode($faker->randomElements($skills, $faker->numberBetween(2, 5))),
                    'hourly_rate' => $faker->numberBetween(15, 50),
                    'experience_years' => $faker->numberBetween(1, 20),
                    'available_for_work' => $faker->boolean(80),
                    'bio' => $faker->paragraph(),
                    'experience_description' => $faker->paragraph(),
                    'languages' => json_encode($faker->randomElements(['English', 'Spanish', 'French', 'German'], $faker->numberBetween(1, 2))),
                    'gender' => $faker->randomElement(['male', 'female', 'other']),
                    'date_of_birth' => $faker->date(),
                    'working_hours' => json_encode([
                        'monday' => ['start' => '08:00', 'end' => '17:00'],
                        'tuesday' => ['start' => '08:00', 'end' => '17:00'],
                        'wednesday' => ['start' => '08:00', 'end' => '17:00'],
                        'thursday' => ['start' => '08:00', 'end' => '17:00'],
                        'friday' => ['start' => '08:00', 'end' => '17:00'],
                    ]),
                ]
            );

            // Create service areas for laborers
            for ($j = 0; $j < $faker->numberBetween(1, 3); $j++) {
                ServiceArea::firstOrCreate(
                    ['user_id' => $laborer->id, 'name' => $faker->city()],
                    [
                        'coordinates' => json_encode([
                            [
                                ['lat' => $faker->latitude(), 'lng' => $faker->longitude()],
                                ['lat' => $faker->latitude(), 'lng' => $faker->longitude()],
                                ['lat' => $faker->latitude(), 'lng' => $faker->longitude()],
                                ['lat' => $faker->latitude(), 'lng' => $faker->longitude()],
                            ]
                        ]),
                        'is_active' => true,
                    ]
                );
            }

            $laborers[] = $laborer;
        }

        // Create sample jobs
        $jobs = [];
        $jobTitles = [
            'Fix leaking kitchen faucet',
            'Install new ceiling fan',
            'Paint living room walls',
            'Clean gutters and downspouts',
            'Assemble new furniture',
            'Fix electrical outlet',
            'Mow lawn and trim hedges',
            'Move heavy furniture',
            'Install new door locks',
            'Repair broken window',
            'Clean air ducts',
            'Install security camera',
            'Fix garage door',
            'Paint bedroom',
            'Install new light fixtures'
        ];

        $urgencyLevels = ['low', 'medium', 'high', 'urgent'];
        $budgetTypes = ['fixed', 'hourly', 'negotiable'];

        for ($i = 1; $i <= 25; $i++) {
            $budgetMin = $faker->numberBetween(50, 200);
            $budgetMax = $budgetMin + $faker->numberBetween(50, 300);
            
            $job = Job::create([
                'customer_id' => $faker->randomElement($customers)->id,
                'title' => $faker->randomElement($jobTitles),
                'description' => $faker->paragraphs(2, true),
                'location' => $faker->address(),
                'latitude' => $faker->latitude(),
                'longitude' => $faker->longitude(),
                'urgency' => $faker->randomElement($urgencyLevels),
                'budget_min' => $budgetMin,
                'budget_max' => $budgetMax,
                'budget_type' => $faker->randomElement($budgetTypes),
                'preferred_date' => $faker->dateTimeBetween('now', '+2 weeks'),
                'preferred_time' => $faker->time(),
                'required_skills' => $faker->randomElements($skills, $faker->numberBetween(1, 3)),
                'status' => $faker->randomElement(['open', 'in_progress', 'completed']),
                'is_featured' => $faker->boolean(20),
            ]);
            $jobs[] = $job;
        }

        // Create sample bids
        foreach ($jobs as $job) {
            if ($job->status === 'open') {
                $numBids = $faker->numberBetween(0, 5);
                for ($i = 0; $i < $numBids; $i++) {
                    $laborer = $faker->randomElement($laborers);
                    $bidAmount = $faker->numberBetween($job->budget_min, $job->budget_max);
                    
                    Bid::create([
                        'job_id' => $job->id,
                        'laborer_id' => $laborer->id,
                        'amount' => $bidAmount,
                        'amount_type' => $faker->randomElement(['fixed', 'hourly']),
                        'proposal' => $faker->paragraphs(2, true),
                        'available_from' => $faker->dateTimeBetween('now', '+1 week'),
                        'available_until' => $faker->dateTimeBetween('+1 week', '+2 weeks'),
                        'status' => $faker->randomElement(['pending', 'accepted', 'rejected']),
                    ]);
                }
            }
        }

        // Create sample bookings
        foreach ($jobs as $job) {
            if ($job->status === 'in_progress' || $job->status === 'completed') {
                $acceptedBid = $job->bids()->where('status', 'accepted')->first();
                if ($acceptedBid) {
                    $booking = Booking::create([
                        'job_id' => $job->id,
                        'customer_id' => $job->customer_id,
                        'laborer_id' => $acceptedBid->laborer_id,
                        'bid_id' => $acceptedBid->id,
                        'agreed_amount' => $acceptedBid->amount,
                        'scheduled_at' => $faker->dateTimeBetween('now', '+1 month'),
                        'status' => $job->status === 'completed' ? 'completed' : 'confirmed',
                        'notes' => $faker->optional()->paragraph(),
                    ]);

                    // Create payment for completed bookings
                    if ($booking->status === 'completed') {
                        Payment::create([
                            'booking_id' => $booking->id,
                            'amount' => $booking->agreed_amount,
                            'payment_method' => $faker->randomElement(['stripe', 'cod', 'bank_transfer']),
                            'status' => 'completed',
                            'transaction_id' => $faker->uuid(),
                            'paid_at' => $faker->dateTimeBetween('-1 month', 'now'),
                        ]);

                        // Create review for completed bookings
                        if ($faker->boolean(70)) {
                            Review::create([
                                'booking_id' => $booking->id,
                                'reviewer_id' => $booking->customer_id,
                                'reviewed_id' => $booking->laborer_id,
                                'rating' => $faker->numberBetween(1, 5),
                                'comment' => $faker->paragraph(),
                            ]);
                        }
                    }
                }
            }
        }

        // Create sample notifications
        foreach ($users = array_merge($customers, $laborers) as $user) {
            for ($i = 0; $i < $faker->numberBetween(0, 5); $i++) {
                Notification::create([
                    'user_id' => $user->id,
                    'title' => $faker->sentence(),
                    'message' => $faker->paragraph(),
                    'type' => $faker->randomElement(['job', 'bid', 'booking', 'payment', 'system']),
                    'read_at' => $faker->optional()->dateTime(),
                ]);
            }
        }

        $this->command->info('Sample data seeded successfully!');
        $this->command->info('Admin login: admin@homemaster.com / password');
        $this->command->info('Customer and Laborer accounts created with password: password');
    }
}
