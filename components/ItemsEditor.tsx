
import React, { useState } from 'react';
import { Item, Participant } from '../types';
import { generateId } from '../utils';
import Input from './common/Input';
import Button from './common/Button';
import Avatar from './common/Avatar';

interface ItemsEditorProps {
  items: Item[];
  setItems: (items: Item[]) => void;
  participants: Participant[];
}

const ItemsEditor: React.FC<ItemsEditorProps> = ({ items, setItems, participants }) => {
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);

  const handleAddItem = () => {
    const newItem: Item = {
      id: generateId(),
      name: '',
      pricePiasters: 0,
      assignedParticipantIds: [],
    };
    setItems([...items, newItem]);
    setFocusedItemId(newItem.id);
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
  
  const handleDuplicateItem = (itemId: string) => {
    const originalItem = items.find(i => i.id === itemId);
    const originalIndex = items.findIndex(i => i.id === itemId);
    if (!originalItem || originalIndex === -1) return;

    let baseName = originalItem.name.replace(/ \(\d+\)$/, '').trim();
    if (!baseName) baseName = "Item";
    let nextNumber = 2;
    let newName = `${baseName} (${nextNumber})`;
    const allNames = new Set(items.map(i => i.name));
    while(allNames.has(newName)) {
        nextNumber++;
        newName = `${baseName} (${nextNumber})`;
    }
    
    const duplicatedItem: Item = {
      ...originalItem,
      id: generateId(),
      name: newName,
    };
    
    const newItems = [
      ...items.slice(0, originalIndex + 1),
      duplicatedItem,
      ...items.slice(originalIndex + 1)
    ];

    setItems(newItems);
    setFocusedItemId(duplicatedItem.id);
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
      <h3 className="text-lg font-medium text-brand-text">Item Details</h3>
      {items.length === 0 && (
        <p className="text-brand-muted text-center py-4">No items added yet.</p>
      )}
      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="bg-brand-dark p-4 rounded-lg border border-brand-border">
            <div className="flex items-start gap-2 mb-3">
              <Input
                label="Item Name"
                id={`item-name-${item.id}`}
                value={item.name}
                onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                placeholder="e.g., Pizza"
                className="!mb-0"
                ref={inputEl => {
                  if (inputEl && item.id === focusedItemId) {
                    inputEl.focus();
                    inputEl.select();
                    setFocusedItemId(null);
                  }
                }}
              />
              <Input
                label="Price (EGP)"
                id={`item-price-${item.id}`}
                type="number"
                step="0.01"
                value={item.pricePiasters / 100}
                onChange={(e) => handlePriceChange(item.id, e.target.value)}
                placeholder="e.g., 150.50"
                className="!mb-0 w-32"
              />
               <div className="flex items-center mt-7">
                <button
                    type="button"
                    onClick={() => handleDuplicateItem(item.id)}
                    className="text-brand-muted hover:text-white p-2 rounded-full"
                    title="Duplicate Item"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                </button>
                <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-brand-danger hover:text-red-400 p-2 rounded-full"
                    title="Remove Item"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                    </svg>
                </button>
              </div>
            </div>
            
            <div className="mb-2">
              <label className="block text-sm font-medium text-brand-muted">For:</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {participants.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => handleParticipantToggle(item.id, p.id)}
                    className={`px-2 py-1 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 border-2 ${
                      item.assignedParticipantIds.includes(p.id)
                        ? 'bg-brand-primary border-brand-primary text-brand-dark'
                        : 'bg-brand-surface border-brand-border text-brand-text hover:border-brand-muted'
                    }`}
                  >
                    <Avatar name={p.name} size="sm" className="w-5 h-5 text-xs" />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button type="button" variant="secondary" onClick={handleAddItem} fullWidth>
        + Add Another Item
      </Button>
    </div>
  );
};

export default ItemsEditor;
