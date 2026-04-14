import type { DashboardSection, NavigationItem } from '../types/dashboard';

interface NavigationSidebarProps {
  items: NavigationItem[];
  activeSection: DashboardSection;
  onChange: (section: DashboardSection) => void;
}

export function NavigationSidebar({ items, activeSection, onChange }: NavigationSidebarProps) {
  return (
    <nav className="mainSidebar" aria-label="Navegacion principal">
      <div className="mainSidebar__header">
        <span className="sectionEyebrow">Showroom BI</span>
        <strong>Workspace</strong>
      </div>
      <div className="mainSidebar__items">
        {items.map((item) => (
          <button
            className={`navItem ${activeSection === item.id ? 'navItem--active' : ''}`}
            type="button"
            key={item.id}
            onClick={() => onChange(item.id)}
          >
            <span className="navItem__icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>
              <strong>{item.label}</strong>
              <small>{item.description}</small>
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
