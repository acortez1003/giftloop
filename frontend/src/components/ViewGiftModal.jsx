import { useState } from 'react';
import Button from './Button';

function ViewGiftModal({ isRecipient, giftData, onDelete,  onClaim, onClose }) {
    const [message, setMessage] = useState('');

    async function handleDelete(giftId) {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/gifts/${giftId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        });

        const data = await res.json()
        if (res.ok) {
            onDelete(data);
            onClose();
        } else {
            setMessage(data);
        }
    }

    async function handleClaim(giftId, status) {

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/gifts/${giftId}/claims`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ status })
        });

        const data = await res.json()

        if(res.ok) {
            onClaim(data);
            setMessage("Claim updated.");
        } else {
            setMessage(data);
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                <h1 className="text-xl font-bold mb-1">{giftData.name}</h1>
                {giftData.price && (
                    <p className="text-lg font-semibold mb-3">${giftData.price}</p>
                )}

                {giftData.description && (
                    <p className="text-sm text-gray-600 mb-3">{giftData.description}</p>
                )}

                {giftData.link && (
                    <a
                        href={giftData.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline break-all block mb-4"
                    >
                        {giftData.link}
                    </a>
                )}

                {isRecipient ? (
                    <Button variant="danger" onClick={() => handleDelete(giftData.id)} className="w-full">
                        Delete
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => handleClaim(giftData.id, "want_to_buy")} className="flex-1">
                            Want to Buy
                        </Button>
                        <Button onClick={() => handleClaim(giftData.id, "bought")} className="flex-1">
                            Bought
                        </Button>
                    </div>
                )}

                {message && <p className="text-purple-600 text-sm mt-3">{message}</p>}

                <Button variant="secondary" onClick={onClose} className="mt-3 w-full">Close</Button>
            </div>
        </div>
    );
}

export default ViewGiftModal;