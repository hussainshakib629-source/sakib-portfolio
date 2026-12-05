/**
 * Admin Skills Management Module (0–100 Validation, Nullable Percentage)
 */
import { escapeHtml } from '../js/utils.js';
import { mountCrudModule } from './admin-core.js';

export async function renderSkillsModule(container) {
  await mountCrudModule(container, {
    title: 'Skills Management',
    singular: 'Skill',
    table: 'skills',
    columns: [
      { key: 'name', label: 'Skill Name' },
      { key: 'category', label: 'Category' },
      {
        key: 'percentage',
        label: 'Proficiency %',
        render: (r) =>
          r.percentage !== null && r.percentage !== undefined
            ? `<strong>${escapeHtml(r.percentage)}%</strong>`
            : `<span style="color:var(--text-secondary);">Unset</span>`
      }
    ],
    fields: [
      { name: 'name', label: 'Skill Name', required: true },
      { name: 'category', label: 'Category', required: true, placeholder: 'e.g. Visual Design' },
      {
        name: 'icon',
        label: 'Icon',
        type: 'select',
        options: ['pen-tool', 'palette', 'layers', 'pencil-ruler', 'figma', 'image', 'monitor', 'clapperboard', 'video', 'wand-sparkles', 'type', 'megaphone', 'share-2', 'code', 'film', 'sparkles', 'layout', 'play-circle']
      },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'percentage',
        label: 'Proficiency Percentage (0–100, leave blank if unset)',
        type: 'number',
        min: 0,
        max: 100,
        nullable: true,
        placeholder: 'Leave blank or enter 0–100'
      },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Show on public website', type: 'checkbox', defaultValue: true }
    ]
  });
}
