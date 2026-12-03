/**
 * Admin Education Management Module
 */
import { mountCrudModule } from './admin-core.js';

export async function renderEducationModule(container) {
  await mountCrudModule(container, {
    title: 'Education Management',
    singular: 'Education Record',
    table: 'education',
    columns: [
      { key: 'degree', label: 'Degree / Qualification' },
      { key: 'institution', label: 'Institution' },
      { key: 'subject', label: 'Subject' },
      { key: 'start_date', label: 'Start' },
      { key: 'end_date', label: 'End' }
    ],
    fields: [
      { name: 'institution', label: 'Institution Name', required: true },
      { name: 'degree', label: 'Degree or Qualification', required: true },
      { name: 'subject', label: 'Subject / Field of Study' },
      { name: 'start_date', label: 'Start Year / Date', required: true, placeholder: 'e.g. 2022' },
      { name: 'end_date', label: 'End Year / Date', placeholder: 'e.g. 2026 or Expected' },
      { name: 'description', label: 'Description / Highlights', type: 'textarea' },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible on public portfolio', type: 'checkbox', defaultValue: true }
    ]
  });
}
