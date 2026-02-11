
import { useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

export const useOuting = () => {
  const { outingId } = useParams<{ outingId: string }>();
  // This selector directly subscribes to changes for the specific outing.
  // Zustand will shallow-compare the result (the outing object or undefined).
  // When the outing is updated, a new outing object is created in the store,
  // so the reference changes, and the component re-renders.
  const outing = useAppStore(state => 
    outingId ? state.data.outings.find(o => o.id === outingId) : undefined
  );
  return { outing, outingId };
};
