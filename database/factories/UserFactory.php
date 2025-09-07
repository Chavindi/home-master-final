<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role_id' => \App\Models\Role::where('name', 'customer')->first()?->id ?? 
                \App\Models\Role::create(['name' => 'customer', 'display_name' => 'Customer', 'description' => 'Service seeker'])->id,
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /**
     * Indicate that the user is a laborer.
     */
    public function laborer(): static
    {
        return $this->state(fn (array $attributes) => [
            'role_id' => \App\Models\Role::where('name', 'laborer')->first()?->id ?? 
                \App\Models\Role::create(['name' => 'laborer', 'display_name' => 'Laborer', 'description' => 'Service provider'])->id,
        ]);
    }
}
