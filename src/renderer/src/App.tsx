import React, { useEffect, useState } from 'react'
import './App.css'
import { SessionPhase, SessionState } from './types/session'

const COLLAPSED_WIDTH = 200
const COLLAPSED_HEIGHT = 32
const EXPANDED_WIDTH = 480
const EXPANDED_HEIGHT = 320

const hudStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  background: 'rgba(15,15,15,0.92)',
  borderRadius: '16px',
  color: '#fff',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontSize: '13px',
  userSelect: 'none',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column'
}

const collapsedBarStyle: React.CSSProperties = {
  height: `${COLLAPSED_HEIGHT}px`,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '0 16px',
  flexShrink: 0
}

function getSessionDotColor(sessions: SessionState[]): string {
  if (sessions.some((s) => s.phase === 'waitingForApproval')) return '#f59e0b'
  if (sessions.some((s) => s.phase === 'processing')) return '#f97316'
  if (sessions.some((s) => s.phase === 'waitingForInput')) return '#22c55e'
  if (sessions.length > 0) return '#6b7280'
  return '#374151'
}

function phaseOrder(phase: SessionPhase): number {
  switch (phase) {
    case 'waitingForApproval': return 0
    case 'waitingForInput': return 1
    case 'processing': return 2
    case 'idle': return 3
    default: return 4
  }
}

function sortSessions(sessions: SessionState[]): SessionState[] {
  return [...sessions].sort((a, b) => phaseOrder(a.phase) - phaseOrder(b.phase))
}

function getProjectName(cwd: string): string {
  if (!cwd) return 'Unknown'
  const parts = cwd.replace(/\\/g, '/').split('/')
  return parts[parts.length - 1] || parts[parts.length - 2] || cwd
}

interface StatusIconProps {
  phase: SessionPhase
}

function StatusIcon({ phase }: StatusIconProps): React.ReactElement {
  switch (phase) {
    case 'processing':
      return (
        <span
          className="spin"
          style={{ fontSize: '14px', color: '#f97316', lineHeight: 1 }}
        >
          ◐
        </span>
      )
    case 'waitingForApproval':
      return (
        <span
          style={{
            fontSize: '14px',
            color: '#f59e0b',
            lineHeight: 1,
            fontWeight: 'bold'
          }}
        >
          !
        </span>
      )
    case 'waitingForInput':
      return (
        <span style={{ fontSize: '14px', color: '#22c55e', lineHeight: 1 }}>
          ✓
        </span>
      )
    case 'idle':
    default:
      return (
        <span
          style={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#6b7280',
            verticalAlign: 'middle'
          }}
        />
      )
  }
}

interface SessionRowProps {
  session: SessionState
  onClick: (sessionId: string) => void
}

function SessionRow({ session, onClick }: SessionRowProps): React.ReactElement {
  const projectName = getProjectName(session.cwd)

  return (
    <div
      onClick={() => onClick(session.sessionId)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 8px',
        borderRadius: '8px',
        marginBottom: '4px',
        background: 'rgba(255,255,255,0.05)',
        cursor: 'pointer',
        transition: 'background 0.15s'
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.1)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.05)'
      }}
    >
      <div style={{ flexShrink: 0, width: 16, textAlign: 'center' }}>
        <StatusIcon phase={session.phase} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '12px',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {projectName}
        </div>
        {session.lastMessage && (
          <div
            style={{
              fontSize: '11px',
              opacity: 0.55,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              wordBreak: 'break-word'
            }}
          >
            {session.lastMessage}
          </div>
        )}
      </div>
    </div>
  )
}

const App: React.FC = () => {
  const [sessions, setSessions] = useState<SessionState[]>([])
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    window.electron.ipcRenderer.on('sessions-updated', (...args: unknown[]) => {
      const sessionList = args[0] as SessionState[]
      setSessions(sessionList)
      if (sessionList.length === 0) {
        setExpanded(false)
      }
    })
    return () => {
      window.electron.ipcRenderer.removeAllListeners('sessions-updated')
    }
  }, [])

  // Sync window size with expanded state
  useEffect(() => {
    window.electron.ipcRenderer.send('set-window-size', expanded)
  }, [expanded])

  const handleSessionClick = (sessionId: string): void => {
    window.electron.ipcRenderer.send('focus-terminal', sessionId)
  }

  const dotColor = getSessionDotColor(sessions)
  const sessionCount = sessions.length
  const sortedSessions = sortSessions(sessions)

  const containerStyle: React.CSSProperties = {
    ...hudStyle,
    width: expanded ? `${EXPANDED_WIDTH}px` : `${COLLAPSED_WIDTH}px`,
    height: expanded ? `${EXPANDED_HEIGHT}px` : `${COLLAPSED_HEIGHT}px`
  }

  return (
    <div style={containerStyle}>
      {/* Collapsed bar (always visible when window is shown) */}
      <div
        style={collapsedBarStyle}
        onClick={() => sessionCount > 0 && setExpanded((e) => !e)}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: dotColor,
            display: 'inline-block',
            flexShrink: 0
          }}
        />
        <span style={{ flex: 1, opacity: 0.9 }}>Claude Island</span>
        {sessionCount > 0 && (
          <span
            style={{
              fontSize: '11px',
              opacity: 0.6,
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '1px 6px'
            }}
          >
            {sessionCount}
          </span>
        )}
        {sessionCount > 0 && (
          <span style={{ fontSize: '10px', opacity: 0.5 }}>{expanded ? '▲' : '▼'}</span>
        )}
      </div>

      {/* Expanded content: session list */}
      {expanded && (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '4px 8px 12px'
          }}
        >
          {sortedSessions.length === 0 ? (
            <div style={{ opacity: 0.4, textAlign: 'center', marginTop: 16 }}>
              No active sessions
            </div>
          ) : (
            sortedSessions.map((s) => (
              <SessionRow key={s.sessionId} session={s} onClick={handleSessionClick} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default App
