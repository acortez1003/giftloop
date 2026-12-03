import { useState } from 'react';
import Button from './Button';

function AuthPromptModal({ onClose, onLoginSuccess, onRegisterSuccess }) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');

    async function handleLogin(e) {
        e.preventDefault();

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ login, password })
        });

        const data = await res.json();

        if (res.ok) {
            onLoginSuccess(data);
            onClose();
        } else {
            setMessage(data.error);
        }
    }

    async function handleRegister(e) {
        e.preventDefault();
        
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ display_name: displayName, username, email, password: newPassword})
        });

        const data = await res.json();

        if (res.ok) {
            onRegisterSuccess(data);
            onClose();
        } else {
            setMessage(data.error)
        }

    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <p className="text-sm font-medium mb-3">You need to be logged in to create a group.</p>
                <form onSubmit={handleLogin} className="flex flex-col gap-2 mb-6">
                    <input
                        placeholder="username or email"
                        value={login}
                        onChange={(e) => setLogin(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="password"
                        placeholder="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button type="submit">Log in</Button>
                </form>

                <hr className="border-gray-200 mb-6" />

                <p className="text-sm font-medium mb-3">New? Please register an account.</p>
                <form onSubmit={handleRegister} className="flex flex-col gap-2">
                    <input
                        placeholder="display name"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        placeholder="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        placeholder="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="password"
                        placeholder="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button type="submit">Register</Button>
                </form>

                {message && <p className="text-red-600 text-sm mt-3">{message}</p>}

                <Button variant="secondary" onClick={onClose} className="mt-4 w-full">
                    Cancel
                </Button>
            </div>
        </div>
    );
}

export default AuthPromptModal;