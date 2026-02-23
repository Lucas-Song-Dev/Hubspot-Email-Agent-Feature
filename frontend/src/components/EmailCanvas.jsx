import React from 'react';
import { BlockRenderer } from './BlockRenderer';

export function EmailCanvas({ state, onUpdateState, addBlock, updateBlockContent, removeBlock }) {
  const { subject, previewText, from, sendTo, dontSendTo, blocks } = state;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f5f8fa]">
      <div className="p-4 space-y-2 bg-white border-b border-gray-200">
        <div className="grid grid-cols-1 gap-2">
            <label className="text-sm text-gray-600">
            Send to:
            <input
              type="text"
              value={sendTo}
              className="ml-2 border border-gray-200 rounded px-2 py-1 w-full max-w-md text-sm"
              placeholder="Recipients"
              readOnly
            />
          </label>
          <label className="text-sm text-gray-600">
            Don't send to:
            <input
              type="text"
              value={dontSendTo}
              className="ml-2 border border-gray-200 rounded px-2 py-1 w-full max-w-md text-sm"
              placeholder="Exclude"
              readOnly
            />
          </label>
          <label className="text-sm text-gray-600">
            From:
            <input
              type="text"
              value={from}
              readOnly
              className="ml-2 border border-gray-200 rounded px-2 py-1 w-full max-w-md text-sm bg-gray-50"
            />
          </label>
            <label className="text-sm text-gray-600">
            Subject line:
            <input
              type="text"
              value={subject}
              onChange={(e) => onUpdateState?.((s) => ({ ...s, subject: e.target.value }))}
              className="ml-2 border border-gray-200 rounded px-2 py-1 w-full max-w-md text-sm"
              placeholder="Subject"
            />
          </label>
          <label className="text-sm text-gray-600">
            Preview text:
            <input
              type="text"
              value={previewText}
              onChange={(e) => onUpdateState?.((s) => ({ ...s, previewText: e.target.value }))}
              className="ml-2 border border-gray-200 rounded px-2 py-1 w-full max-w-md text-sm"
              placeholder="Preview"
            />
          </label>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-auto">
        <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-lg shadow-sm min-h-[320px] p-4">
          {blocks.length === 0 ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg h-64 flex items-center justify-center text-gray-500 text-sm">
              Drop content here
            </div>
          ) : (
            <div>
              {blocks.map((block) => (
                <BlockRenderer
                  key={block.id}
                  block={block}
                  onContentChange={updateBlockContent}
                  onRemove={removeBlock}
                />
              ))}
            </div>
          )}
        </div>
        <div className="max-w-2xl mx-auto mt-2 text-center">
          <a href="#" className="text-[var(--hubspot-orange)] text-sm hover:underline">
            Unsubscribe
          </a>
          <span className="text-gray-400 mx-1">|</span>
          <a href="#" className="text-[var(--hubspot-orange)] text-sm hover:underline">
            Manage preferences
          </a>
        </div>
      </div>
    </div>
  );
}
