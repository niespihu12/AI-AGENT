'use client';

import { useEffect, useState } from 'react';
import { useMaybeRoomContext, useSessionContext } from '@livekit/components-react';
import { FileText, Robot, Tag, X } from '@phosphor-icons/react';

const AION_PINK = '#E91E63';
const AION_CYAN = '#00BCD4';
const AION_WHITE = '#FFFFFF';

interface AgentCard {
  name: string;
  image_url: string;
  industry: string;
  tagline: string;
  summary: string;
}

interface AgentsSidePanelProps {
  agents: AgentCard[];
  isConnected: boolean;
  onClose: () => void;
}

function AgentsSidePanel({ agents, isConnected, onClose }: AgentsSidePanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (selectedIdx >= agents.length) {
      setSelectedIdx(0);
    }
  }, [agents.length, selectedIdx]);

  if (!isConnected || agents.length === 0) {
    return null;
  }

  const hasMultiple = agents.length > 1;
  const safeSelectedIdx = Math.min(selectedIdx, agents.length - 1);
  const current = agents[safeSelectedIdx];

  if (!current) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        right: '28px',
        transform: 'translateY(-50%)',
        zIndex: 50,
        width: '420px',
        maxHeight: '90vh',
        animation: 'panelSlideIn 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        style={{
          background: AION_WHITE,
          borderRadius: '24px',
          boxShadow:
            '0 24px 64px rgba(233, 30, 99, 0.14), 0 8px 24px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 188, 212, 0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #E91E63 0%, #00BCD4 100%)',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(8px)',
              }}
            >
              <Robot weight="duotone" size={22} color="#ffffff" />
            </div>
            <div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: AION_WHITE,
                  textTransform: 'uppercase',
                  letterSpacing: '1.2px',
                }}
              >
                {hasMultiple ? `${agents.length} Agentes` : 'Agente AION'}
              </div>
              <div
                style={{
                  fontSize: '11.5px',
                  color: 'rgba(255, 255, 255, 0.75)',
                  marginTop: '2px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                }}
              >
                Plataforma AOS
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '10px',
              width: '34px',
              height: '34px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: AION_WHITE,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
            }}
          >
            <X weight="bold" size={15} />
          </button>
        </div>

        {hasMultiple && (
          <div
            style={{
              display: 'flex',
              gap: '8px',
              padding: '14px 20px 10px',
              overflowX: 'auto',
              background: '#fafafa',
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            {agents.map((a, i) => (
              <button
                key={a.name}
                onClick={() => setSelectedIdx(i)}
                style={{
                  padding: '7px 16px',
                  borderRadius: '10px',
                  border: i === safeSelectedIdx ? `1px solid ${AION_PINK}` : '1px solid #e5e5e5',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                  background:
                    i === safeSelectedIdx
                      ? `linear-gradient(135deg, ${AION_PINK} 0%, ${AION_CYAN} 100%)`
                      : AION_WHITE,
                  color: i === safeSelectedIdx ? AION_WHITE : '#71717a',
                  boxShadow:
                    i === safeSelectedIdx
                      ? '0 2px 10px rgba(233, 30, 99, 0.28)'
                      : '0 1px 2px rgba(0, 0, 0, 0.04)',
                }}
              >
                {a.name}
              </button>
            ))}
          </div>
        )}

        <div
          style={{
            overflowY: 'auto',
            padding: '24px',
            flex: 1,
          }}
        >
          <div
            style={{
              background: '#fafafa',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '20px',
              border: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '190px',
            }}
          >
            <img
              src={current.image_url}
              alt={current.name}
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: '260px',
                objectFit: 'contain',
                borderRadius: '12px',
                filter: 'drop-shadow(0 6px 20px rgba(0, 0, 0, 0.07))',
              }}
            />
          </div>

          <div
            style={{
              fontSize: '22px',
              fontWeight: '800',
              color: '#18181b',
              marginBottom: '8px',
              letterSpacing: '-0.4px',
              lineHeight: '1.2',
            }}
          >
            {current.name}
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: AION_CYAN,
              color: AION_WHITE,
              padding: '5px 14px',
              borderRadius: '8px',
              fontSize: '11.5px',
              fontWeight: '600',
              letterSpacing: '0.4px',
              marginBottom: '12px',
            }}
          >
            <Tag weight="bold" size={13} />
            {current.industry}
          </div>

          <div
            style={{
              fontSize: '13px',
              lineHeight: '1.55',
              color: AION_PINK,
              fontWeight: '600',
              marginBottom: '14px',
            }}
          >
            {current.tagline}
          </div>

          <div
            style={{
              background: '#fafafa',
              borderRadius: '14px',
              padding: '16px 18px',
              border: '1px solid #f0f0f0',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '10px',
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  background: 'rgba(0, 188, 212, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <FileText weight="duotone" size={16} color={AION_CYAN} />
              </div>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: '700',
                  color: AION_CYAN,
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                }}
              >
                Resumen del agente
              </div>
            </div>
            <div
              style={{
                fontSize: '13.5px',
                lineHeight: '1.7',
                color: '#3f3f46',
                fontWeight: '400',
              }}
            >
              {current.summary}
            </div>
          </div>
        </div>
      </div>

      <style>{`
				@keyframes panelSlideIn {
					from {
						opacity: 0;
						transform: translateY(-50%) translateX(80px);
					}
					to {
						opacity: 1;
						transform: translateY(-50%) translateX(0);
					}
				}
			`}</style>
    </div>
  );
}

export function RpcHandlers() {
  const room = useMaybeRoomContext();
  const { isConnected } = useSessionContext();
  const [agentsData, setAgentsData] = useState<AgentCard[] | null>(null);

  useEffect(() => {
    if (!isConnected) {
      setAgentsData(null);
    }
  }, [isConnected]);

  useEffect(() => {
    // Start each new call with the side panel hidden until showAgents RPC arrives.
    if (isConnected) {
      setAgentsData(null);
    }
  }, [isConnected, room?.name]);

  useEffect(() => {
    if (!room || !isConnected) {
      return;
    }

    const handleShowAgents = async (data: unknown): Promise<string> => {
      try {
        let payload: unknown;

        if (typeof data === 'string') {
          payload = JSON.parse(data);
        } else if (
          typeof data === 'object' &&
          data !== null &&
          'payload' in data &&
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (data as any).payload !== undefined
        ) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const rawPayload = (data as any).payload;
          payload = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload;
        } else {
          payload = data;
        }

        const parsed = payload as { agents?: unknown[] };
        const agents = parsed?.agents;

        if (!Array.isArray(agents) || agents.length === 0) {
          return 'Error: no agents provided';
        }

        const sanitized: AgentCard[] = agents.map((a) => {
          const card = a as Partial<AgentCard>;
          return {
            name: card.name || 'AGENTE',
            image_url: card.image_url || '',
            industry: card.industry || '',
            tagline: card.tagline || '',
            summary: card.summary || '',
          };
        });

        setAgentsData(sanitized);
        return 'Agent cards displayed';
      } catch (err) {
        return 'Error: ' + (err instanceof Error ? err.message : String(err));
      }
    };

    room.localParticipant.registerRpcMethod('client.showAgents', handleShowAgents);

    return () => {
      room.localParticipant.unregisterRpcMethod('client.showAgents');
    };
  }, [room, isConnected]);

  return (
    <>
      {agentsData && agentsData.length > 0 && (
        <AgentsSidePanel
          agents={agentsData}
          isConnected={isConnected}
          onClose={() => setAgentsData(null)}
        />
      )}
    </>
  );
}
