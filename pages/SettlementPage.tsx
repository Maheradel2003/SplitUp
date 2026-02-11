
import React, { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useOuting } from '../hooks/useOuting';
import { calculateBalances, generateSettlementTransactions, hasAnyUnassigned } from '../services/calculationService';
import { formatCurrency } from '../utils';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';

const SettlementPage: React.FC = () => {
  const { outing, outingId } = useOuting();

  const { balances, transactions, participantMap } = useMemo(() => {
    if (!outing) return { balances: [], transactions: [], participantMap: {} };
    
    const participantMap = outing.participants.reduce((map, p) => {
      map[p.id] = p.name;
      return map;
    }, {} as Record<string, string>);

    const balances = calculateBalances(outing);
    const transactions = generateSettlementTransactions(balances);

    return { balances, transactions, participantMap };
  }, [outing]);

  const unassignedWarning = outing ? hasAnyUnassigned(outing) : false;

  const getSettlementText = (): string => {
    let text = `*Settlement for ${outing?.name}*\n\n`;
    text += "*GROUP BALANCES:*\n";
    balances.forEach(b => {
      const name = participantMap[b.participantId];
      const balanceText = b.balance >= 0 ? `gets back ${formatCurrency(b.balance)}` : `owes ${formatCurrency(Math.abs(b.balance))}`;
      text += `- ${name}: ${balanceText}\n`;
    });
    text += "\n*HOW TO SETTLE UP:*\n";
    if (transactions.length === 0) {
      text += "Everyone is settled up!\n";
    } else {
      transactions.forEach(t => {
        text += `- ${participantMap[t.fromId]} pays ${participantMap[t.toId]} ${formatCurrency(t.amountPiasters)}\n`;
      });
    }

    if (unassignedWarning) {
        text += "\n\n_NOTE: Balances may be inaccurate due to unassigned items._";
    }

    return text;
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(getSettlementText());
    alert('Settlement copied to clipboard!');
  };
  
   const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Settlement for ${outing?.name}`,
        text: getSettlementText(),
      }).catch(console.error);
    } else {
      handleCopyToClipboard();
    }
  };


  if (!outing) {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <Header title="Settlement" backTo={`/outing/${outingId}`} showUndoRedo />
      <PageWrapper footer={
        <div className="space-y-3">
          <Button onClick={handleShare} fullWidth size="lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
            Share via WhatsApp
          </Button>
          <Button onClick={handleCopyToClipboard} fullWidth variant="secondary">
            Copy Text Summary
          </Button>
        </div>
      }>
        <div className="space-y-8">
            {unassignedWarning && (
            <div className="bg-brand-warning-bg border border-brand-warning/50 text-brand-warning p-3 rounded-lg flex items-start gap-2 text-sm" role="alert">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.351-1.21 2.988 0l4.313 8.23c.636 1.21-.29 2.671-1.494 2.671H5.438c-1.204 0-2.13-1.461-1.494-2.671l4.313-8.23zM9 11a1 1 0 112 0v2a1 1 0 11-2 0v-2zm1-4a1 1 0 00-1 1v1a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p>Some items are unassigned. Balances may be inaccurate.</p>
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold uppercase text-brand-muted tracking-wider mb-3">Group Balances</h2>
            <div className="bg-brand-surface rounded-xl border border-brand-border p-2 space-y-1">
                {balances.map(b => (
                    <div key={b.participantId} className="flex justify-between items-center p-2 rounded-md">
                        <div className="flex items-center gap-3">
                            <Avatar name={participantMap[b.participantId]} size="md" />
                            <span className="font-semibold text-brand-text">{participantMap[b.participantId]}</span>
                        </div>
                        <div className={`font-bold text-lg ${b.balance >= 0 ? 'text-brand-primary' : 'text-brand-danger'}`}>
                            {b.balance >= 0 ? '+' : ''}{formatCurrency(b.balance)}
                        </div>
                    </div>
                ))}
            </div>
          </div>
          
          <div>
            <h2 className="text-sm font-bold uppercase text-brand-muted tracking-wider mb-3">How to Settle Up</h2>
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <div className="bg-brand-surface border border-brand-border p-6 rounded-xl text-center">
                  <p className="text-2xl">🎉</p>
                  <p className="text-brand-muted font-semibold mt-2">Everyone is settled up!</p>
                </div>
              ) : (
                transactions.map((t, i) => (
                  <div key={i} className="bg-brand-surface border border-brand-border p-4 rounded-xl flex items-center justify-between gap-2 relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-brand-danger to-transparent"></div>
                    <div className="flex flex-col items-center text-center">
                        <Avatar name={participantMap[t.fromId]} size="md" />
                        <span className="text-xs text-brand-muted mt-1">{participantMap[t.fromId]}</span>
                    </div>
                    
                    <div className="flex flex-col items-center text-center flex-shrink-0">
                        <span className="text-xs text-brand-muted">pays</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-muted my-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                        <span className="font-bold text-lg text-brand-primary">
                            {formatCurrency(t.amountPiasters)}
                        </span>
                    </div>

                    <div className="flex flex-col items-center text-center">
                        <Avatar name={participantMap[t.toId]} size="md" />
                        <span className="text-xs text-brand-muted mt-1">{participantMap[t.toId]}</span>
                    </div>
                     <div className="absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-brand-primary to-transparent"></div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </PageWrapper>
    </>
  );
};

export default SettlementPage;
