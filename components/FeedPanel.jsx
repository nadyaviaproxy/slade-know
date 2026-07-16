import { disciplines, exploreTags } from '@/data/posts';
import PostCard from './PostCard';

function ExploreView({ onTagSelect }) {
  return (
    <div className="explore-list is-visible" aria-label="Explore disciplines">
      {disciplines.map((discipline) => (
        <details className="explore-item" key={discipline}>
          <summary className="explore-discipline">{discipline}</summary>
          <ul className="tag-list">
            {exploreTags[discipline].map((tag) => (
              <li key={tag}>
                <button className="tag-button" type="button" onClick={() => onTagSelect(tag)}>
                  {tag}
                </button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function sortNewestFirst(posts) {
  return [...posts].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

function normaliseSearchText(value) {
  return String(value || '').toLowerCase().replace(/^#/, '').trim();
}

function getSearchablePostText(post) {
  const blockText = post.blocks
    ?.map((block) => (block.type === 'text' ? block.content : block.name))
    .filter(Boolean)
    .join(' ');

  return [
    post.title,
    post.author,
    post.date,
    post.discipline,
    post.course,
    post.excerpt,
    post.body,
    blockText,
    ...(post.tags || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function postMatchesSearch(post, searchQuery) {
  const terms = normaliseSearchText(searchQuery).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;

  const searchableText = getSearchablePostText(post);
  const searchableTags = (post.tags || []).map((tag) => tag.toLowerCase());

  return terms.every((term) => {
    const cleanTerm = term.replace(/^#/, '');
    return (
      searchableText.includes(cleanTerm) ||
      searchableTags.some((tag) => tag.includes(cleanTerm))
    );
  });
}

export default function FeedPanel({
  view,
  posts,
  selectedDiscipline,
  selectedTag,
  searchQuery,
  savedPostIds,
  onCreatePost,
  onTagSelect,
  onOpenPost,
}) {
  const isSearching = Boolean(normaliseSearchText(searchQuery));
  const viewPosts = isSearching
    ? posts
    : view === 'home'
      ? posts
      : view === 'discipline'
        ? posts.filter((post) => post.discipline === selectedDiscipline)
        : view === 'tag'
          ? posts.filter((post) => post.tags.includes(selectedTag))
        : view === 'saved'
          ? posts.filter((post) => savedPostIds.has(post.id))
          : view === 'profile'
            ? posts.filter((post) => post.isOwnPost)
            : [];
  const filteredPosts = viewPosts.filter((post) => postMatchesSearch(post, searchQuery));
  const visiblePosts = sortNewestFirst(filteredPosts);

  const titles = {
    home: 'Posts',
    explore: 'Explore',
    discipline: selectedDiscipline || 'Posts',
    tag: selectedTag ? `#${selectedTag}` : 'Posts',
    saved: 'Saved',
    archive: 'Archive',
    profile: 'Profile',
  };
  const panelTitle = isSearching ? 'Search' : titles[view];

  const emptyText =
    isSearching
      ? 'No matching posts'
      : view === 'archive'
      ? 'No archived posts'
      : view === 'tag'
        ? 'No posts with this tag'
        : view === 'profile'
          ? 'YOU HAVE NO POSTS'
        : 'No saved posts yet';
  const showEmpty =
    (isSearching || view === 'saved' || view === 'archive' || view === 'tag' || view === 'profile') &&
    visiblePosts.length === 0;
  const clearGrid =
    !isSearching && view !== 'home' && view !== 'discipline' && view !== 'tag' && visiblePosts.length === 0;

  return (
    <section className="feed" aria-label={panelTitle}>
      <div className="feed-scroll">
        <div className="feed-title-row">
          <h2 className="feed-title">{panelTitle}</h2>
          <button className="create-post-button" type="button" aria-label="Create new post" onClick={onCreatePost}>
            +
          </button>
        </div>

        <div className={`post-grid ${clearGrid ? 'is-cleared' : ''}`}>
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} onOpen={onOpenPost} />
          ))}
        </div>

        {!isSearching && view === 'explore' ? <ExploreView onTagSelect={onTagSelect} /> : null}
        {showEmpty ? <p className="empty-state">{emptyText}</p> : null}
      </div>
    </section>
  );
}
