import { assetPath } from './assetPath';

export default function TopBar({ searchQuery, onSearchChange, onProfileOpen }) {
  return (
    <header className="topbar">
      <div className="brand">
        <img src={assetPath('/assets/ucl-logo.png')} alt="UCL" />
      </div>
      <label className="search-wrap">
        <span className="search-label">Search</span>
        <input
          className="search-input"
          type="search"
          aria-label="Search posts"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <button className="profile-link" type="button" onClick={onProfileOpen}>
        Me
      </button>
    </header>
  );
}
