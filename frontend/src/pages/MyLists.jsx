import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthPromptModal from "../components/AuthPromptModal"
import GuestNamePromptModal from "../components/GuestNamePromptModal"
import ListPromptModal from "../components/ListPromptModal"
import GroupPromptModal from "../components/GroupPromptModal"
import Button from "../components/Button"

function MyLists() {
    const navigate = useNavigate();
    const [myLists, setMyLists] = useState(null);
    const [joinedLists, setJoinedLists] = useState(null);
    const [listName, setListName] = useState('');
    const [pendingListToken, setPendingListToken] = useState(null);

    const [joinedGroups, setJoinedGroups] = useState(null);
    const [myGroups, setMyGroups] = useState(null);
    const [groupName, setGroupName] = useState('');

    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [showGuestPrompt, setShowGuestPrompt] = useState(false);
    const [showListPrompt, setShowListPrompt] = useState(false);
    const [showGroupPrompt, setShowGroupPrompt] = useState(false);

    // List functions
    useEffect(() => {
        async function fetchMyLists() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/me/lists`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json();
            setMyLists(data.owned_lists);
            setJoinedLists(data.joined_lists);
        }
        fetchMyLists();
    }, []);

    async function handleViewList(token) {
        navigate(`/lists/${token}`);
    }

    async function handleDeleteList(list_id) {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${list_id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        });
        if(res.ok) {
            setMyLists((prev) => prev.filter((l) => l.id !== list_id));
        } else {
            const data = await res.json();
            console.log(data.error);
        }
    }

    // Group Functions
    useEffect(() => {
        async function fetchMyGroups() {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/me/groups`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });
            const data = await res.json()
            setMyGroups(data.owned_groups);
            setJoinedGroups(data.joined_groups);
        }
        fetchMyGroups();
    }, []);

    async function handleCreateGroup(e) {
        e.preventDefault();

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/groups`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name: groupName })
        });

        if (res.status === 401) {
            setShowAuthPrompt(true);
            return;
        }

        const data = await res.json();

        navigate(`/groups/${data.token}`);
    }

    async function handleViewGroup(token) {
        navigate(`/groups/${token}`);
    }

    async function handleDeleteGroup(group_id) {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/groups/${group_id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        });
        if(res.ok) {
            setMyGroups((prev) => prev.filter((g) => g.id !== group_id));
        } else {
            const data = await res.json();
            console.log(data.error);
        }
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">Welcome to GiftLoop</h1>

            {showListPrompt && (
                <ListPromptModal
                    onClose={() => setShowListPrompt(false)}
                    onListAdded={(data) => {
                        setMyLists((prev) => [...prev, data]);
                        setShowListPrompt(false);
                        navigate(`/lists/${data.token}`);
                    }}
                    onNeedsIdentity={(token) => {
                        setShowListPrompt(false);
                        setPendingListToken(token);
                        setShowGuestPrompt(true);
                    }}
                />
            )}

            {showGroupPrompt && (
                <GroupPromptModal 
                    onClose={() => setShowGroupPrompt(false)}
                    onGroupAdded={(data) => {
                        setMyGroups((prev) => [...prev, data]);
                        setShowGroupPrompt(false);
                        navigate(`/groups/${data.token}`);
                    }}
                    onNeedsAuth={() => {
                        setShowGroupPrompt(false);
                        setShowAuthPrompt(true);
                    }}
                />
            )}

            {showAuthPrompt && (
                <AuthPromptModal
                    onClose={() => setShowAuthPrompt(false)}
                    onLoginSuccess={(user) => {
                        console.log('Logged in as', user.username);
                    }}
                    onRegisterSuccess={(user) => {
                        console.log('Registered as', user.username);
                    }}
                />
            )}

            {showGuestPrompt && (
                <GuestNamePromptModal
                    token={pendingListToken}
                    onClose={() => setShowGuestPrompt(false)}
                    onNameSuccess={(data) => {
                        navigate(`/lists/${pendingListToken}`);
                    }}
                />
            )}

            {/* My Lists */}
            <section className="mb-8">
                <h2 className="text-lg font-semibold mb-3">My Lists
                    <Button onClick={() => setShowListPrompt(true)} className="mx-2">+</Button>
                </h2>
                {myLists && myLists.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {myLists.map((list) => (
                            <div key={list.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                <span className="font-medium">{list.name}</span>
                                <div className="flex gap-2">
                                    <Button onClick={() => handleViewList(list.token)}>View List</Button>
                                    <Button variant="danger" onClick={() => handleDeleteList(list.id)}>Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">You have no lists</p>
                )}
            </section>

            {/* Joined Lists */}
            <section className="mb-8">
                <h2 className="text-lg font-semibold mb-3">Joined Lists</h2>
                {joinedLists && joinedLists.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {joinedLists.map((list) => (
                            <div key={list.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                <span className="font-medium">{list.name}</span>
                                <Button onClick={() => handleViewList(list.token)}>View List</Button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">You haven't joined any lists</p>
                )}
            </section>

            <hr className="border-gray-200 mb-8" />

            {/* My Groups */}
            <section className="mb-8">
                <h2 className="text-lg font-semibold mb-3">My Groups
                    <Button onClick={() => setShowGroupPrompt(true)} className="mx-2">+</Button>
                </h2>
                {myGroups && myGroups.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {myGroups.map((group) => (
                            <div key={group.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                <span className="font-medium">{group.name}</span>
                                <div className="flex gap-2">
                                    <Button onClick={() => handleViewGroup(group.token)}>View Group</Button>
                                    <Button variant="danger" onClick={() => handleDeleteGroup(group.id)}>Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">You have no groups</p>
                )}
            </section>

            {/* Joined Groups */}
            <section>
                <h2 className="text-lg font-semibold mb-3">Joined Groups</h2>
                {joinedGroups && joinedGroups.length > 0 ? (
                    <div className="flex flex-col gap-2">
                        {joinedGroups.map((group) => (
                            <div key={group.id} className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
                                <span className="font-medium">{group.name}</span>
                                <Button onClick={() => handleViewGroup(group.token)}>View Group</Button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">You haven't joined any groups</p>
                )}
            </section>
        </div>
    );
}

export default MyLists;