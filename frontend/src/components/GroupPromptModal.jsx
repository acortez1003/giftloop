import { useState } from 'react';
import Button from './Button';

function GroupPromptModal({ onClose, onGroupAdded, onNeedsAuth }) {
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/groups`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name })
        });

        if (res.status === 401) {
            onNeedsAuth();
            return;
        }

        const data = await res.json();
        if (res.ok) {
            onGroupAdded(data);
            onClose();
        } else {
            setMessage(data.error)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                    <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    <Button type="submit">Add Group</Button>
                </form>
                {message && <p className="text-red-600 text-sm mt-3">{message}</p>}
                <Button variant="secondary" onClick={onClose} className="mt-3 w-full">Cancel</Button>
            </div>
        </div>
    );
}

export default GroupPromptModal;