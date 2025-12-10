import React from 'react';
import { useGameStore } from './stores/gameStore';
import { MainLayout } from './components/layout/MainLayout';
import { HexGrid } from './components/game/HexGrid';
import { MainMenu } from './components/layout/MainMenu';

const App: React.FC = () => {
  const gameStatus = useGameStore(state => state.gameStatus);

  return (
    <>
      <MainMenu />
      {gameStatus === 'playing' && (
        <MainLayout>
          <HexGrid />
        </MainLayout>
      )}
    </>
  );
};

export default App;
