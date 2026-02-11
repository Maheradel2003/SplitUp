
import { useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

export const useOuting = () => {
  const { outingId } = useParams<{ outingId: string }>();
  const getOuting = useAppStore(state => state.getOuting);
  const outing = outingId ? getOuting(outingId) : undefined;
  return { outing, outingId };
};
