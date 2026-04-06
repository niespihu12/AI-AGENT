'use client';

import { useCallback } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'motion/react';
import { useSessionContext } from '@livekit/components-react';
import { toast } from 'sonner';
import type { AppConfig } from '@/app-config';
import { AgentSessionView_01 } from '@/components/agents-ui/blocks/agent-session-view-01';
import { WelcomeView } from '@/components/app/welcome-view';
import { useSecureMediaContext } from '@/hooks/use-secure-media-context';

const MotionWelcomeView = motion.create(WelcomeView);
const MotionSessionView = motion.create(AgentSessionView_01);

const VIEW_MOTION_PROPS = {
  variants: {
    visible: {
      opacity: 1,
    },
    hidden: {
      opacity: 0,
    },
  },
  initial: 'hidden',
  animate: 'visible',
  exit: 'hidden',
  transition: {
    duration: 0.5,
    ease: 'linear',
  },
};

interface ViewControllerProps {
  appConfig: AppConfig;
}

export function ViewController({ appConfig }: ViewControllerProps) {
  const { isConnected, start } = useSessionContext();
  const { resolvedTheme } = useTheme();
  const canUseSecureMedia = useSecureMediaContext();

  const handleStartSession = useCallback(async () => {
    try {
      await start();
    } catch (error) {
      console.error(error);
      toast.error('No fue posible iniciar la sesion', {
        description: 'Revisa la conexion de LiveKit y vuelve a intentarlo.',
      });
    }
  }, [start]);

  return (
    <AnimatePresence mode="wait">
      {!isConnected && (
        <MotionWelcomeView
          key="welcome"
          {...VIEW_MOTION_PROPS}
          startButtonText={canUseSecureMedia ? appConfig.startButtonText : 'Abrir chat'}
          onStartCall={handleStartSession}
          helperMessage={
            canUseSecureMedia
              ? undefined
              : 'El chat ya funciona aqui. Para usar el microfono necesitas abrir el sitio por HTTPS o desde localhost.'
          }
        />
      )}
      {isConnected && (
        <MotionSessionView
          key="session-view"
          {...VIEW_MOTION_PROPS}
          preConnectMessage={
            canUseSecureMedia
              ? undefined
              : 'Sesion iniciada en modo chat. El microfono se habilita cuando abras el sitio por HTTPS o localhost.'
          }
          supportsChatInput={appConfig.supportsChatInput}
          supportsMicrophoneInput={canUseSecureMedia}
          supportsVideoInput={appConfig.supportsVideoInput && canUseSecureMedia}
          supportsScreenShare={appConfig.supportsScreenShare && canUseSecureMedia}
          isPreConnectBufferEnabled={appConfig.isPreConnectBufferEnabled}
          audioVisualizerType={appConfig.audioVisualizerType}
          audioVisualizerColor={
            resolvedTheme === 'dark'
              ? appConfig.audioVisualizerColorDark
              : appConfig.audioVisualizerColor
          }
          audioVisualizerColorShift={appConfig.audioVisualizerColorShift}
          audioVisualizerBarCount={appConfig.audioVisualizerBarCount}
          audioVisualizerGridRowCount={appConfig.audioVisualizerGridRowCount}
          audioVisualizerGridColumnCount={appConfig.audioVisualizerGridColumnCount}
          audioVisualizerRadialBarCount={appConfig.audioVisualizerRadialBarCount}
          audioVisualizerRadialRadius={appConfig.audioVisualizerRadialRadius}
          audioVisualizerWaveLineWidth={appConfig.audioVisualizerWaveLineWidth}
          className="fixed inset-0"
        />
      )}
    </AnimatePresence>
  );
}
