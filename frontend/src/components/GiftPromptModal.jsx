import { useState } from 'react';
import Button from './Button';

function GiftPromptModal({ token, onClose, onGiftAdded }) {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [link, setLink] = useState('');
    const [description, setDescription] = useState('');
    const [message, setMessage] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${token}/gifts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, price: price || null, link, description })
        });

        const data = await res.json();

        if (res.ok) {
            onGiftAdded(data);
            onClose();
        } else {
            setMessage(data.error);
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <p className="text-sm font-medium mb-3">Add a gift</p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                    <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    <input placeholder="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    <input placeholder="Link" value={link} onChange={(e) => setLink(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    <Button type="submit">Add Gift</Button>
                </form>
                {message && <p className="text-red-600 text-sm mt-3">{message}</p>}
                <Button variant="secondary" onClick={onClose} className="mt-3 w-full">Cancel</Button>
            </div>
        </div>
    );
}

export default GiftPromptModal;