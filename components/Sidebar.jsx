import { disciplines } from '@/data/posts';

export default function Sidebar({ currentView, selectedDiscipline, onDisciplineSelect, onViewChange }) {
  const navItems = [
    ['home', 'Home'],
    ['explore', 'Explore'],
    ['saved', 'Saved'],
  ];

  return (
    <aside className="sidebar" aria-label="Navigation">
      <h1 className="sidebar-title">Navigation</h1>

      <nav>
        <ul className="nav-list">
          {navItems.map(([view, label]) => (
            <li key={view}>
              <button
                className="nav-item"
                type="button"
                data-view={view}
                aria-current={currentView === view ? 'page' : undefined}
                onClick={() => onViewChange(view)}
              >
                <span>{label}</span>
                <span className="nav-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section className="disciplines" aria-label="Disciplines">
        <h2>Disciplines</h2>
        <ul className="discipline-list">
          {disciplines.map((discipline) => (
            <li key={discipline}>
              <button
                className="discipline-button"
                type="button"
                aria-current={
                  currentView === 'discipline' && selectedDiscipline === discipline ? 'page' : undefined
                }
                onClick={() => onDisciplineSelect(discipline)}
              >
                {discipline.toLowerCase()}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="sidebar-links">
        <a href="https://slademedia.siso.co/" target="_blank" rel="noopener noreferrer">
          SISO
        </a>
        <button
          className="sidebar-link-button"
          type="button"
          data-view="archive"
          aria-current={currentView === 'archive' ? 'page' : undefined}
          onClick={() => onViewChange('archive')}
        >
          Archive
        </button>
      </div>
    </aside>
  );
}
