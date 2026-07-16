import { useState } from 'react';
import { assetPath } from './assetPath';

function Tags({ tags }) {
  return <>tags: {tags.map((tag) => `#${tag}`).join(' ')}</>;
}

function getPostMediaItems(post) {
  if (post.mediaItems?.length) {
    return post.mediaItems;
  }

  if (post.mediaUrl) {
    return [
      {
        id: post.mediaFileName || post.mediaUrl,
        name: post.mediaFileName || '',
        kind: post.mediaKind,
        url: post.mediaUrl,
      },
    ];
  }

  return [];
}

function UploadedMedia({ media, onExpand }) {
  if (media.kind === 'image') {
    return (
      <button className="uploaded-media-button" type="button" onClick={() => onExpand(media)}>
        <img className="uploaded-media" src={media.url} alt={media.name || ''} />
      </button>
    );
  }

  if (media.kind === 'video') {
    return <video className="hero-media uploaded-media" src={media.url} controls />;
  }

  if (media.kind === 'audio') {
    return <audio className="uploaded-audio" src={media.url} controls />;
  }

  return null;
}

function groupConsecutiveImages(blocks) {
  const groups = [];
  let imageGroup = [];

  blocks.forEach((block) => {
    if (block.type === 'media' && block.kind === 'image') {
      imageGroup.push(block);
      return;
    }

    if (imageGroup.length) {
      groups.push({ type: 'image-group', blocks: imageGroup });
      imageGroup = [];
    }

    groups.push(block);
  });

  if (imageGroup.length) {
    groups.push({ type: 'image-group', blocks: imageGroup });
  }

  return groups;
}

export default function PostPanel({ post, isSaved, onClose, onToggleSaved }) {
  const [expandedMedia, setExpandedMedia] = useState(null);

  if (!post) return null;

  const postText = post.body || post.excerpt || '';
  const mediaItems = getPostMediaItems(post);
  const hasBlocks = Boolean(post.blocks?.length);

  return (
    <>
      <div className="overlay is-open" onClick={onClose} />
      <aside
        className={`post-panel is-open ${post.hasMedia ? '' : 'is-text-post'}`}
        aria-label="Post detail"
        aria-hidden="false"
      >
        <div className="panel-inner">
          <button className="close-panel" type="button" aria-label="Close post" onClick={onClose}>
            x
          </button>
          <article>
            <header className="panel-header">
              <div className="panel-title-row">
                <h2 className="panel-title">{post.title}</h2>
                <button
                  className="save-post"
                  type="button"
                  aria-label={isSaved ? 'Remove saved post' : 'Save post'}
                  aria-pressed={isSaved}
                  onClick={onToggleSaved}
                >
                  <img
                    src={assetPath(
                      isSaved ? '/assets/bookmark-filled.svg' : '/assets/bookmark-outline.svg',
                    )}
                    alt=""
                    aria-hidden="true"
                  />
                </button>
              </div>
              <p className="panel-byline">
                {post.author} • {post.date}
              </p>
              <p className="panel-category">{post.discipline}</p>
              <p className="panel-tags">
                <Tags tags={post.tags} />
              </p>
            </header>

            {hasBlocks ? <PostBlocksWithExpand blocks={post.blocks} onExpand={setExpandedMedia} /> : null}

            {!hasBlocks && postText ? <p className="panel-copy">{postText}</p> : null}

            {!hasBlocks && mediaItems.length ? (
              <div className="post-media-stack">
                {mediaItems.map((media) => (
                  <UploadedMedia key={media.id || media.url} media={media} onExpand={setExpandedMedia} />
                ))}
              </div>
            ) : null}

            {post.hasMedia && !mediaItems.length ? (
              <>
                <div className="hero-media" aria-label="Media placeholder" />
                <div className="media-row" aria-label="Additional media placeholders">
                  <div className="media-tile" />
                  <div className="media-tile" />
                </div>
              </>
            ) : null}
          </article>
        </div>
      </aside>
      {expandedMedia ? (
        <div className="media-lightbox" role="dialog" aria-label="Expanded media" onClick={() => setExpandedMedia(null)}>
          <button className="close-lightbox" type="button" aria-label="Close expanded media">
            x
          </button>
          <img src={expandedMedia.url} alt={expandedMedia.name || ''} />
        </div>
      ) : null}
    </>
  );
}

function PostBlocksWithExpand({ blocks, onExpand }) {
  if (!blocks?.length) return null;
  const groupedBlocks = groupConsecutiveImages(blocks);

  return (
    <div className="post-blocks">
      {groupedBlocks.map((block, index) =>
        block.type === 'image-group' ? (
          <div className="post-image-row" key={`image-group-${index}`}>
            {block.blocks.map((image) => (
              <UploadedMedia key={image.id || image.url} media={image} onExpand={onExpand} />
            ))}
          </div>
        ) : block.type === 'text' ? (
          block.html ? (
            <div
              className="panel-copy"
              key={block.id}
              dangerouslySetInnerHTML={{ __html: block.html }}
            />
          ) : (
            <p className="panel-copy" key={block.id}>
              {block.content}
            </p>
          )
        ) : (
          <UploadedMedia key={block.id || block.url} media={block} onExpand={onExpand} />
        ),
      )}
    </div>
  );
}
