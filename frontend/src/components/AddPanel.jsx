import React, { useState } from 'react';
import { BLOCK_TYPES, DEFAULT_BLOCK_CONTENT } from '../lib/emailModel';

const MODULE_GROUPS = [
  { label: 'Base', types: ['text', 'button', 'social', 'html'] },
  { label: 'Media', types: ['image', 'video'] },
  { label: 'Structure', types: ['divider', 'footer'] },
  { label: 'Ecommerce', types: ['products', 'cart', 'payments'] },
];

const MODULE_LABELS = {
  text: 'Text',
  button: 'Button',
  social: 'Social',
  html: 'HTML',
  image: 'Image',
  video: 'Video',
  divider: 'Divider',
  footer: 'Footer',
  products: 'Products',
  cart: 'Cart',
  payments: 'Payments',
};

export function AddPanel({ onAddBlock, onClose }) {
  const [activeTab, setActiveTab] = useState('Modules');
  const [search, setSearch] = useState('');

  const handleAdd = (blockType) => {
    const content = DEFAULT_BLOCK_CONTENT[blockType] ?? DEFAULT_BLOCK_CONTENT.text;
    onAddBlock(blockType, content);
  };

  return (
    <div className="w-64 flex-shrink-0 border-r border-gray-200 bg-white flex flex-col">
      <div className="p-3 border-b border-gray-200 flex items-center justify-between">
        <span className="font-medium flex items-center gap-1">
          <span>Add</span>
          <span className="text-lg">+</span>
        </span>
        {onClose && (
          <button type="button" onClick={onClose} className="text-[var(--hubspot-charcoal)] hover:text-[var(--hubspot-orange)]" aria-label="Close">
            ×
          </button>
        )}
      </div>
      <div className="flex border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab('Modules')}
          className={`flex-1 py-2 text-sm ${activeTab === 'Modules' ? 'border-b-2 border-[var(--hubspot-orange)] text-[var(--hubspot-orange)] font-medium' : 'text-[var(--hubspot-charcoal)]'}`}
        >
          Modules
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('Sections')}
          className={`flex-1 py-2 text-sm ${activeTab === 'Sections' ? 'border-b-2 border-[var(--hubspot-orange)] text-[var(--hubspot-orange)] font-medium' : 'text-[var(--hubspot-charcoal)]'}`}
        >
          Sections
        </button>
      </div>
      <div className="p-2">
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">⌕</span>
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-6 pr-2 py-1.5 border border-gray-200 rounded text-sm"
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto px-2 pb-4">
        {activeTab === 'Modules' && (
          <>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-2 mb-1">
              All default modules (11)
            </div>
            {MODULE_GROUPS.map((group) => (
              <div key={group.label} className="mb-3">
                <div className="text-xs font-medium text-gray-600 mb-1">{group.label}</div>
                <div className="grid grid-cols-2 gap-1">
                  {group.types.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleAdd(t)}
                      className="border border-gray-200 rounded p-2 text-left text-sm hover:bg-gray-50 flex flex-col items-center gap-0.5"
                    >
                      <span className="text-gray-400 text-lg">□</span>
                      <span>{MODULE_LABELS[t] ?? t}</span>
                      {t === 'cart' && <span className="text-xs text-amber-600">Beta</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-2 mb-1">
              Custom modules (0)
            </div>
            <button type="button" className="text-sm text-[var(--hubspot-orange)] hover:underline">
              Edit
            </button>
          </>
        )}
        {activeTab === 'Sections' && (
          <div className="text-sm text-gray-500 py-4">Sections (placeholder)</div>
        )}
      </div>
    </div>
  );
}
