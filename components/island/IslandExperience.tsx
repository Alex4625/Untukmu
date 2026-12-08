'use client';

import { useEffect, useRef } from 'react';
import { getSpawnPoint } from '@/lib/islandTerrain';
import type { Letter, Plan, QuizQuestion } from '@/lib/types';
import { useAudio } from '@/components/PersistentAudioPlayer';
import { useIslandStore, type CmsModalTab } from '@/store/useIslandStore';
import { IslandCanvas } from './IslandCanvas';
import { CmsCollectionModal } from './hud/CmsCollectionModal';
import { FinaleLetterModal } from './hud/FinaleLetterModal';
import { GameHud } from './hud/GameHud';
import { LocationGalleryModal } from './hud/LocationGalleryModal';
import { LockedIslandOverlay } from './hud/LockedIslandOverlay';
import { MinimapModal } from './hud/MinimapModal';
import { TitleOverlay } from './hud/TitleOverlay';
import { ToastStack } from './hud/ToastStack';

export interface IslandExperienceProps {
  isLocked?: boolean;
  unlockIso?: string;
  isPreview?: boolean;
  initialTab?: CmsModalTab;
  initialFinale?: boolean;
  finalMessage?: string | null;
  birthdayMessage?: string | null;
  letters?: Letter[];
  quizQuestions?: QuizQuestion[];
  plans?: Plan[];
}

export function IslandExperience({
  isLocked = false,
  unlockIso = '2026-12-09T16:00:00.000Z',
  isPreview = false,
  initialTab = null,
  initialFinale = false,
  finalMessage = null,
  birthdayMessage = null,
  letters = [],
  quizQuestions = [],
  plans = [],
}: IslandExperienceProps) {
  const joystickRef = useRef({ x: 0, y: 0 });
  const playerPosRef = useRef(getSpawnPoint());
  const cameraYawRef = useRef(0);
  const blowCandleRef = useRef<(() => void) | null>(null);
  const { play } = useAudio();
  const setActiveCmsModal = useIslandStore((s) => s.setActiveCmsModal);
  const setPhase = useIslandStore((s) => s.setPhase);

  useEffect(() => {
    if (isLocked) return;
    if (initialFinale) {
      setPhase('FINALE_LETTER');
    } else if (initialTab) {
      setPhase('EXPLORING');
      setActiveCmsModal(initialTab);
    }
  }, [isLocked, initialFinale, initialTab, setActiveCmsModal, setPhase]);

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#DCE8EC]">
      <IslandCanvas
        joystickRef={joystickRef}
        playerPosRef={playerPosRef}
        cameraYawRef={cameraYawRef}
        blowCandleRef={blowCandleRef}
        isLocked={isLocked}
      />

      {isLocked ? (
        <LockedIslandOverlay unlockIso={unlockIso} />
      ) : (
        <>
          <ToastStack />
          <TitleOverlay onStartMusic={() => void play()} />
          <GameHud
            joystickRef={joystickRef}
            playerPosRef={playerPosRef}
            cameraYawRef={cameraYawRef}
            onBlowCandle={() => blowCandleRef.current?.()}
            isPreview={isPreview}
          />
          <LocationGalleryModal />
          <MinimapModal playerPos={playerPosRef.current} />
          <CmsCollectionModal
            letters={letters}
            quizQuestions={quizQuestions}
            plans={plans}
          />
          <FinaleLetterModal
            letters={letters}
            finalMessage={finalMessage}
            birthdayMessage={birthdayMessage}
          />
        </>
      )}
    </main>
  );
}
