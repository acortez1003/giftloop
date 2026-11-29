import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

function Layout() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        async function checkSession() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/me`, {
                credentials: 'include'
            });
            if (res.ok) {
                const data = await res.json();
                setCurrentUser(data);
            }
        }
        checkSession();
    }, []);

    async function handleLogout() {
        await fetch(`${import.meta.env.VITE_API_URL}/api/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        setCurrentUser(null);
        navigate('/');
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
                <Link to="/" className="text-xl font-bold text-blue-600">GiftLoop</Link>

                <div className="relative">
                    {currentUser ? (
                        <button onClick={() => setShowMenu(!showMenu)} className="text-sm font-medium">
                            {currentUser.username}
                        </button>
                    ) : (
                        <span className="text-sm text-gray-500">Not logged in</span>
                    )}

                    {showMenu && currentUser && (
                        <div className="absolute right-0 mt-2 bg-white shadow-md rounded-md py-1 w-32">
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                            >
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            <footer className="text-center py-4 text-sm text-gray-400">
                <a href="https://github.com/your-username" className="hover:underline">GitHub</a>
            </footer>
        </div>
    );
}

export default Layout;