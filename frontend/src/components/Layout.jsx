import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AuthPromptModal from './AuthPromptModal';
import Button from './Button';
import loop from '../../public/loop.png';

function Layout() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [showMenu, setShowMenu] = useState(false);
    const [showAuthPrompt, setShowAuthPrompt] = useState(false);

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
                <Link to="/" className="inline-flex items-center text-2xl font-bold text-purple-600">
                GiftL<img src={loop} alt="Loop" className="items-end h-8 w-auto mx-0.5" />p
                </Link>


                <div className="relative">
                    {currentUser ? (
                        <Button variant="secondary" onClick={() => setShowMenu(!showMenu)} className="text-sm font-medium">
                            {currentUser.display_name}
                        </Button>
                    ) : (
                        <Button variant="secondary" onClick={() => setShowAuthPrompt(!showAuthPrompt)} className="text-sm font-medium">
                            Register/Log in
                        </Button>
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

                    {showAuthPrompt && !currentUser && (
                        <AuthPromptModal
                        onClose={() => setShowAuthPrompt(false)}
                        onLoginSuccess={user => {setCurrentUser(user)}}
                        onRegisterSuccess={user => {setCurrentUser(user)}}
                        />
                    )}
                </div>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            <footer className="text-center py-4 text-sm text-gray-400">
                <a href="https://github.com/acortez1003" className="hover:underline">GitHub</a>
            </footer>
        </div>
    );
}

export default Layout;