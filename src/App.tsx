import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from '@/pages/Home/HomePage';
import { ChallengeLibraryPage } from '@/pages/ChallengeLibrary/ChallengeLibraryPage';
import { DomainPage } from '@/pages/Domain/DomainPage';
import { ChallengePage } from '@/pages/Challenge/ChallengePage';
import { PassportPage } from '@/pages/Passport/PassportPage';
import { ResultsPage } from '@/pages/Results/ResultsPage';
import { SettingsPage } from '@/pages/Settings/SettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<ChallengeLibraryPage />} />
          <Route path="/domain/:domainId" element={<DomainPage />} />
          <Route path="/challenge/:slug" element={<ChallengePage />} />
          <Route path="/passport" element={<PassportPage />} />
          <Route path="/results/:challengeId" element={<ResultsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
};

export default App;
