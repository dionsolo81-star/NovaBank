import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Plus, X, Wallet, CheckCircle, AlertCircle, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export default function Accounts() {
  const { accounts, currency, createAccount, refreshAccounts } = useAuth();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [newAccType, setNewAccType] = useState('Everyday Checking');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Deposit / Withdraw modal state
  const [txModal, setTxModal] = useState(null); // { type: 'deposit'|'withdraw', account }
  const [txAmount, setTxAmount] = useState('');
  const [txDescription, setTxDescription] = useState('');
  const [txLoading, setTxLoading] = useState(false);
  const [txFeedback, setTxFeedback] = useState(null);

  const openTxModal = (type, account) => {
    setTxModal({ type, account });
    setTxAmount('');
    setTxDescription('');
    setTxFeedback(null);
  };

  const closeTxModal = () => {
    setTxModal(null);
    setTxFeedback(null);
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    const amount = parseFloat(txAmount);
    if (!amount || amount <= 0) {
      setTxFeedback({ type: 'error', text: 'Please enter a valid amount.' });
      return;
    }
    setTxLoading(true);
    setTxFeedback(null);
    try {
      const endpoint = `/api/transactions/${txModal.type}`;
      await api.post(endpoint, {
        account_id: txModal.account.id,
        amount,
        description: txDescription || (txModal.type === 'deposit' ? 'Deposit' : 'Withdrawal'),
      });
      await refreshAccounts();
      setTxFeedback({
        type: 'success',
        text: `${txModal.type === 'deposit' ? 'Deposit' : 'Withdrawal'} of ${formatVal(amount)} was successful.`,
      });
      setTimeout(() => closeTxModal(), 2000);
    } catch (err) {
      setTxFeedback({ type: 'error', text: err.message || 'Transaction failed.' });
    } finally {
      setTxLoading(false);
    }
  };

  // Aggregate balance
  const totalBalance = accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  const formatVal = (num) => {
    const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rate = currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleOpenAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await createAccount(newAccType);
      setFeedback({
        type: 'success',
        text: `Account created successfully! Account Number: ${res.account_number}`
      });
      setTimeout(() => {
        setModalOpen(false);
        setFeedback(null);
      }, 2000);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to open account.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Accounts</p>
          <h1>Your balances</h1>
          <p>Everyday, savings, and investment cash — all mock data.</p>
        </div>
        <button className="btn btn-pill btn-pill-blue" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Open Account
        </button>
      </div>

      {/* Net Liquid Card */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p className="balance-label" style={{ fontSize: '10px' }}>Net Liquid (Demo)</p>
          <p className="balance-amount" style={{ fontSize: '32px', margin: 0 }}>{formatVal(totalBalance)}</p>
        </div>
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '300px',
          height: '100%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 80%)',
          pointerEvents: 'none'
        }} />
      </div>

      {/* Accounts Grid */}
      <div className="account-cards-grid">
        {accounts.map((acc, index) => {
          const checkingType = acc.account_type.toLowerCase().includes('checking');
          const savingsType = acc.account_type.toLowerCase().includes('savings');
          const cardClass = checkingType ? 'checking' : savingsType ? 'savings' : 'brokerage';
          
          return (
            <div key={acc.id} className={`account-card glass-panel ${cardClass}`} style={{ height: 'auto', minHeight: '180px', padding: '24px' }}>
              <div className="account-card-header">
                <div>
                  <p className="account-card-name">{acc.account_type}</p>
                  <p className="account-card-number">Account: {acc.account_number}</p>
                </div>
                <span className={`account-card-badge ${index === 0 ? 'primary' : ''}`}>
                  {index === 0 ? 'Primary' : 'Active'}
                </span>
              </div>
              <div style={{ marginTop: '12px' }}>
                <p className="account-card-balance" style={{ fontSize: '28px', marginBottom: '16px' }}>{formatVal(parseFloat(acc.balance))}</p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn btn-pill btn-pill-green"
                    style={{ fontSize: '12px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    onClick={() => openTxModal('deposit', acc)}
                  >
                    <ArrowDownLeft size={13} /> Deposit
                  </button>
                  <button
                    className="btn btn-pill"
                    style={{ fontSize: '12px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}
                    onClick={() => openTxModal('withdraw', acc)}
                  >
                    <ArrowUpRight size={13} /> Withdraw
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '48px',
            color: 'var(--text-secondary)'
          }} className="glass-panel">
            <Wallet size={40} style={{ color: 'var(--accent-blue)', marginBottom: '16px' }} />
            <h4 style={{ color: '#fff', marginBottom: '8px' }}>No Active Bank Accounts</h4>
            <p style={{ fontSize: '13px', marginBottom: '16px' }}>Open a new checking, savings, or brokerage account to begin banking with NovaBank.</p>
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>Open New Account</button>
          </div>
        )}
      </div>

      {/* Open Account Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3 className="modal-title">Open New Account</h3>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {feedback && (
              <div className={feedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '16px' }}>
                {feedback.type === 'error' ? <AlertCircle size={14} style={{ marginRight: '6px' }} /> : <CheckCircle size={14} style={{ marginRight: '6px' }} />}
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleOpenAccount}>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="account-type-select">Account Type</label>
                <select 
                  id="account-type-select"
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value)}
                  style={{ width: '100%' }}
                  disabled={loading || (feedback && feedback.type === 'success')}
                >
                  <option value="Everyday Checking">Everyday Checking (Standard)</option>
                  <option value="High-Yield Savings">High-Yield Savings (Interest)</option>
                  <option value="Investment Cash">Investment Cash (Brokerage)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setModalOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading || (feedback && feedback.type === 'success')}
                >
                  {loading ? 'Creating...' : 'Confirm & Open'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deposit / Withdraw Modal */}
      {txModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3 className="modal-title">
                {txModal.type === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
              </h3>
              <button className="modal-close-btn" onClick={closeTxModal} disabled={txLoading}>
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Account: <strong style={{ color: '#fff' }}>{txModal.account.account_type}</strong>
              &nbsp;(•••• {txModal.account.account_number.slice(-4)})
              &nbsp;— Balance: <strong style={{ color: '#fff' }}>{formatVal(parseFloat(txModal.account.balance))}</strong>
            </p>

            {txFeedback && (
              <div className={txFeedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
                {txFeedback.type === 'error'
                  ? <AlertCircle size={14} style={{ marginRight: '6px', flexShrink: 0 }} />
                  : <CheckCircle size={14} style={{ marginRight: '6px', flexShrink: 0 }} />}
                {txFeedback.text}
              </div>
            )}

            <form onSubmit={handleTransaction}>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label" htmlFor="tx-amount">Amount</label>
                <input
                  id="tx-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  disabled={txLoading || txFeedback?.type === 'success'}
                  required
                  style={{ width: '100%' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="tx-desc">Description (optional)</label>
                <input
                  id="tx-desc"
                  type="text"
                  placeholder={txModal.type === 'deposit' ? 'e.g. Paycheck' : 'e.g. Rent payment'}
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  disabled={txLoading || txFeedback?.type === 'success'}
                  style={{ width: '100%' }}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeTxModal} disabled={txLoading}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={txLoading || txFeedback?.type === 'success'}
                  style={txModal.type === 'withdraw' ? { background: 'linear-gradient(135deg, #ef4444, #dc2626)' } : {}}
                >
                  {txLoading
                    ? 'Processing...'
                    : txModal.type === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdrawal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
