/**
 * Admin Contact Messages Inbox Module (Private — Admin Read/Update/Delete Only)
 */
import { deleteRow, fetchTableRows, upsertRow } from '../js/api.js';
import { confirmAction, escapeHtml, formatDate, showToast } from '../js/utils.js';
import { renderAdminCard } from './admin-core.js';

export async function renderMessagesModule(container, onBadgeUpdate) {
  let messages = await fetchTableRows('contact_messages', 'created_at', false);
  let filter = 'all';

  function render() {
    const filtered =
      filter === 'unread' ? messages.filter((m) => !m.is_read) : filter === 'read' ? messages.filter((m) => m.is_read) : messages;

    const actions = `
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="filter-pill ${filter === 'all' ? 'is-active' : ''}" data-msg-filter="all">All (${messages.length})</button>
        <button type="button" class="filter-pill ${filter === 'unread' ? 'is-active' : ''}" data-msg-filter="unread">Unread (${messages.filter((m) => !m.is_read).length})</button>
        <button type="button" class="filter-pill ${filter === 'read' ? 'is-active' : ''}" data-msg-filter="read">Read</button>
      </div>
    `;

    const body = filtered.length
      ? `
      <div class="table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Sender</th>
              <th>Subject</th>
              <th>Received</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (m) => `
              <tr>
                <td>
                  <strong>${escapeHtml(m.full_name)}</strong><br>
                  <span style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(m.email)}</span>
                </td>
                <td>${escapeHtml(m.subject)}</td>
                <td>${formatDate(m.created_at)}</td>
                <td><span class="status-pill ${m.is_read ? 'status-pill--pub' : 'status-pill--unread'}">${m.is_read ? 'Read' : 'Unread'}</span></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" data-view="${m.id}">View</button>
                    <button type="button" class="icon-btn" data-toggle-read="${m.id}">${m.is_read ? 'Mark Unread' : 'Mark Read'}</button>
                    <button type="button" class="icon-btn icon-btn--danger" data-del="${m.id}">Delete</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      : `<div class="empty-state"><strong>No messages in this view</strong><span>Contact form submissions are stored privately here.</span></div>`;

    container.innerHTML = renderAdminCard('Contact Messages Inbox', actions, body);

    container.querySelectorAll('[data-msg-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filter = btn.dataset.msgFilter;
        render();
      });
    });

    container.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = messages.find((m) => String(m.id) === btn.dataset.view);
        if (!msg) return;
        if (!msg.is_read) {
          await upsertRow('contact_messages', { is_read: true }, msg.id).catch(() => {});
          msg.is_read = true;
          if (onBadgeUpdate) onBadgeUpdate();
        }
        openMessageModal(msg);
        render();
      });
    });

    container.querySelectorAll('[data-toggle-read]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = messages.find((m) => String(m.id) === btn.dataset.toggleRead);
        if (!msg) return;
        try {
          const next = !msg.is_read;
          await upsertRow('contact_messages', { is_read: next }, msg.id);
          msg.is_read = next;
          if (onBadgeUpdate) onBadgeUpdate();
          render();
        } catch (err) {
          showToast(err.message || 'Update failed.', 'error');
        }
      });
    });

    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await confirmAction('Delete Message', 'Permanently delete this contact message?');
        if (!ok) return;
        try {
          await deleteRow('contact_messages', btn.dataset.del);
          messages = messages.filter((m) => String(m.id) !== btn.dataset.del);
          if (onBadgeUpdate) onBadgeUpdate();
          showToast('Message deleted.', 'success');
          render();
        } catch (err) {
          showToast(err.message || 'Delete failed.', 'error');
        }
      });
    });
  }

  function openMessageModal(msg) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Close">✕</button>
        <span class="eyebrow" style="margin-bottom:0.4rem;">Message Details</span>
        <h2 style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;margin-bottom:0.6rem;">${escapeHtml(msg.subject)}</h2>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
          From <strong>${escapeHtml(msg.full_name)}</strong> (${escapeHtml(msg.email)}) · ${formatDate(msg.created_at)}
        </p>
        <div style="background:var(--bg-primary);border:1px solid var(--border-color);border-radius:var(--radius-sm);padding:1rem;white-space:pre-wrap;line-height:1.65;">${escapeHtml(msg.message)}</div>
        <div style="margin-top:1.1rem;display:flex;justify-content:flex-end;gap:0.6rem;">
          <a class="btn btn--primary btn--sm" href="mailto:${escapeHtml(msg.email)}?subject=${encodeURIComponent('Re: ' + (msg.subject || ''))}">Reply via Email</a>
        </div>
      </div>
    `;
    backdrop.querySelector('.modal-close').addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    document.body.appendChild(backdrop);
  }

  render();
}
