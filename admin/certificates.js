/**
 * Admin Certificates Management Module
 */
import { escapeHtml, sanitizeUrl } from '../js/utils.js';
import { mountCrudModule } from './admin-core.js';

export async function renderCertificatesModule(container) {
  await mountCrudModule(container, {
    title: 'Certificates Management',
    singular: 'Certificate',
    table: 'certificates',
    columns: [
      {
        key: 'title',
        label: 'Certificate',
        render: (r) => `
          <div style="display:flex;align-items:center;gap:0.6rem;">
            ${r.image_url ? `<img src="${escapeHtml(sanitizeUrl(r.image_url))}" alt="" style="width:42px;height:30px;object-fit:cover;border-radius:6px;border:1px solid var(--border-color);">` : ''}
            <strong>${escapeHtml(r.title)}</strong>
          </div>
        `
      },
      { key: 'issuing_organization', label: 'Issuer' },
      { key: 'issue_date', label: 'Issued' }
    ],
    fields: [
      { name: 'title', label: 'Certificate Title', required: true },
      { name: 'issuing_organization', label: 'Issuing Organization', required: true },
      { name: 'issue_date', label: 'Issue Date', placeholder: 'e.g. Aug 2025' },
      { name: 'credential_id', label: 'Credential ID' },
      { name: 'verification_url', label: 'Verification URL', type: 'url', placeholder: 'https://...' },
      {
        name: 'image_url',
        pathField: 'image_path',
        label: 'Certificate Image',
        type: 'file',
        bucket: 'certificates',
        accept: 'image/*'
      },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible on public portfolio', type: 'checkbox', defaultValue: true }
    ]
  });
}
