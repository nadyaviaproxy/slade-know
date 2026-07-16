'use client';

import { useEffect, useRef, useState } from 'react';
import FeedPanel from '@/components/FeedPanel';
import GuidelinesGate from '@/components/GuidelinesGate';
import NewPostPanel from '@/components/NewPostPanel';
import PostPanel from '@/components/PostPanel';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import { posts } from '@/data/posts';

const currentUser = 'Nadezhda K';

export default function HomePage() {
  const [postList, setPostList] = useState(posts);
  const [view, setView] = useState('home');
  const [selectedDiscipline, setSelectedDiscipline] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [savedPostIds, setSavedPostIds] = useState(() => new Set());
  const [hasAcceptedGuidelines, setHasAcceptedGuidelines] = useState(false);
  const hasSetInitialHistory = useRef(false);

  function scrollFeedToTop() {
    document.querySelector('.feed-scroll')?.scrollTo({ top: 0 });
  }

  function applyNavigationState(nextState) {
    setView(nextState.view || 'home');
    setSelectedDiscipline(nextState.selectedDiscipline || null);
    setSelectedTag(nextState.selectedTag || null);
    setSearchQuery(nextState.searchQuery || '');
    setActivePost(null);
    setIsCreatingPost(false);
    scrollFeedToTop();
  }

  function routeStateToUrl(routeState) {
    const params = new URLSearchParams();

    if (routeState.view && routeState.view !== 'home') {
      params.set('view', routeState.view);
    }

    if (routeState.selectedDiscipline) {
      params.set('discipline', routeState.selectedDiscipline);
    }

    if (routeState.selectedTag) {
      params.set('tag', routeState.selectedTag);
    }

    if (routeState.searchQuery) {
      params.set('search', routeState.searchQuery);
    }

    const query = params.toString();
    return `${window.location.pathname}${query ? `?${query}` : ''}`;
  }

  function routeStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const nextView = params.get('view') || 'home';

    return {
      view: nextView,
      selectedDiscipline: params.get('discipline'),
      selectedTag: params.get('tag'),
      searchQuery: params.get('search') || '',
    };
  }

  function navigateTo(nextState, options = {}) {
    const routeState = {
      view: nextState.view || 'home',
      selectedDiscipline: nextState.selectedDiscipline || null,
      selectedTag: nextState.selectedTag || null,
      searchQuery: nextState.searchQuery || '',
    };

    applyNavigationState(routeState);

    if (typeof window !== 'undefined') {
      const method = options.replace ? 'replaceState' : 'pushState';
      window.history[method](routeState, '', routeStateToUrl(routeState));
    }
  }

  function handleViewChange(nextView) {
    navigateTo({ view: nextView });
  }

  function handleDisciplineSelect(discipline) {
    navigateTo({ view: 'discipline', selectedDiscipline: discipline });
  }

  function handleTagSelect(tag) {
    navigateTo({ view: 'tag', selectedTag: tag });
  }

  function handleSearchChange(nextSearchQuery) {
    setSearchQuery(nextSearchQuery);

    if (typeof window !== 'undefined') {
      const routeState = {
        view,
        selectedDiscipline,
        selectedTag,
        searchQuery: nextSearchQuery,
      };
      window.history.replaceState(routeState, '', routeStateToUrl(routeState));
    }
  }

  function toggleSaved(postId) {
    setSavedPostIds((current) => {
      const next = new Set(current);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  }

  function addPost(post) {
    setPostList((current) => [post, ...current]);
    setIsCreatingPost(false);
    navigateTo({ view: 'home' });
  }

  useEffect(() => {
    if (hasSetInitialHistory.current) return;

    hasSetInitialHistory.current = true;
    const initialState = routeStateFromUrl();

    applyNavigationState(initialState);
    window.history.replaceState(
      initialState,
      '',
      routeStateToUrl(initialState),
    );

    function handlePopState(event) {
      applyNavigationState(event.state || routeStateFromUrl());
    }

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = activePost || isCreatingPost ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activePost, isCreatingPost]);

  if (!hasAcceptedGuidelines) {
    return (
      <main className="page" aria-label="slade:know guidelines">
        <GuidelinesGate onConfirm={() => setHasAcceptedGuidelines(true)} />
      </main>
    );
  }

  return (
    <main className="page" aria-label="slade:know prototype">
      <TopBar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onProfileOpen={() => navigateTo({ view: 'profile' })}
      />

      <section className="shell">
        <Sidebar
          currentView={view}
          selectedDiscipline={selectedDiscipline}
          onDisciplineSelect={handleDisciplineSelect}
          onViewChange={handleViewChange}
        />
        <div className="feed-host">
          <FeedPanel
            view={view}
            posts={postList}
            selectedDiscipline={selectedDiscipline}
            selectedTag={selectedTag}
            searchQuery={searchQuery}
            savedPostIds={savedPostIds}
            onCreatePost={() => setIsCreatingPost(true)}
            onTagSelect={handleTagSelect}
            onOpenPost={setActivePost}
          />
        </div>
      </section>

      <PostPanel
        post={activePost}
        isSaved={activePost ? savedPostIds.has(activePost.id) : false}
        onClose={() => setActivePost(null)}
        onToggleSaved={() => activePost && toggleSaved(activePost.id)}
      />
      <NewPostPanel
        isOpen={isCreatingPost}
        currentUser={currentUser}
        onClose={() => setIsCreatingPost(false)}
        onCreatePost={addPost}
      />
    </main>
  );
}
