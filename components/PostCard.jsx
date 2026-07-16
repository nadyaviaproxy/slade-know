function Tags({ tags }) {
  return <span className="tags">{tags.map((tag) => `#${tag}`).join(' ')}</span>;
}

function getThumbnailMedia(post) {
  const attachedThumbnail = post.mediaItems?.find((item) => item.kind === 'image' || item.kind === 'video');

  if (attachedThumbnail) {
    return attachedThumbnail;
  }

  if (post.mediaUrl && (post.mediaKind === 'image' || post.mediaKind === 'video')) {
    return {
      kind: post.mediaKind,
      url: post.mediaUrl,
    };
  }

  return null;
}

function Thumbnail({ post }) {
  const media = getThumbnailMedia(post);

  if (media?.kind === 'image') {
    return <img className="thumb thumb-media" src={media.url} alt="" aria-hidden="true" />;
  }

  if (media?.kind === 'video') {
    return <video className="thumb thumb-media" src={media.url} aria-hidden="true" muted playsInline />;
  }

  return <span className="thumb" aria-hidden="true" />;
}

export default function PostCard({ post, onOpen }) {
  return (
    <button
      className={`post-card ${post.hasMedia ? '' : 'text-first'}`}
      type="button"
      onClick={() => onOpen(post)}
    >
      {post.hasMedia ? (
        <Thumbnail post={post} />
      ) : (
        <span className="excerpt">
          {post.excerpt} <span className="read-more">... read more</span>
        </span>
      )}

      <span className="card-meta">
        <span>
          <span className="card-title">{post.title}</span>
          <span className="byline">
            {post.author} • {post.date}
          </span>
        </span>
        <span>
          <span className="category">{post.discipline}</span>
          <Tags tags={post.tags} />
        </span>
        <span className="location">{post.course}</span>
      </span>
    </button>
  );
}
