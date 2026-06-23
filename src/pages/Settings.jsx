import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { User, Moon, Bell, Shield } from "lucide-react";
import { toggleTheme } from "../features/themeSlice";

const Settings = () => {
    const { user } = useSelector((state) => state.auth || {});
    const { theme } = useSelector((state) => state.theme || { theme: "light" });
    const dispatch = useDispatch();

    const [notifications, setNotifications] = useState(true);
    const [weeklyReports, setWeeklyReports] = useState(false);

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">System Settings</h1>
                <p className="text-gray-500 dark:text-zinc-400 text-sm">
                    Manage your account settings and preferences.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Profile */}
                <div className="space-y-6">
                    {/* Profile Settings */}
                    <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-100 dark:bg-blue-500/10 rounded-lg">
                                <User className="size-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Settings</h2>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">Full Name</label>
                                <input type="text" value={user?.name || ''} readOnly className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg px-4 py-2 text-gray-500 dark:text-zinc-500 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">Email Address</label>
                                <input type="email" value={user?.email || ''} readOnly className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg px-4 py-2 text-gray-500 dark:text-zinc-500 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">Role</label>
                                <input type="text" value={user?.role === 'admin' ? 'Operational Head' : user?.role || ''} readOnly className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg px-4 py-2 text-gray-500 dark:text-zinc-500 cursor-not-allowed" />
                            </div>
                            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 flex items-center gap-1">
                                <Shield className="size-3" />
                                This information is centrally managed by the system administrator.
                            </p>
                        </div>
                    </div>


                </div>

                {/* Right Column: Preferences */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-amber-100 dark:bg-amber-500/10 rounded-lg">
                                <Bell className="size-5 text-amber-600 dark:text-amber-400" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Preferences</h2>
                        </div>
                        
                        <div className="space-y-6">
                            {/* Theme Toggle */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Moon className="size-4 text-gray-500 dark:text-zinc-400" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</p>
                                        <p className="text-xs text-gray-500 dark:text-zinc-400">Toggle dark theme</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => dispatch(toggleTheme())}
                                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${theme === 'dark' ? 'bg-blue-600' : 'bg-gray-300 dark:bg-zinc-700'}`}
                                >
                                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-4' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <hr className="border-gray-200 dark:border-zinc-800" />

                            {/* Notifications Toggle */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Bell className="size-4 text-gray-500 dark:text-zinc-400" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Desktop Notifications</p>
                                        <p className="text-xs text-gray-500 dark:text-zinc-400">Receive alerts on updates</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setNotifications(!notifications)}
                                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${notifications ? 'bg-blue-600' : 'bg-gray-300 dark:bg-zinc-700'}`}
                                >
                                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${notifications ? 'translate-x-4' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <hr className="border-gray-200 dark:border-zinc-800" />

                            {/* Weekly Reports Toggle */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <User className="size-4 text-gray-500 dark:text-zinc-400" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Weekly Reports</p>
                                        <p className="text-xs text-gray-500 dark:text-zinc-400">Receive weekly email summaries</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setWeeklyReports(!weeklyReports)}
                                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${weeklyReports ? 'bg-blue-600' : 'bg-gray-300 dark:bg-zinc-700'}`}
                                >
                                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${weeklyReports ? 'translate-x-4' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
