import { useRef, useState } from 'react';
import { disciplines, exploreTags } from '@/data/posts';
import { assetPath } from './assetPath';

const courses = ['MA Fine Art', 'MFA Fine Art', 'BA Fine Art', 'BFA Fine Art', 'BA Art & Tech', 'Staff'];
const validTags = Array.from(new Set(Object.values(exploreTags).flat())).sort((a, b) =>
  a.localeCompare(b, undefined, { sensitivity: 'base' }),
);

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);

  return `${day}/${month}/${year}`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function textBlock(content) {
  return {
    id: `text-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: 'text',
    content,
  };
}

function createPreviewElement(media) {
  if (media.kind === 'image') {
    const image = document.createElement('img');
    image.className = 'editor-media-preview';
    image.src = media.url;
    image.alt = media.name || '';
    return image;
  }

  if (media.kind === 'video') {
    const video = document.createElement('video');
    video.className = 'editor-media-preview';
    video.src = media.url;
    video.controls = true;
    return video;
  }

  if (media.kind === 'audio') {
    const audio = document.createElement('audio');
    audio.className = 'editor-audio-preview';
    audio.src = media.url;
    audio.controls = true;
    return audio;
  }

  return document.createTextNode(media.name || 'Attached media');
}

export default function NewPostPanel({ isOpen, currentUser, onClose, onCreatePost }) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const savedRangeRef = useRef(null);
  const mediaItemsRef = useRef(new Map());
  const [tagError, setTagError] = useState('');
  const [form, setForm] = useState({
    title: '',
    discipline: 'Media',
    tags: '',
    course: 'BFA Fine Art',
  });

  if (!isOpen) return null;

  function updateField(event) {
    const { name, value } = event.target;
    if (name === 'tags') {
      setTagError('');
    }

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function getCurrentTagDraft(value) {
    return value.split(/[,\s]+/).pop().replace(/^#/, '').trim();
  }

  function completeTag(tag) {
    const parts = form.tags.split(/([,\s]+)/);
    let lastWordIndex = -1;

    for (let index = parts.length - 1; index >= 0; index -= 1) {
      if (parts[index].trim()) {
        lastWordIndex = index;
        break;
      }
    }

    if (lastWordIndex === -1) {
      setForm((current) => ({ ...current, tags: tag }));
      return;
    }

    parts[lastWordIndex] = tag;
    setForm((current) => ({ ...current, tags: parts.join('') }));
    setTagError('');
  }

  function selectionIsInsideEditor(selection = window.getSelection()) {
    if (!selection?.rangeCount || !editorRef.current) return false;
    return editorRef.current.contains(selection.getRangeAt(0).commonAncestorContainer);
  }

  function saveSelection() {
    const selection = window.getSelection();
    if (!selectionIsInsideEditor(selection)) return;
    savedRangeRef.current = selection.getRangeAt(0).cloneRange();
  }

  function restoreSelection() {
    const selection = window.getSelection();
    const range = savedRangeRef.current;
    if (!selection || !range) return null;
    selection.removeAllRanges();
    selection.addRange(range);
    return range;
  }

  function updateSavedSelection() {
    const selection = window.getSelection();
    if (!selectionIsInsideEditor(selection)) return;
    saveSelection();
  }

  function formatSelection(command, value = null) {
    restoreSelection();

    if (command === 'createLink') {
      const url = window.prompt('Paste link');
      if (!url) return;
      document.execCommand(command, false, url);
    } else {
      document.execCommand(command, false, value);
    }

    updateSavedSelection();
    editorRef.current?.focus();
  }

  function openMediaPicker() {
    fileInputRef.current?.click();
  }

  function removeMedia(mediaId, node) {
    const media = mediaItemsRef.current.get(mediaId);
    if (media?.url) {
      URL.revokeObjectURL(media.url);
    }
    mediaItemsRef.current.delete(mediaId);
    node.remove();
  }

  function addMediaAtEnd(event) {
    const file = event.target.files?.[0];
    if (!file || !editorRef.current) return;

    const media = {
      id: `media-${Date.now()}-${file.name}`,
      type: 'media',
      name: file.name,
      kind: file.type.split('/')[0],
      url: URL.createObjectURL(file),
    };

    mediaItemsRef.current.set(media.id, media);

    const mediaNode = document.createElement('div');
    mediaNode.className = 'editor-inline-media';
    mediaNode.contentEditable = 'false';
    mediaNode.dataset.mediaId = media.id;
    mediaNode.appendChild(createPreviewElement(media));

    const mediaMeta = document.createElement('span');
    mediaMeta.className = 'attached-media';
    const removeButton = document.createElement('button');
    removeButton.className = 'remove-media';
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', () => removeMedia(media.id, mediaNode));
    mediaMeta.append(removeButton);
    mediaNode.appendChild(mediaMeta);

    const nextText = document.createElement('div');
    nextText.appendChild(document.createElement('br'));

    editorRef.current.append(mediaNode, nextText);

    const range = document.createRange();
    range.setStart(nextText, 0);
    range.collapse(true);
    savedRangeRef.current = range.cloneRange();

    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    event.target.value = '';
    setTimeout(updateSavedSelection, 0);
  }

  function collectEditorBlocks() {
    const editor = editorRef.current;
    const blocks = [];
    const pendingNodes = [];

    function flushText() {
      const wrapper = document.createElement('div');
      pendingNodes.forEach((node) => wrapper.appendChild(node.cloneNode(true)));
      const content = wrapper.textContent.trim();
      if (content) {
        blocks.push({
          ...textBlock(content),
          html: wrapper.innerHTML,
        });
      }
      pendingNodes.length = 0;
    }

    function appendTextNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent.trim()) {
          pendingNodes.push(node);
        }
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;

      if (node.dataset.mediaId) {
        flushText();
        const media = mediaItemsRef.current.get(node.dataset.mediaId);
        if (media) blocks.push(media);
        return;
      }

      if (node.querySelector?.('[data-media-id]')) {
        node.childNodes.forEach(appendTextNode);
        return;
      }

      pendingNodes.push(node);
    }

    editor?.childNodes.forEach(appendTextNode);
    flushText();

    return blocks;
  }

  function resetEditor() {
    if (editorRef.current) {
      editorRef.current.innerHTML = '';
    }
    mediaItemsRef.current.forEach((media) => URL.revokeObjectURL(media.url));
    mediaItemsRef.current.clear();
    savedRangeRef.current = null;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim() || 'Untitled';
    const blocks = collectEditorBlocks();
    const textBlocks = blocks.filter((block) => block.type === 'text');
    const mediaItems = blocks
      .filter((block) => block.type === 'media')
      .map((block) => ({
        id: block.id,
        name: block.name,
        kind: block.kind,
        url: block.url,
      }));
    const body = textBlocks.map((block) => block.content).join('\n\n');
    const tags = form.tags
      .split(/[,\s]+/)
      .map((tag) => tag.replace(/^#/, '').trim())
      .filter(Boolean);
    const unknownTag = tags.find((tag) => !validTags.includes(tag));

    if (unknownTag) {
      setTagError('tag does not exist');
      return;
    }

    const fallbackText = 'Add your post text here. This draft appears in the feed now and can connect to a backend later.';
    const thumbnailMedia = mediaItems.find((item) => item.kind === 'image' || item.kind === 'video');

    onCreatePost({
      id: `${slugify(title) || 'post'}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title,
      author: currentUser,
      date: formatDate(new Date()),
      discipline: form.discipline,
      tags,
      course: form.course,
      excerpt: body || fallbackText,
      body: body || fallbackText,
      hasMedia: Boolean(thumbnailMedia),
      blocks: blocks.length ? blocks : [textBlock(fallbackText)],
      mediaItems,
      mediaFileName: thumbnailMedia?.name || '',
      mediaKind: thumbnailMedia?.kind || '',
      mediaUrl: thumbnailMedia?.url || '',
      isOwnPost: true,
    });

    setForm({
      title: '',
      discipline: 'Media',
      tags: '',
      course: 'BFA Fine Art',
    });
    resetEditor();
    setTagError('');
  }

  const currentTagDraft = getCurrentTagDraft(form.tags);
  const suggestedTags = currentTagDraft
    ? validTags.filter((tag) => tag.toLowerCase().startsWith(currentTagDraft.toLowerCase())).slice(0, 6)
    : [];

  return (
    <>
      <div className="overlay is-open" onClick={onClose} />
      <aside className="post-panel new-post-panel is-open" aria-label="Create a new post">
        <div className="panel-inner">
          <button className="close-panel" type="button" aria-label="Close new post" onClick={onClose}>
            x
          </button>

          <form className="new-post-form" onSubmit={handleSubmit}>
            <header className="panel-header">
              <div className="panel-title-row">
                <h2 className="panel-title">New Post</h2>
                <button className="publish-post" type="submit">
                  Post
                </button>
              </div>
            </header>

            <label className="field">
              <span>Title</span>
              <input name="title" value={form.title} onChange={updateField} />
            </label>

            <div className="field-grid">
              <label className="field">
                <span>Discipline</span>
                <select name="discipline" value={form.discipline} onChange={updateField}>
                  {disciplines.map((discipline) => (
                    <option key={discipline} value={discipline}>
                      {discipline}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Course</span>
                <select name="course" value={form.course} onChange={updateField}>
                  {courses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span>Tags</span>
              <input name="tags" value={form.tags} onChange={updateField} />
              {suggestedTags.length ? (
                <span className="tag-suggestions">
                  {suggestedTags.map((tag) => (
                    <button key={tag} type="button" onClick={() => completeTag(tag)}>
                      {tag}
                    </button>
                  ))}
                </span>
              ) : null}
              {tagError ? <strong className="field-error">{tagError}</strong> : null}
            </label>

            <div className="field post-editor">
              <span>Text</span>
              <div className="editor-toolbar" aria-label="Text formatting">
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => formatSelection('bold')}>
                  B
                </button>
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => formatSelection('italic')}>
                  I
                </button>
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => formatSelection('underline')}>
                  U
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => formatSelection('insertUnorderedList')}
                >
                  •
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => formatSelection('createLink')}
                >
                  Link
                </button>
                <button
                  className="editor-attachment-button"
                  type="button"
                  aria-label="Attach media"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={openMediaPicker}
                >
                  <img src={assetPath('/assets/paperclip.svg')} alt="" aria-hidden="true" />
                </button>
              </div>
              <div className="editor-shell">
                <div
                  ref={editorRef}
                  className="notion-editor"
                  contentEditable
                  suppressContentEditableWarning
                  aria-label="Post text"
                  onBlur={saveSelection}
                  onClick={updateSavedSelection}
                  onInput={updateSavedSelection}
                  onKeyUp={updateSavedSelection}
                />
                <input
                  ref={fileInputRef}
                  className="editor-hidden-file"
                  type="file"
                  accept="image/*,video/*,audio/*"
                  onChange={addMediaAtEnd}
                />
              </div>
            </div>
          </form>
        </div>
      </aside>
    </>
  );
}
