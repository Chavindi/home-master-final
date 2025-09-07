import { Appearance, useAppearance } from '@/hooks/use-appearance';
import { LucideIcon, Monitor, Moon, Sun } from 'lucide-react';

export default function AppearanceToggleTab() {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div className="inline-flex gap-1 rounded-lg bg-gray-100 p-1">
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    className={`flex items-center rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                        appearance === value
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                    }`}
                >
                    <Icon className="h-4 w-4 mr-2" />
                    {label}
                </button>
            ))}
        </div>
    );
}
