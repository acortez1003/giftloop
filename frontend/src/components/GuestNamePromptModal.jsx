import { useState } from 'react';
import Button from './Button';

function GuestNamePromptModal({ token, onClose, onNameSuccess }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name) {
      setMessage("Please enter a name");
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/lists/${token}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ display_name: name })
    });

    const data = await res.json();

    if (res.ok) {
      onNameSuccess(data);
      onClose();
    } else {
      setMessage(data.error);
    }
  }

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-sm">
          <p className="text-sm font-medium mb-3">Please enter a name.</p>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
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

export  default GuestNamePromptModal;