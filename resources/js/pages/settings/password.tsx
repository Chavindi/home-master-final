import InputError from '@/components/input-error';
import VelzonLayout from '@/layouts/velzon-layout';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';


export default function Password() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, post, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <VelzonLayout>
            <Head title="Password settings" />

            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#008ACC]">Password Settings</h4>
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
                                <span className="text-[#004477]/70 text-sm">Password</span>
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
                                className="px-4 py-2 text-sm font-medium rounded-md text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/5"
                            >
                                Profile
                            </a>
                            <a
                                href="/settings/password"
                                className="px-4 py-2 text-sm font-medium rounded-md bg-[#008ACC] text-white"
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

                {/* Password Form */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="px-6 py-4 border-b border-[#005C99]/20">
                        <h3 className="text-lg font-semibold text-[#002C54]">Update Password</h3>
                        <p className="text-sm text-[#004477]/70">Ensure your account is using a long, random password to stay secure</p>
                    </div>
                    <div className="p-6">

                        <form onSubmit={updatePassword} className="space-y-6">
                            <div className="space-y-2">
                                <label htmlFor="current_password" className="block text-sm font-medium text-[#002C54]">Current password</label>
                                <input
                                    id="current_password"
                                    ref={currentPasswordInput}
                                    value={data.current_password}
                                    onChange={(e) => setData('current_password', e.target.value)}
                                    type="password"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                    autoComplete="current-password"
                                    placeholder="Current password"
                                />
                                <InputError message={errors.current_password} />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="password" className="block text-sm font-medium text-[#002C54]">New password</label>
                                <input
                                    id="password"
                                    ref={passwordInput}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    type="password"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                    autoComplete="new-password"
                                    placeholder="New password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="password_confirmation" className="block text-sm font-medium text-[#002C54]">Confirm password</label>
                                <input
                                    id="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    type="password"
                                    className="w-full px-3 py-2 border border-[#005C99]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FFCC00] focus:border-[#008ACC]"
                                    autoComplete="new-password"
                                    placeholder="Confirm password"
                                />
                                <InputError message={errors.password_confirmation} />
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 bg-[#008ACC] text-white rounded-md hover:bg-[#005C99] focus:outline-none focus:ring-2 focus:ring-[#FFCC00] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Saving...' : 'Save password'}
                                </button>

                                {recentlySuccessful && (
                                    <p className="text-sm text-green-600">Saved</p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </VelzonLayout>
    );
}
