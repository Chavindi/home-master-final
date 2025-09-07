import { Head } from '@inertiajs/react';

import AppearanceTabs from '@/components/appearance-tabs';
import VelzonLayout from '@/layouts/velzon-layout';

export default function Appearance() {
    return (
        <VelzonLayout>
            <Head title="Appearance settings" />
            
            {/* Breadcrumb */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h4 className="mb-2 sm:mb-0 text-2xl font-semibold text-[#008ACC]">Appearance Settings</h4>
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
                                <span className="text-[#004477]/70 text-sm">Appearance</span>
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
                                className="px-4 py-2 text-sm font-medium rounded-md text-[#004477]/70 hover:text-[#002C54] hover:bg-[#005C99]/5"
                            >
                                Password
                            </a>
                            <a
                                href="/settings/appearance"
                                className="px-4 py-2 text-sm font-medium rounded-md bg-[#008ACC] text-white"
                            >
                                Appearance
                            </a>
                        </nav>
                    </div>
                </div>

                {/* Appearance Settings */}
                <div className="bg-white rounded-lg shadow-sm border border-[#005C99]/20">
                    <div className="px-6 py-4 border-b border-[#005C99]/20">
                        <h3 className="text-lg font-semibold text-[#002C54]">Appearance Settings</h3>
                        <p className="text-sm text-[#004477]/70">Update your account's appearance settings</p>
                    </div>
                    <div className="p-6">
                        <AppearanceTabs />
                    </div>
                </div>
            </div>
        </VelzonLayout>
    );
}
