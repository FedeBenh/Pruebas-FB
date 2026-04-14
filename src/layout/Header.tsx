import dashboardMark from '../assets/dashboard-mark.svg';

interface HeaderProps {
  title: string;
  subtitle: string;
  recordsCount: number;
  lastUpdated: string;
  onToggleSidebar: () => void;
}

export function Header({ title, subtitle, recordsCount, lastUpdated, onToggleSidebar }: HeaderProps) {
  return (
    <header className="topHeader">
      <div className="topHeader__brand">
        <button className="iconButton" type="button" aria-label="Alternar filtros" onClick={onToggleSidebar}>
          <span />
          <span />
          <span />
        </button>
        <div className="brandMark" aria-hidden="true">
          <img src={dashboardMark} alt="" />
        </div>
        <div>
          <p>{subtitle}</p>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="topHeader__meta">
        <span>{recordsCount} operaciones</span>
        <span>Actualizado {lastUpdated}</span>
      </div>
      <div className="topHeader__actions">
        <button className="secondaryButton" type="button">
          Exportar
        </button>
        <button className="primaryButton" type="button">
          Compartir
        </button>
      </div>
    </header>
  );
}
