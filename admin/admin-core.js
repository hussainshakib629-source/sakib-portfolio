/**
 * Shared Admin CRUD & Form Rendering Helpers
 * Eliminates duplicated form, table, reorder, and upload logic across modules.
 */
import { deleteRow, fetchTableRows, uploadToBucket, upsertRow } from '../js/api.js';
import { confirmAction, escapeHtml, sanitizeUrl, showToast } from '../js/utils.js';

export function renderAdminCard(title, actionsHtml, bodyHtml) {
  return `
    <section class="admin-card">
      <div class="admin-card__head">
        <h2 class="admin-card__title">${escapeHtml(title)}</h2>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">${actionsHtml || ''}</div>
      </div>
      <div>${bodyHtml}</div>
    </section>
  `;
}

export function buildFieldHtml(field, value) {
  const val = value ?? field.defaultValue ?? '';
  const id = `f-${field.name}`;

  if (field.type === 'checkbox') {
    return `
      <label style="display:flex;align-items:center;gap:0.55rem;font-size:0.9rem;font-weight:600;cursor:pointer;">
        <input type="checkbox" name="${escapeHtml(field.name)}" ${val ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--deep-sage);">
        <span>${escapeHtml(field.label)}</span>
      </label>
    `;
  }

  if (field.type === 'textarea') {
    return `
      <div class="form-field">
        <label class="form-label" for="${id}">${escapeHtml(field.label)}</label>
        <textarea class="form-textarea" id="${id}" name="${escapeHtml(field.name)}" ${field.required ? 'required' : ''} placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(val)}</textarea>
      </div>
    `;
  }

  if (field.type === 'select') {
    const opts = (field.options || [])
      .map((opt) => {
        const oVal = typeof opt === 'string' ? opt : opt.value;
        const oLabel = typeof opt === 'string' ? opt : opt.label;
        return `<option value="${escapeHtml(oVal)}" ${String(val) === String(oVal) ? 'selected' : ''}>${escapeHtml(oLabel)}</option>`;
      })
      .join('');
    return `
      <div class="form-field">
        <label class="form-label" for="${id}">${escapeHtml(field.label)}</label>
        <select class="form-select" id="${id}" name="${escapeHtml(field.name)}">${opts}</select>
      </div>
    `;
  }

  if (field.type === 'file') {
    const safePreview = sanitizeUrl(val);
    return `
      <div class="form-field" data-upload-field="${escapeHtml(field.name)}">
        <label class="form-label" for="${id}">${escapeHtml(field.label)}</label>
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          ${
            safePreview && !field.isDocument
              ? `<img src="${escapeHtml(safePreview)}" alt="Preview" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border-color);">`
              : safePreview
                ? `<a class="btn btn--outline btn--sm" href="${escapeHtml(safePreview)}" target="_blank" rel="noopener noreferrer">Open Current File</a>`
                : ''
          }
          <input class="form-input" id="${id}" type="file" data-file-input="${escapeHtml(field.name)}" accept="${escapeHtml(field.accept || 'image/*')}" style="flex:1;min-width:200px;">
        </div>
        <input type="hidden" name="${escapeHtml(field.name)}" value="${escapeHtml(val)}">
        ${field.pathField ? `<input type="hidden" name="${escapeHtml(field.pathField)}" value="${escapeHtml(field.pathValue || '')}">` : ''}
      </div>
    `;
  }

  return `
    <div class="form-field">
      <label class="form-label" for="${id}">${escapeHtml(field.label)}</label>
      <input class="form-input" id="${id}" name="${escapeHtml(field.name)}" type="${escapeHtml(field.type || 'text')}"
        value="${escapeHtml(val)}"
        ${field.required ? 'required' : ''}
        ${field.min !== undefined ? `min="${field.min}"` : ''}
        ${field.max !== undefined ? `max="${field.max}"` : ''}
        placeholder="${escapeHtml(field.placeholder || '')}">
    </div>
  `;
}

export function extractFormPayload(form, fields) {
  const payload = {};
  for (const field of fields) {
    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(form.elements[field.name]?.checked);
    } else if (field.type === 'number') {
      const raw = form.elements[field.name]?.value?.trim() ?? '';
      if (raw === '' && field.nullable) {
        payload[field.name] = null;
      } else {
        const num = Number(raw);
        if (Number.isNaN(num)) throw new Error(`${field.label} must be a valid number.`);
        if (field.min !== undefined && num < field.min) throw new Error(`${field.label} must be at least ${field.min}.`);
        if (field.max !== undefined && num > field.max) throw new Error(`${field.label} must be at most ${field.max}.`);
        payload[field.name] = num;
      }
    } else if (field.type === 'tags') {
      const raw = form.elements[field.name]?.value || '';
      payload[field.name] = raw.split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      payload[field.name] = form.elements[field.name]?.value?.trim() ?? '';
      if (field.pathField && form.elements[field.pathField]) {
        payload[field.pathField] = form.elements[field.pathField].value.trim();
      }
    }
  }
  return payload;
}

export async function bindFileUploadInputs(container, fields, currentRow = {}) {
  for (const field of fields) {
    if (field.type !== 'file') continue;
    const input = container.querySelector(`[data-file-input="${field.name}"]`);
    if (!input) continue;

    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      const hiddenUrl = container.querySelector(`input[name="${field.name}"]`);
      const hiddenPath = field.pathField ? container.querySelector(`input[name="${field.pathField}"]`) : null;
      const oldPath = hiddenPath?.value || currentRow?.[field.pathField] || '';

      try {
        showToast(`Uploading ${file.name}...`, 'info');
        const res = await uploadToBucket({
          bucketName: field.bucket,
          file,
          folder: field.folder || '',
          oldPath
        });
        if (hiddenUrl) hiddenUrl.value = res.publicUrl;
        if (hiddenPath) hiddenPath.value = res.filePath;
        const fieldWrap = container.querySelector(`[data-upload-field="${field.name}"]`);
        if (fieldWrap && !field.isDocument) {
          let img = fieldWrap.querySelector('img');
          if (!img) {
            img = document.createElement('img');
            img.alt = 'Preview';
            img.style.cssText = 'width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid var(--border-color);';
            input.parentElement.prepend(img);
          }
          img.src = res.publicUrl;
        }
        showToast('File uploaded! Click Save to persist changes.', 'success');
      } catch (err) {
        showToast(err.message || 'Upload failed.', 'error');
        input.value = '';
      }
    });
  }
}

/**
 * Generic CRUD Table + Modal Editor Module
 */
export async function mountCrudModule(container, config) {
  const {
    title,
    singular,
    table,
    orderColumn = 'display_order',
    columns,
    fields,
    visibilityField = 'is_visible',
    onAfterSave
  } = config;

  let rows = await fetchTableRows(table, orderColumn, true);

  function render() {
    const tableHtml = rows.length
      ? `
      <div class="table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              ${columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}
              <th>Status</th>
              <th>Order</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, idx) => `
              <tr>
                ${columns.map((c) => `<td>${c.render ? c.render(row) : escapeHtml(row[c.key] ?? '—')}</td>`).join('')}
                <td>
                  <span class="status-pill ${row[visibilityField] ? 'status-pill--pub' : 'status-pill--draft'}">
                    ${row[visibilityField] ? 'Visible' : 'Hidden'}
                  </span>
                </td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" data-move="${row.id}:-1" ${idx === 0 ? 'disabled' : ''} title="Move Up">↑</button>
                    <button type="button" class="icon-btn" data-move="${row.id}:1" ${idx === rows.length - 1 ? 'disabled' : ''} title="Move Down">↓</button>
                  </div>
                </td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" data-edit="${row.id}">Edit</button>
                    <button type="button" class="icon-btn icon-btn--danger" data-del="${row.id}">Delete</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      : `<div class="empty-state"><strong>No ${escapeHtml(title.toLowerCase())} yet</strong><span>Click "Add ${escapeHtml(singular)}" to create your first item.</span></div>`;

    container.innerHTML = renderAdminCard(
      title,
      `<button type="button" class="btn btn--primary btn--sm" id="crud-add-btn">+ Add ${escapeHtml(singular)}</button>`,
      tableHtml
    );

    container.querySelector('#crud-add-btn').addEventListener('click', () => openEditor(null));
    container.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = rows.find((r) => String(r.id) === btn.dataset.edit);
        if (row) openEditor(row);
      });
    });
    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await confirmAction(`Delete ${singular}`, 'This action will permanently remove this record.');
        if (!ok) return;
        try {
          await deleteRow(table, btn.dataset.del);
          rows = rows.filter((r) => String(r.id) !== btn.dataset.del);
          showToast(`${singular} deleted.`, 'success');
          render();
        } catch (err) {
          showToast(err.message || 'Delete failed.', 'error');
        }
      });
    });
    container.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [id, dirStr] = btn.dataset.move.split(':');
        const dir = Number(dirStr);
        const idx = rows.findIndex((r) => String(r.id) === id);
        const swapIdx = idx + dir;
        if (idx < 0 || swapIdx < 0 || swapIdx >= rows.length) return;
        const a = rows[idx];
        const b = rows[swapIdx];
        try {
          await Promise.all([
            upsertRow(table, { display_order: swapIdx + 1 }, a.id),
            upsertRow(table, { display_order: idx + 1 }, b.id)
          ]);
          rows = await fetchTableRows(table, orderColumn, true);
          render();
        } catch (err) {
          showToast(err.message || 'Reorder failed.', 'error');
        }
      });
    });
  }

  function openEditor(row) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    const isEdit = Boolean(row);

    const hydratedFields = fields.map((f) => ({
      ...f,
      pathValue: f.pathField && row ? row[f.pathField] || '' : '',
      defaultValue: f.defaultValue !== undefined ? f.defaultValue : f.name === 'display_order' ? rows.length + 1 : ''
    }));

    backdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Close">✕</button>
        <h2 style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;margin-bottom:1rem;">${isEdit ? `Edit ${escapeHtml(singular)}` : `Add ${escapeHtml(singular)}`}</h2>
        <form class="form-grid" id="crud-modal-form">
          ${hydratedFields
            .map((f) => {
              const rawVal = row
                ? f.type === 'tags' && Array.isArray(row[f.name])
                  ? row[f.name].join(', ')
                  : row[f.name]
                : f.defaultValue;
              return buildFieldHtml(f, rawVal);
            })
            .join('')}
          <div style="display:flex;justify-content:flex-end;gap:0.65rem;margin-top:0.5rem;">
            <button type="button" class="btn btn--outline btn--sm" data-cancel>Cancel</button>
            <button type="submit" class="btn btn--primary btn--sm" id="crud-save-btn">Save ${escapeHtml(singular)}</button>
          </div>
        </form>
      </div>
    `;

    const close = () => backdrop.remove();
    backdrop.querySelector('.modal-close').addEventListener('click', close);
    backdrop.querySelector('[data-cancel]').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    const form = backdrop.querySelector('#crud-modal-form');
    bindFileUploadInputs(form, hydratedFields, row || {});

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = backdrop.querySelector('#crud-save-btn');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
      try {
        const payload = extractFormPayload(form, hydratedFields);
        await upsertRow(table, payload, row?.id || null);
        rows = await fetchTableRows(table, orderColumn, true);
        if (onAfterSave) await onAfterSave();
        showToast(`${singular} saved successfully.`, 'success');
        close();
        render();
      } catch (err) {
        showToast(err.message || 'Save failed.', 'error');
        saveBtn.disabled = false;
        saveBtn.textContent = `Save ${singular}`;
      }
    });

    document.body.appendChild(backdrop);
  }

  render();
}
