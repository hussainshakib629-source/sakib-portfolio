/**
 * Admin Services Management Module
 */
import { escapeHtml } from '../js/utils.js';
import { mountCrudModule } from './admin-core.js';

export async function renderServicesModule(container) {
  await mountCrudModule(container, {
    title: 'Services Management',
    singular: 'Service',
    table: 'services',
    visibilityField: 'is_published',
    columns: [
      { key: 'title', label: 'Service Title' },
      { key: 'category', label: 'Category' },
      {
        key: 'description',
        label: 'Summary',
        render: (r) => `<span style="color:var(--text-secondary);">${escapeHtml((r.description || '').slice(0, 60))}</span>`
      }
    ],
    fields: [
      { name: 'title', label: 'Service Title', required: true },
      { name: 'category', label: 'Category', required: true, placeholder: 'e.g. Digital Marketing' },
      {
        name: 'icon',
        label: 'Icon',
        type: 'select',
        options: ['layers', 'pen-tool', 'palette', 'pencil-ruler', 'figma', 'monitor', 'clapperboard', 'video', 'wand-sparkles', 'type', 'image', 'megaphone', 'share-2', 'code', 'film', 'sparkles', 'layout', 'play-circle']
      },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      {
        name: 'image_url',
        pathField: 'image_path',
        label: 'Optional Service Image',
        type: 'file',
        bucket: 'general-media',
        accept: 'image/*'
      },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_published', label: 'Published', type: 'checkbox', defaultValue: true }
    ]
  });
}
