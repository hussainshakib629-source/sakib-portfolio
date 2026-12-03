/**
 * Admin Centralized Media Library Module (5 Supabase Buckets + Alt Text)
 */
import { deleteStorageObject, fetchTableRows, uploadToBucket, upsertRow } from '../js/api.js';
import { STORAGE_BUCKETS } from '../js/config.js';
import { confirmAction, escapeHtml, formatBytes, sanitizeUrl, showToast } from '../js/utils.js';
import { renderAdminCard } from './admin-core.js';

export async function renderMediaModule(container) {
  let assets = await fetchTableRows('media_assets', 'created_at', false);
  let selectedBucket = 'all';

  function render() {
    const filtered = selectedBucket === 'all' ? assets : assets.filter((a) => a.bucket_name === selectedBucket);

    const bucketOpts = Object.entries(STORAGE_BUCKETS)
      .map(([key, cfg]) => `<option value="${escapeHtml(key)}">${escapeHtml(cfg.label)}</option>`)
      .join('');

    const uploadCard = renderAdminCard(
      'Upload Media or Document',
      '',
      `
      <form class="form-grid form-grid--2" id="media-upload-form">
        <div class="form-field">
          <label class="form-label" for="media-bucket">Target Storage Bucket</label>
          <select class="form-select" id="media-bucket" name="bucket">${bucketOpts}</select>
        </div>
        <div class="form-field">
          <label class="form-label" for="media-alt">Alt Text / Description</label>
          <input class="form-input" id="media-alt" name="alt_text" type="text" placeholder="Describe image or document">
        </div>
        <div class="form-field" style="grid-column:1/-1;">
          <label class="form-label" for="media-file">Choose File</label>
          <input class="form-input" id="media-file" name="file" type="file" required>
        </div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;">
          <button type="submit" class="btn btn--primary btn--sm" id="media-upload-btn">Upload to Supabase Storage</button>
        </div>
      </form>
    `
    );

    const filterPills = [
      `<button type="button" class="filter-pill ${selectedBucket === 'all' ? 'is-active' : ''}" data-mb="all">All (${assets.length})</button>`,
      ...Object.entries(STORAGE_BUCKETS).map(
        ([k, cfg]) =>
          `<button type="button" class="filter-pill ${selectedBucket === k ? 'is-active' : ''}" data-mb="${escapeHtml(k)}">${escapeHtml(cfg.label)}</button>`
      )
    ].join('');

    const gridHtml = filtered.length
      ? `<div class="media-grid">
          ${filtered
            .map((a) => {
              const isImg = String(a.mime_type || '').startsWith('image/');
              const safeUrl = sanitizeUrl(a.public_url);
              return `
                <article class="media-item">
                  <div class="media-item__preview">
                    ${isImg ? `<img src="${escapeHtml(safeUrl)}" alt="${escapeHtml(a.alt_text || a.file_name)}" loading="lazy">` : `<span style="font-weight:700;color:var(--deep-sage);">DOCUMENT</span>`}
                  </div>
                  <div class="media-item__body">
                    <strong style="word-break:break-word;">${escapeHtml(a.file_name)}</strong>
                    <span style="color:var(--text-secondary);">${escapeHtml(a.bucket_name)} · ${formatBytes(a.file_size)}</span>
                    <input class="form-input" type="text" value="${escapeHtml(a.alt_text || '')}" placeholder="Alt text" data-alt-id="${a.id}" style="padding:0.35rem 0.5rem;font-size:0.78rem;">
                    <div class="row-actions">
                      <button type="button" class="icon-btn" data-copy="${escapeHtml(safeUrl)}">Copy URL</button>
                      <button type="button" class="icon-btn" data-save-alt="${a.id}">Save Alt</button>
                      <button type="button" class="icon-btn icon-btn--danger" data-del-media="${a.id}" data-bucket="${escapeHtml(a.bucket_name)}" data-path="${escapeHtml(a.file_path)}">Delete</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>`
      : `<div class="empty-state"><strong>No uploaded files in this bucket</strong><span>Files uploaded anywhere in Admin appear here.</span></div>`;

    container.innerHTML =
      uploadCard +
      renderAdminCard(
        'Media Library',
        `<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">${filterPills}</div>`,
        gridHtml
      );

    container.querySelector('#media-upload-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const btn = container.querySelector('#media-upload-btn');
      const file = form.file.files?.[0];
      if (!file) return;
      btn.disabled = true;
      btn.textContent = 'Uploading...';
      try {
        await uploadToBucket({
          bucketName: form.bucket.value,
          file,
          altText: form.alt_text.value.trim()
        });
        assets = await fetchTableRows('media_assets', 'created_at', false);
        showToast('Media uploaded!', 'success');
        render();
      } catch (err) {
        showToast(err.message || 'Upload failed.', 'error');
        btn.disabled = false;
        btn.textContent = 'Upload to Supabase Storage';
      }
    });

    container.querySelectorAll('[data-mb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedBucket = btn.dataset.mb;
        render();
      });
    });

    container.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await navigator.clipboard?.writeText(btn.dataset.copy);
        showToast('Public URL copied to clipboard.', 'success');
      });
    });

    container.querySelectorAll('[data-save-alt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const input = container.querySelector(`[data-alt-id="${btn.dataset.saveAlt}"]`);
        try {
          await upsertRow('media_assets', { alt_text: input.value.trim() }, btn.dataset.saveAlt);
          showToast('Alt text saved.', 'success');
        } catch (err) {
          showToast(err.message || 'Save failed.', 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-media]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await confirmAction('Delete File', 'Permanently delete this file from Supabase Storage?');
        if (!ok) return;
        try {
          await deleteStorageObject(btn.dataset.bucket, btn.dataset.path);
          assets = await fetchTableRows('media_assets', 'created_at', false);
          showToast('File deleted from storage.', 'success');
          render();
        } catch (err) {
          showToast(err.message || 'Delete failed.', 'error');
        }
      });
    });
  }

  render();
}
