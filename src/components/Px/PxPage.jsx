import React, { useEffect, useState } from 'react';
import PxNavbar from '../navbar/PxNavbar';
import PxDailyEntry from '../Px/Px/PxDailyEntry';
import PxSummaryAdmin from './Px/PxSummaryAdmin';
import PxPaymentUser from './Px/PxPaymentUser';
import PxSummaryUser from './Px/PxSummaryUser';

export default function PxPage({
  user,
  darkMode = false,
  onBackHome,
  onToggleDarkMode,
  onLogout,
}) {
  const role = String(user?.type_user || '').toLowerCase();
  const isPxAdmin = role === 'admin' || role === 'adminpx';

  const [activePxTab, setActivePxTab] = useState(
    isPxAdmin ? 'daily-entry' : 'pay-user'
  );
  const [syncing, setSyncing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!isPxAdmin && (activePxTab === 'daily-entry' || activePxTab === 'summary-admin')) {
      setActivePxTab('pay-user');
    }
  }, [isPxAdmin, activePxTab]);

  const handleSync = () => {
    setSyncing(true);
    setRefreshTrigger((prev) => prev + 1);
    setTimeout(() => setSyncing(false), 500);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        darkMode
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#eef2f7] text-slate-900'
      }`}
    >
      <PxNavbar
        user={user}
        activePxTab={activePxTab}
        onSelectPxTab={setActivePxTab}
        onBackHome={onBackHome}
        onSync={handleSync}
        syncing={syncing}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onLogout={onLogout}
      />

      {activePxTab === 'daily-entry' && isPxAdmin && (
        <PxDailyEntry
          user={user}
          darkMode={darkMode}
          refreshTrigger={refreshTrigger}
          onGoToSummaryTable={() => setActivePxTab('summary-admin')}
        />
      )}

      {activePxTab === 'summary-admin' && isPxAdmin && (
        <PxSummaryAdmin
          user={user}
          darkMode={darkMode}
          refreshTrigger={refreshTrigger}
        />
      )}

      {activePxTab === 'pay-user' && (
        <PxPaymentUser
          user={user}
          darkMode={darkMode}
          refreshTrigger={refreshTrigger}
        />
      )}

      {activePxTab === 'summary-user' && (
        <PxSummaryUser
          user={user}
          darkMode={darkMode}
          refreshTrigger={refreshTrigger}
          onGoToPay={() => setActivePxTab('pay-user')}
        />
      )}
    </div>
  );
}