import React from 'react'

const App: React.FC = () => {
  return (
    <div
      style={{
        background: 'rgba(15,15,15,0.92)',
        borderRadius: '16px',
        padding: '8px 16px',
        color: '#fff',
        fontSize: '13px',
        fontFamily: 'monospace',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        userSelect: 'none'
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#888', display: 'inline-block' }} />
      Claude Island
    </div>
  )
}

export default App
