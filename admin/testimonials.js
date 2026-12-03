/**
 * Admin Testimonials Management Module
 */
import { escapeHtml } from '../js/utils.js';
import { mountCrudModule } from './admin-core.js';

export async function renderTestimonialsModule(container) {
  await mountCrudModule(container, {
    title: 'Testimonials Management',
    singular: 'Testimonial',
    table: 'testimonials',
    columns: [
      { key: 'client_name', label: 'Client Name' },
      { key: 'client_designation', label: 'Designation' },
      { key: 'rating', label: 'Rating', render: (r) => `${'★'.repeat(Number(r.rating) || 5)}` }
    ],
    fields: [
      { name: 'client_name', label: 'Client Name', required: true },
      { name: 'client_designation', label: 'Client Designation / Company' },
      {
        name: 'client_image_url',
        pathField: 'client_image_path',
        label: 'Client Photo (Optional)',
        type: 'file',
        bucket: 'general-media',
        accept: 'image/*'
      },
      { name: 'testimonial_text', label: 'Testimonial Quote', type: 'textarea', required: true },
      { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5, defaultValue: 5, required: true },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Published (section auto-hides when 0 are visible)', type: 'checkbox', defaultValue: true }
    ]
  });
}
