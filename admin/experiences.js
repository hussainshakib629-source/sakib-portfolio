/**
 * Admin Experience & Statistics Management Modules
 */
import { mountCrudModule } from './admin-core.js';

export async function renderExperiencesModule(container) {
  await mountCrudModule(container, {
    title: 'Experience Management',
    singular: 'Experience',
    table: 'experiences',
    columns: [
      { key: 'position', label: 'Position' },
      { key: 'company', label: 'Company' },
      { key: 'start_date', label: 'Start' },
      { key: 'end_date', label: 'End', render: (r) => (r.is_current ? 'Present' : r.end_date || '—') }
    ],
    fields: [
      { name: 'position', label: 'Position / Role', required: true },
      { name: 'company', label: 'Company / Organization', required: true },
      { name: 'employment_type', label: 'Employment Type', placeholder: 'Full-time, Freelance, Contract' },
      { name: 'location', label: 'Location', placeholder: 'Dhaka, Bangladesh / Remote' },
      { name: 'start_date', label: 'Start Date', required: true, placeholder: 'e.g. Jan 2024' },
      { name: 'end_date', label: 'End Date (leave blank if current)', placeholder: 'e.g. Dec 2025' },
      { name: 'is_current', label: 'Currently working here', type: 'checkbox', defaultValue: false },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible on public portfolio', type: 'checkbox', defaultValue: true }
    ]
  });
}

export async function renderStatisticsModule(container) {
  await mountCrudModule(container, {
    title: 'Statistics & Achievements Management',
    singular: 'Metric',
    table: 'statistics',
    columns: [
      { key: 'label', label: 'Metric Label' },
      { key: 'value', label: 'Genuine Value' }
    ],
    fields: [
      { name: 'label', label: 'Metric Label', required: true, placeholder: 'e.g. Completed Projects' },
      { name: 'value', label: 'Metric Value (Genuine only)', required: true, placeholder: 'e.g. 24+' },
      {
        name: 'icon',
        label: 'Icon',
        type: 'select',
        options: ['award', 'briefcase', 'users', 'trending-up', 'sparkles', 'layers']
      },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible on public portfolio', type: 'checkbox', defaultValue: true }
    ]
  });
}
