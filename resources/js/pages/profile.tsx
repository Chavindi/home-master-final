import { useEffect } from 'react';
import { router } from '@inertiajs/react';

export default function Profile() {
    useEffect(() => {
        // Redirect to the settings profile page since that's where the main profile functionality is
        router.visit('/settings/profile');
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#008ACC] mx-auto mb-4"></div>
                <p className="text-[#004477]/70">Redirecting to profile settings...</p>
            </div>
        </div>
    );
}
