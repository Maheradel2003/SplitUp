
import React from 'react';
import { Item, Participant } from '../types';
import { generateId } from '../utils';
import Input from './common/Input';
import Button from './common/Button';

interface ItemsEditorProps {
  items: Item[];
  setItems: (items: Item[]) => void;
  participants: Participant[];
}

const ItemsEditor: React.FC<ItemsEditorProps> = ({ items, setItems, participants }) => {
  const handleAddItem = () => {
    const newItem: Item = {
      id: generateId(),
      name: '',
      pricePiasters: 0,
      assignedParticipantIds: participants.length > 0 ? [participants[0].id] : [],
    };
    setItems([...items, newItem]);
  };

  const handleUpdateItem = (id: string, field: keyof Item, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  
  const handlePriceChange = (id: string, value: string) => {
    const priceInPiasters = Math.round(parseFloat(value) * 100);
    handleUpdateItem(id, 'pricePiasters', isNaN(priceInPiasters) ? 0 : priceInPiasters);
  }

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleParticipantToggle = (itemId: string, participantId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    const isAssigned = item.assignedParticipantIds.includes(participantId);
    let newAssignedIds;

    if (isAssigned) {
      newAssignedIds = item.assignedParticipantIds.filter(id => id !== participantId);
    } else {
      newAssignedIds = [...item.assignedParticipantIds, participantId];
    }
    
    handleUpdateItem(itemId, 'assignedParticipantIds', newAssignedIds);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200">Items</h3>
      {items.length === 0 && (
        <p className="text-slate-500 dark:text-slate-400 text-center py-4">No items added yet.</p>
      )}
      <div className="space-y-6">
        {items.map(item => (
          <div key={item.id} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-start gap-2 mb-3">
              <Input
                label="Item Name"
                id={`item-name-${item.id}`}
                value={item.name}
                onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                placeholder="e.g., Pizza"
                className="!mb-0"
              />
              <Input
                label="Price (EGP)"
                id={`item-price-${item.id}`}
                type="number"
                step="0.01"
                value={item.pricePiasters / 100}
                onChange={(e) => handlePriceChange(item.id, e.target.value)}
                placeholder="e.g., 150.50"
                className="!mb-0"
              />
              <button
                type="button"
                onClick={() => handleRemoveItem(item.id)}
                className="text-red-500 hover:text-red-700 p-2 rounded-full mt-5"
                title="Remove Item"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            
            <div className="mb-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Assigned To:</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {participants.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => handleParticipantToggle(item.id, p.id)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                      item.assignedParticipantIds.includes(p.id)
                        ? 'bg-gradient-to-r from-brand-primary-500 to-brand-secondary-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-500'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button type="button" variant="secondary" onClick={handleAddItem} fullWidth>
        Add Item
      </Button>
    </div>
  );
};

export default ItemsEditor;
