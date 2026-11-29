import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GuestSelectionPromptModal from "../components/GuestSelectionPromptModal";
import Button from "../components/Button";

function ViewGroup() {
    const navigate = useNavigate();
    const { token } = useParams();
    const [groupData, setGroupData] = useState(null);
    const [needsIdentity, setNeedsIdentity] = useState(false);
    const [myData, setMyData] = useState(null);
    const [guestData, setGuestData] = useState(null);
    const [memberListData, setMemberListData] = useState(null);
    const [myListData, setMyListData] = useState(null);
    const [showGuestPrompt, setShowGuestPrompt] = useState(true);

    useEffect(() => {
        async function fetchGroup() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/groups/${token}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            setGroupData(data.group);
            setNeedsIdentity(data.needs_identity);
            setMyData(data.your_data);
            setGuestData(data.existing_guests);
        }
        fetchGroup();
    }, [token]);

    useEffect(() => {
        async function fetchLists() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/groups/${token}/lists`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            setMyListData(data.my_list);
            setMemberListData(data.member_lists);
        }
        fetchLists();
    }, [token]);

    async function handleCreateList(group_id, name) {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name: name, group_id: group_id})
        });
        const data = await res.json();
        if (!res.ok) {
            console.log(data.error);
        } 
    }

    async function handleViewList(token) {
        navigate(`/lists/${token}`);
    }

    async function handleDeleteList(list_id) {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${list_id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        });
        const data = await res.json();
        if (!res.ok) {
            console.log(data.error);
        } 
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            {!groupData ? (
                <p className="text-gray-500 text-sm">Loading...</p>
            ) : needsIdentity && showGuestPrompt ? (
                <GuestSelectionPromptModal
                    joinUrl={`${import.meta.env.VITE_API_URL}/api/groups/${token}/join`}
                    existingGuests={guestData}
                    onClose={() => setShowGuestPrompt(false)}
                    onIdentitySuccess={member => {
                        console.log('Group member as', member.guest.name);
                    }}
                />
            ) : (
                <div>
                    <h1 className="text-2xl font-bold mb-6">{groupData.name}</h1>

                    <section className="mb-8">
                        <h3 className="text-lg font-semibold mb-3">My List</h3>
                        {myListData ? (
                            <div className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                <span className="font-medium">{myListData.name}</span>
                                <div className="flex gap-2">
                                    <Button onClick={() => handleViewList(myListData.token)}>View List</Button>
                                    <Button variant="danger" onClick={() => handleDeleteList(myListData.id)}>Delete</Button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg shadow-sm p-4">
                                <p className="text-sm text-gray-500 mb-3">You don't have a list for this group yet.</p>
                                <Button onClick={() => handleCreateList(groupData.id, `${groupData.name} - ${myData.name}`)}>
                                    Create List
                                </Button>
                            </div>
                        )}
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold mb-3">Group Member Lists</h3>
                        {memberListData && memberListData.length > 0 ? (
                            <div className="flex flex-col gap-2">
                                {memberListData.map((list) => (
                                    <div key={list.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                        <span className="font-medium">{list.owner_name}</span>
                                        <Button onClick={() => handleViewList(list.token)}>View List</Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm">No list data</p>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
}

export default ViewGroup;