
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Participant } from '../types';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import ParticipantEditor from '../components/ParticipantEditor';

const OutingFormPage: React.FC = () => {
  const { outingId } = useParams<{ outingId: string }>();
  const navigate = useNavigate();
  
  const addOuting = useAppStore(state => state.addOuting);
  const updateOuting = useAppStore(state => state.updateOuting);
  
  const isEditMode = Boolean(outingId);
  const outing = useAppStore(state => 
    isEditMode && outingId ? state.data.outings.find(o => o.id === outingId) : null
  );

  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [errors, setErrors] = useState<{ name?: string; participants?: string }>({});

  useEffect(() => {
    if (isEditMode && outing) {
      setName(outing.name);
      setDate(new Date(outing.date).toISOString().split('T')[0]);
      setParticipants(outing.participants);
    }
  }, [isEditMode, outing]);

  const getParticipantUsage = (participantId: string): boolean => {
    if (!outing) return false;
    return outing.expenses.some(expense => 
      expense.payerId === participantId || 
      expense.items.some(item => item.assignedParticipantIds.includes(participantId))
    );
  };

  const validate = (): boolean => {
    const newErrors: { name?: string; participants?: string } = {};
    if (!name.trim()) {
      newErrors.name = 'Outing name is required.';
    }
    if (participants.length < 1) {
      newErrors.participants = 'At least one participant is required.';
    }
    if (participants.some(p => !p.name.trim())) {
      newErrors.participants = 'Participant names cannot be empty.';
    }
    const participantNames = participants.map(p => p.name.trim().toLowerCase());
    if (new Set(participantNames).size !== participantNames.length) {
      newErrors.participants = 'Participant names must be unique.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEditMode) {
      updateOuting(outingId!, { name, date, participants });
      navigate(`/outing/${outingId}`);
    } else {
      const newOutingId = addOuting({ name, date, participants });
      navigate(`/outing/${newOutingId}`);
    }
  };
  
  const handleCancel = () => {
      if (isEditMode) {
          navigate(`/outing/${outingId}`);
      } else {
          navigate('/home');
      }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Header 
        title={isEditMode ? 'Edit Outing' : 'Create Outing'} 
        backTo={isEditMode ? `/outing/${outingId}` : '/home'} 
        showUndoRedo
      />
      <PageWrapper footer={
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={handleCancel} fullWidth>Cancel</Button>
          <Button type="submit" fullWidth>Save Outing</Button>
        </div>
      }>
        <div className="space-y-6">
          <Input
            label="Outing Name"
            id="outing-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            placeholder="e.g., Summer Trip to Dahab"
          />
          <Input
            label="Date"
            id="outing-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <ParticipantEditor
            participants={participants}
            setParticipants={setParticipants}
            getParticipantUsage={getParticipantUsage}
          />
          {errors.participants && <p className="text-sm text-brand-danger font-semibold">⚠️ {errors.participants}</p>}
        </div>
      </PageWrapper>
    </form>
  );
};

export default OutingFormPage;
