import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GuestSelectionPromptModal from "../components/GuestSelectionPromptModal";
import Button from "../components/Button";
import GiftPromptModal from '../components/GiftPromptModal';

function ViewList() {
    const { token } = useParams();

    const [message, setMessage] = useState('');
    const [showGiftPrompt, setShowGiftPrompt] = useState(false);
    const [showGuestPrompt, setShowGuestPrompt] = useState(true);
    const [listData, setListData] = useState(null);
    const [guestData, setGuestData] = useState(null);
    const [userData, setUserData] = useState(null);
    const [needsIdentity, setNeedsIdentity] = useState(false);
    const [isRecipient, setIsRecipient] = useState(false);

    const [giftData, setGiftData] = useState(null);
    const [giftName, setGiftName] = useState('');

    useEffect(() => {
        async function fetchList() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${token}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            setListData(data.list);
            setNeedsIdentity(data.needs_identity);
            setUserData(data.your_member_id);
            setGuestData(data.existing_guests);
            setIsRecipient(data.is_recipient)
        }
        fetchList();
    }, [token]);

    useEffect(() => {
        async function fetchGifts() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${token}/gifts`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            setGiftData(data.gifts);
        }
        fetchGifts();
    }, [token]);

    async function handleAddGift(e) {
        e.preventDefault();

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${token}/gifts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify( { name: giftName })
        });

        const data = await res.json();
        if (res.ok) {
            setGiftData((prev) => [...prev, data]);
        } else {
            setMessage(data.error);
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

        if(!res.ok) {
            setMessage(data.error)
        }
    }

    async function handleDelete(giftId) {

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/gifts/${giftId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
        });

        const data = await res.json()
        if (res.ok) {
            setGiftData((prev) => prev.filter((g) => g.id !== giftId));
        } else (
            console.log(data.error)
        )
    }
    
    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            {!listData ? (
                <p className="text-gray-500 text-sm">Loading...</p>
            ) : needsIdentity && showGuestPrompt ? (
                <GuestSelectionPromptModal
                    joinUrl={`${import.meta.env.VITE_API_URL}/api/lists/${token}/join`}
                    existingGuests={guestData}
                    onClose={() => setShowGuestPrompt(false)}
                    onIdentitySuccess={member => {
                        console.log('List member as', member.guest.name);
                    }}
                />
            ) : (
                <div>
                    <h1 className="text-2xl font-bold mb-4">{listData.name}</h1>

                    {isRecipient ? (
                        <div className="mb-6">
                            <p className="text-sm text-gray-500 mb-3">You are the recipient</p>
                            <Button onClick={() => setShowGiftPrompt(true)}>
                                Add Gift
                            </Button>
                            {showGiftPrompt && (
                                <GiftPromptModal
                                token={listData.token}
                                onClose={() => setShowGiftPrompt(false)}
                                onGiftAdded={gift => {
                                    setGiftData((prev) => [...prev, gift]);;
                                }}
                                />
                            )}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 mb-6">You are a list member</p>
                    )}

                    {message && <p className="text-red-600 text-sm mb-4">{message}</p>}

                    {giftData && giftData.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {giftData.map((gift) => (
                                <div key={gift.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                    <span className="font-medium">{gift.name}</span>
                                    <div className="flex gap-2">
                                        {isRecipient ? (
                                            <Button variant="danger" onClick={() => handleDelete(gift.id)}>
                                                Delete
                                            </Button>
                                        ) : (
                                            <>
                                                <Button variant="secondary" onClick={() => handleClaim(gift.id, "want_to_buy")}>
                                                    Want to Buy
                                                </Button>
                                                <Button onClick={() => handleClaim(gift.id, "bought")}>
                                                    Bought
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">No gifts to show</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ViewList;