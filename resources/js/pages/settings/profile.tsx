import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import VelzonLayout from '@/layouts/velzon-layout';
import LocationInput from '@/components/LocationInput';


type ProfileForm = {
    name: string;
    email: string;
    phone: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    location_name: string;
};

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<Required<ProfileForm>>({
        name: auth.user.name,
        email: auth.user.email,
        phone: auth.user.phone || '',
        address: auth.user.address || '',
        latitude: auth.user.latitude,
        longitude: auth.user.longitude,
        location_name: auth.user.location_name || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    return (
        <VelzonLayout>
            <Head title="Profile settings" />

            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#008ACC]">Profile Settings</h4>
                <div className="flex items-center">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="flex items-center space-x-2">
                            <li>
                                <a href="/dashboard" className="text-[#008ACC] hover:text-[#005C99] no-underline text-sm">Dashboard</a>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <span className="text-[#004477]/70 text-sm">Settings</span>
                            </li>
                            <li className="flex items-center">
                                <span className="mx-2 text-[#004477]/50">/</span>
                                <span className="text-[#004477]/70 text-sm">Profile</span>
                            </li>
                        </ol>
                    </nav>
                </div>
            </div>
            
            <div className="max-w-4xl mx-auto">
                {/* Settings Navigation */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20 mb-6">
                    <div className="px-6 py-4 border-b border-[#005C99]/20">
                        <h2 className="text-lg font-semibold text-[#002C54]">Settings</h2>
                        <p className="text-sm text-[#004477]/70">Manage your profile and account settings</p>
                    </div>
                    <div className="p-6">
                        <nav className="flex space-x-1">
                            <a
                                href="/settings/profile"
                                className="px-4 py-2 text-sm font-medium rounded-md bg-[#008ACC] text-white"
                            >
                                Profile
                            </a>
                            <a
                                href="/settings/password"
                                className="px-4 py-2 text-sm font-medium rounded-md text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/5"
                            >
                                Password
                            </a>
                            <a
                                href="/settings/appearance"
                                className="px-4 py-2 text-sm font-medium rounded-md text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/5"
                            >
                                Appearance
                            </a>
                        </nav>
                    </div>
                </div>

                {/* Profile Form */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="px-6 py-4 border-b border-[#005C99]/20">
                        <h3 className="text-lg font-semibold text-[#002C54]">Profile Information</h3>
                        <p className="text-sm text-[#004477]/70">Update your name and email address</p>
                    </div>
                    <div className="p-6">

                    <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="block text-sm font-medium text-[#002C54]">Name</label>
                                <input
                                id="name"
                                    type="text"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                autoComplete="name"
                                placeholder="Full name"
                            />
                            <InputError className="mt-2" message={errors.name} />
                        </div>

                            <div className="space-y-2">
                                <label htmlFor="email" className="block text-sm font-medium text-[#002C54]">Email address</label>
                                <input
                                id="email"
                                type="email"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="username"
                                placeholder="Email address"
                            />
                            <InputError className="mt-2" message={errors.email} />
                        </div>

                            <div className="space-y-2">
                                <label htmlFor="phone" className="block text-sm font-medium text-[#002C54]">Phone number</label>
                                <input
                                id="phone"
                                type="tel"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                autoComplete="tel"
                                placeholder="Phone number"
                            />
                            <InputError className="mt-2" message={errors.phone} />
                        </div>

                        <LocationInput
                            value={data.address}
                            latitude={data.latitude}
                            longitude={data.longitude}
                            onChange={(address, lat, lng) => {
                                setData('address', address);
                                setData('latitude', lat || null);
                                setData('longitude', lng || null);
                                setData('location_name', address);
                            }}
                            placeholder="Enter your address"
                            label="Address"
                            error={errors.address}
                        />

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                                <div className="bg-[#FFCC00]/5 border border-yellow-200 rounded-md p-4">
                                    <p className="text-sm text-[#FFCC00]">
                                    Your email address is unverified.{' '}
                                    <Link
                                        href={route('verification.resend')}
                                        method="post"
                                        as="button"
                                            className="text-yellow-900 underline hover:text-yellow-700"
                                    >
                                        Click here to resend the verification email.
                                    </Link>
                                </p>

                                {status === 'verification-link-sent' && (
                                    <div className="mt-2 text-sm font-medium text-green-600">
                                        A new verification link has been sent to your email address.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 bg-[#008ACC] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Saving...' : 'Save'}
                                </button>

                                {recentlySuccessful && (
                                    <p className="text-sm text-green-600">Saved</p>
                                )}
                        </div>
                    </form>
                    </div>
                </div>

                {/* Delete User Section */}
                <div className="mt-6">
                <DeleteUser />
                </div>
            </div>
        </VelzonLayout>
    );
}
