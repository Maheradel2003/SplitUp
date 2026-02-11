
import React, { useState } from 'react';
import { Participant } from '../types';
import { generateId } from '../utils';
import Input from './common/Input';
import Button from './common/Button';

interface ParticipantEditorProps {
  participants: Participant[];
  setParticipants: (participants: Participant[]) => void;
  getParticipantUsage: (participantId: string) => boolean;
}

const ParticipantEditor: React.FC<ParticipantEditorProps> = ({ participants, setParticipants, getParticipantUsage }) => {
  const [newParticipantName, setNewParticipantName] = useState('');
  const [error, setError] = useState('');

  const handleAddParticipant = () => {
    const trimmedName = newParticipantName.trim();
    if (!trimmedName) {
      setError('Participant name cannot be empty.');
      return;
    }
    if (participants.some(p => p.name.toLowerCase() === trimmedName.toLowerCase())) {
      setError('Participant name must be unique.');
      return;
    }
    setParticipants([...participants, { id: generateId(), name: trimmedName }]);
    setNewParticipantName('');
    setError('');
  };

  const handleRemoveParticipant = (id: string) => {
     if (getParticipantUsage(id)) {
      alert("Cannot remove participant as they are part of an existing expense.");
      return;
    }
    setParticipants(participants.filter(p => p.id !== id));
  };

  const handleUpdateName = (id: string, name: string) => {
    setParticipants(participants.map(p => (p.id === id ? { ...p, name } : p)));
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-brand-muted">👥 Participants</label>
      <div className="space-y-2">
        {participants.map((p, index) => (
          <div key={p.id} className="flex items-center gap-2">
            <Input
              label={`Participant ${index + 1}`}
              id={`participant-${p.id}`}
              value={p.name}
              onChange={(e) => handleUpdateName(p.id, e.target.value)}
              className="!mb-0"
              aria-label={`Participant ${index + 1} name`}
            />
            <button
              type="button"
              onClick={() => handleRemoveParticipant(p.id)}
              className="text-brand-danger hover:text-red-400 p-2 rounded-full mt-5 disabled:opacity-50"
              disabled={getParticipantUsage(p.id)}
              title={getParticipantUsage(p.id) ? "Cannot remove participant in use" : "Remove participant"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <Input
          label="New Participant Name"
          id="new-participant"
          value={newParticipantName}
          onChange={(e) => { setNewParticipantName(e.target.value); setError(''); }}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddParticipant())}
          error={error}
          className="!mb-0"
          placeholder="e.g., Mohamed"
        />
        <Button type="button" onClick={handleAddParticipant} variant="secondary" className="whitespace-nowrap">
          + Add
        </Button>
      </div>
    </div>
  );
};

export default ParticipantEditor;
