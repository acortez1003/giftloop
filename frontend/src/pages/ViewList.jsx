import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GuestSelectionPromptModal from "../components/GuestSelectionPromptModal";
import Button from "../components/Button";
import GiftPromptModal from '../components/GiftPromptModal';
import ViewGiftModal from '../components/ViewGiftModal';

function ViewList() {
    const { token } = useParams();

    const [message, setMessage] = useState('');
    const [showGiftPrompt, setShowGiftPrompt] = useState(false);
    const [showGuestPrompt, setShowGuestPrompt] = useState(true);
    const [selectedGift, setSelectedGift] = useState(null);
    const [listData, setListData] = useState(null);
    const [guestData, setGuestData] = useState(null);
    const [userData, setUserData] = useState(null);
    const [needsIdentity, setNeedsIdentity] = useState(false);
    const [isRecipient, setIsRecipient] = useState(false);

    const [giftData, setGiftData] = useState(null);
    const [giftCount, setGiftCount] = useState('');
    const [giftName, setGiftName] = useState('');
    const [claimData, setClaimData] = useState(null);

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
            setGiftCount(data.item_count);
        }
        fetchGifts();
    }, [token]);
    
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
                    {selectedGift && (
                        <ViewGiftModal
                            isRecipient={isRecipient}
                            giftData={selectedGift}
                            onClose={() => setSelectedGift(null)}
                            onDelete={gift => {
                                setGiftData((prev) => prev.filter((g) => g.id !== gift.id));
                            }}
                            onClaim={(data) => setClaimData(data)}
                        />
                    )}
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
                    {giftData && giftData.length > 0 && (
                        <p className="text-sm text-gray-500 mb-6"># of items: {giftCount}</p>
                    )}

                    {giftData && giftData.length > 0 ? (
                        giftData.map((gift) => (
                            <div key={gift.id} className="bg-white rounded-lg shadow-sm p-4">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">{gift.name}</span>
                                    <Button onClick={() => setSelectedGift(gift)}>View</Button>
                                </div>

                                {gift.claims && gift.claims.length > 0 && (
                                    <div className="mt-2 pl-4 border-l-2 border-gray-200 flex flex-col gap-1">
                                        {gift.claims.map((claim) => (
                                            <p key={claim.id} className="text-xs text-gray-500">
                                                {claim.member_name} — {claim.status === 'bought' ? 'Bought' : 'Wants to buy'}
                                            </p>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-sm">No gifts to show</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ViewList;