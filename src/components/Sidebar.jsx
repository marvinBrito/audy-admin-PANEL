const NAV_ITEMS = [
  { id: 'nuevo-cliente', label: 'Nuevo cliente', enabled: true },
  { id: 'actualizar-datos', label: 'Actualizar datos', enabled: true },
];

function IconBox() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 1.5 14 4.5v7L8 14.5 2 11.5v-7L8 1.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M2 4.5 8 7.5l6-3" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M8 7.5v7" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M13.5 8A5.5 5.5 0 1 1 11.8 4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M13.5 3v3.5H10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICONS = {
  'nuevo-cliente': IconBox,
  'actualizar-datos': IconRefresh,
};

export default function Sidebar({ active, onSelect, email, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark" />
        <div>
          <div className="sidebar-brand-name">AUDY</div>
          <div className="eyebrow">Panel maestro</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === active;
          const Icon = ICONS[item.id] || IconBox;
          return (
            <button
              key={item.id}
              disabled={!item.enabled}
              onClick={() => item.enabled && onSelect(item.id)}
              className={`sidebar-item focus-ring ${isActive ? 'is-active' : ''} ${
                !item.enabled ? 'is-disabled' : ''
              }`}
            >
              <Icon />
              <span>{item.label}</span>
              {!item.enabled && <span className="sidebar-item-tag">pronto</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="eyebrow">Sesión</div>
        <div className="sidebar-footer-email">{email || 'Admin maestro'}</div>
        <button type="button" className="sidebar-logout focus-ring" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}