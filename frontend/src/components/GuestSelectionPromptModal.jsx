import { useState } from 'react';
import Button from './Button';

function GuestSelectionPromptModal({ joinUrl, existingGuests, onClose, onIdentitySuccess }) {
    const [existingGuest, setExistingGuest] = useState(null);
    const [message, setMessage] = useState('');
    const [displayName, setDisplayName] = useState('');

    async function handleSelectExisting(e) {
        e.preventDefault();

        const res = await fetch(joinUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ existing_listmember_id: existingGuest })
        });

        const data = await res.json();

        if (res.ok) {
            onIdentitySuccess(data);
            onClose()
        } else {
            setMessage(data.error)
        }
    }

    async function handleNewGuest(e) {
        e.preventDefault();

        const res = await fetch(joinUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name: displayName })
        });

        const data = await res.json();

        if (res.ok) {
            onIdentitySuccess(data);
            onClose()
        } else {
            setMessage(data.error)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <p className="text-sm font-medium mb-3">Already a part of this list? Choose your name:</p>

                {existingGuests.length > 0 ? (
                    <form id="guest-form" onSubmit={handleSelectExisting} className="flex gap-2 mb-6">
                        <select
                            onChange={(e) => setExistingGuest(e.target.value)}
                            required
                            defaultValue=""
                            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="" disabled>Select your name</option>
                            {existingGuests.map((guest) => (
                                <option key={guest.id} value={guest.id}>{guest.display_name}</option>
                            ))}
                        </select>
                        <Button type="submit">Submit</Button>
                    </form>
                ) : (
                    <p className="text-sm text-gray-500 mb-6">No guests to choose from</p>
                )}

                <p className="text-sm font-medium mb-3">New? Choose your name</p>
                <form onSubmit={handleNewGuest} className="flex gap-2">
                    <input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Alex"
                        className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button type="submit">Enter</Button>
                </form>

                {message && <p className="text-red-600 text-sm mt-3">{message}</p>}
            </div>
        </div>
    );
}

export default GuestSelectionPromptModal;