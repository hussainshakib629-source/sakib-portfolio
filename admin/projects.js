/**
 * Admin Portfolio Projects & Multi-Image Gallery Module
 */
import {
  deleteRow,
  deleteStorageObject,
  fetchProjectsWithImages,
  uploadToBucket,
  upsertRow
} from '../js/api.js';
import { confirmAction, escapeHtml, sanitizeUrl, showToast, slugify } from '../js/utils.js';
import { bindFileUploadInputs, buildFieldHtml, extractFormPayload, renderAdminCard } from './admin-core.js';

export async function renderProjectsModule(container) {
  let projects = await fetchProjectsWithImages();

  function render() {
    const body = projects.length
      ? `
      <div class="table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Category</th>
              <th>Gallery</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${projects
              .map(
                (p) => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:0.65rem;">
                    ${p.cover_image_url ? `<img src="${escapeHtml(sanitizeUrl(p.cover_image_url))}" alt="" style="width:48px;height:34px;object-fit:cover;border-radius:6px;border:1px solid var(--border-color);">` : ''}
                    <strong>${escapeHtml(p.title)}</strong>
                  </div>
                </td>
                <td>${escapeHtml(p.category)}</td>
                <td>${(p.project_images || []).length} images</td>
                <td>${p.is_featured ? '★ Featured' : '—'}</td>
                <td><span class="status-pill ${p.is_published ? 'status-pill--pub' : 'status-pill--draft'}">${p.is_published ? 'Published' : 'Draft'}</span></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" data-edit="${p.id}">Edit &amp; Gallery</button>
                    <button type="button" class="icon-btn icon-btn--danger" data-del="${p.id}">Delete</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      : `<div class="empty-state"><strong>No projects added yet</strong><span>Click "Add Project" to showcase your real work.</span></div>`;

    container.innerHTML = renderAdminCard(
      'Portfolio Projects',
      `<button type="button" class="btn btn--primary btn--sm" id="add-proj-btn">+ Add Project</button>`,
      body
    );

    container.querySelector('#add-proj-btn').addEventListener('click', () => openProjectEditor(null));
    container.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = projects.find((p) => String(p.id) === btn.dataset.edit);
        if (found) openProjectEditor(found);
      });
    });
    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const found = projects.find((p) => String(p.id) === btn.dataset.del);
        if (!found) return;
        const ok = await confirmAction('Delete Project', `Permanently delete "${found.title}" and its gallery images?`);
        if (!ok) return;
        try {
          if (found.cover_image_path) {
            await deleteStorageObject('project-images', found.cover_image_path).catch(() => {});
          }
          for (const img of found.project_images || []) {
            if (img.image_path) await deleteStorageObject('project-images', img.image_path).catch(() => {});
          }
          await deleteRow('projects', found.id);
          projects = await fetchProjectsWithImages();
          showToast('Project deleted.', 'success');
          render();
        } catch (err) {
          showToast(err.message || 'Delete failed.', 'error');
        }
      });
    });
  }

  function openProjectEditor(proj) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';

    const fields = [
      { name: 'title', label: 'Project Title', required: true },
      { name: 'category', label: 'Category', required: true, placeholder: 'e.g. Web Development, Graphic Design' },
      {
        name: 'cover_image_url',
        pathField: 'cover_image_path',
        pathValue: proj?.cover_image_path || '',
        label: 'Cover Image',
        type: 'file',
        bucket: 'project-images',
        accept: 'image/*'
      },
      { name: 'description', label: 'Short Description', type: 'textarea', required: true },
      { name: 'details', label: 'Full Project Case Study / Details', type: 'textarea' },
      { name: 'tools_used', label: 'Tools Used (comma-separated)', type: 'tags', placeholder: 'Figma, Three.js, Premiere Pro' },
      { name: 'project_url', label: 'External Project URL', type: 'url', placeholder: 'https://...' },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0, defaultValue: proj?.display_order ?? projects.length + 1 },
      { name: 'is_featured', label: 'Featured Project', type: 'checkbox', defaultValue: proj?.is_featured ?? false },
      { name: 'is_published', label: 'Published on public portfolio', type: 'checkbox', defaultValue: proj?.is_published ?? true }
    ];

    const galleryHtml = proj
      ? `
      <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--border-color);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.75rem;">
          <strong style="font-size:0.95rem;">Project Gallery (${(proj.project_images || []).length})</strong>
          <label class="btn btn--outline btn--sm" style="cursor:pointer;">
            + Upload Gallery Images
            <input type="file" id="gallery-multi-input" multiple accept="image/*" hidden>
          </label>
        </div>
        <div class="media-grid" id="proj-gallery-grid">
          ${(proj.project_images || [])
            .map(
              (img) => `
            <div class="media-item">
              <div class="media-item__preview"><img src="${escapeHtml(sanitizeUrl(img.image_url))}" alt="${escapeHtml(img.alt_text)}"></div>
              <div class="media-item__body">
                <button type="button" class="icon-btn icon-btn--danger" data-del-gallery="${img.id}" data-path="${escapeHtml(img.image_path || '')}">Remove</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>`
      : `<p style="font-size:0.83rem;color:var(--text-secondary);">Save the project first to upload additional multi-image gallery shots.</p>`;

    backdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Close">✕</button>
        <h2 style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;margin-bottom:1rem;">${proj ? 'Edit Project' : 'New Project'}</h2>
        <form class="form-grid" id="proj-modal-form">
          ${fields
            .map((f) => {
              const v = proj
                ? f.type === 'tags' && Array.isArray(proj[f.name])
                  ? proj[f.name].join(', ')
                  : proj[f.name]
                : f.defaultValue;
              return buildFieldHtml(f, v);
            })
            .join('')}
          ${galleryHtml}
          <div style="display:flex;justify-content:flex-end;gap:0.65rem;margin-top:0.75rem;">
            <button type="button" class="btn btn--outline btn--sm" data-cancel>Close</button>
            <button type="submit" class="btn btn--primary btn--sm" id="proj-save-btn">Save Project</button>
          </div>
        </form>
      </div>
    `;

    const close = () => backdrop.remove();
    backdrop.querySelector('.modal-close').addEventListener('click', close);
    backdrop.querySelector('[data-cancel]').addEventListener('click', close);

    const form = backdrop.querySelector('#proj-modal-form');
    bindFileUploadInputs(form, fields, proj || {});

    const galleryInput = backdrop.querySelector('#gallery-multi-input');
    if (galleryInput && proj) {
      galleryInput.addEventListener('change', async () => {
        const files = Array.from(galleryInput.files || []);
        if (!files.length) return;
        try {
          showToast(`Uploading ${files.length} gallery image(s)...`, 'info');
          let order = (proj.project_images || []).length + 1;
          for (const file of files) {
            const uploaded = await uploadToBucket({
              bucketName: 'project-images',
              file,
              folder: `gallery/${proj.id}`
            });
            await upsertRow('project_images', {
              project_id: proj.id,
              image_url: uploaded.publicUrl,
              image_path: uploaded.filePath,
              alt_text: `${proj.title} gallery`,
              display_order: order++
            });
          }
          projects = await fetchProjectsWithImages();
          const refreshed = projects.find((x) => x.id === proj.id);
          showToast('Gallery updated!', 'success');
          close();
          render();
          if (refreshed) openProjectEditor(refreshed);
        } catch (err) {
          showToast(err.message || 'Gallery upload failed.', 'error');
        }
      });
    }

    backdrop.querySelectorAll('[data-del-gallery]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          if (btn.dataset.path) {
            await deleteStorageObject('project-images', btn.dataset.path).catch(() => {});
          }
          await deleteRow('project_images', btn.dataset.delGallery);
          projects = await fetchProjectsWithImages();
          const refreshed = projects.find((x) => x.id === proj.id);
          showToast('Gallery image removed.', 'success');
          close();
          render();
          if (refreshed) openProjectEditor(refreshed);
        } catch (err) {
          showToast(err.message || 'Failed to remove gallery image.', 'error');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = backdrop.querySelector('#proj-save-btn');
      btn.disabled = true;
      btn.textContent = 'Saving...';
      try {
        const payload = extractFormPayload(form, fields);
        payload.slug = proj?.slug || `${slugify(payload.title)}-${Date.now().toString(36)}`;
        await upsertRow('projects', payload, proj?.id || null);
        projects = await fetchProjectsWithImages();
        showToast('Project saved to Supabase.', 'success');
        close();
        render();
      } catch (err) {
        showToast(err.message || 'Save failed.', 'error');
        btn.disabled = false;
        btn.textContent = 'Save Project';
      }
    });

    document.body.appendChild(backdrop);
  }

  render();
}
