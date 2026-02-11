
import React, { useMemo } from 'react';
import { useOuting } from '../hooks/useOuting';
import { calculateBalances, generateSettlementTransactions, hasAnyUnassigned } from '../services/calculationService';
import { formatCurrency } from '../utils';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import NotFoundPage from './NotFoundPage';

const NameAvatar: React.FC<{name: string}> = ({name}) => (
    <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary-500 to-brand-secondary-500 flex items-center justify-center text-white font-bold text-lg">
            {name.charAt(0).toUpperCase()}
        </div>
        <span className="font-semibold text-brand-dark dark:text-slate-100">{name}</span>
    </div>
)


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
    text += "*Summary:*\n";
    balances.forEach(b => {
      const name = participantMap[b.participantId];
      const balanceText = b.balance >= 0 ? `gets back ${formatCurrency(b.balance)}` : `owes ${formatCurrency(Math.abs(b.balance))}`;
      text += `- ${name}: Paid ${formatCurrency(b.paid)}, Owed ${formatCurrency(b.owed)} -> ${balanceText}\n`;
    });
    text += "\n*Transactions to Settle Up:*\n";
    if (transactions.length === 0) {
      text += "Everyone is settled up!\n";
    } else {
      transactions.forEach(t => {
        text += `- ${participantMap[t.fromId]} pays ${participantMap[t.toId]} ${formatCurrency(t.amountPiasters)}\n`;
      });
    }

    if (unassignedWarning) {
        text += "\n\n_Note: This settlement may be inaccurate due to unassigned amounts in some expenses._";
    }

    return text;
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(getSettlementText());
    alert('Settlement copied to clipboard!');
  };

  if (!outing) {
    return <NotFoundPage />;
  }

  return (
    <>
      <Header title="Settlement" backTo={`/outing/${outingId}`} />
      <PageWrapper footer={
        <Button onClick={handleCopyToClipboard} fullWidth size="lg">
          Copy for WhatsApp
        </Button>
      }>
        <div className="space-y-8">
            {unassignedWarning && (
            <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-700 p-4 rounded-r-lg" role="alert">
                <p className="font-bold">May be inaccurate</p>
                <p>This settlement is calculated with unassigned amounts. Please review expenses.</p>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold mb-3 text-brand-dark dark:text-slate-100">Summary</h2>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                  <thead className="text-xs text-brand-muted dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-700">
                    <tr>
                      <th scope="col" className="px-4 py-3">Name</th>
                      <th scope="col" className="px-4 py-3 text-right">Paid</th>
                      <th scope="col" className="px-4 py-3 text-right">Owed</th>
                      <th scope="col" className="px-4 py-3 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {balances.map(b => (
                      <tr key={b.participantId} className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 last:border-b-0">
                        <td className="px-4 py-3 font-medium text-brand-dark dark:text-slate-100 whitespace-nowrap">{participantMap[b.participantId]}</td>
                        <td className="px-4 py-3 text-right">{formatCurrency(b.paid)}</td>
                        <td className="px-4 py-3 text-right">{formatCurrency(b.owed)}</td>
                        <td className={`px-4 py-3 text-right font-bold ${b.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {b.balance >= 0 ? '+' : ''}{formatCurrency(b.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-bold mb-3 text-brand-dark dark:text-slate-100">Transactions to Settle Up</h2>
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm text-center">
                  <p className="text-brand-muted dark:text-slate-400">🎉 Everyone is settled up!</p>
                </div>
              ) : (
                transactions.map((t, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm flex items-center justify-between gap-2">
                    <NameAvatar name={participantMap[t.fromId]} />
                    
                    <div className="flex flex-col items-center text-center flex-shrink-0">
                        <span className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-brand-primary-500 to-brand-secondary-500">
                            {formatCurrency(t.amountPiasters)}
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-muted dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </div>

                    <NameAvatar name={participantMap[t.toId]} />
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
