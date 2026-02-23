import React, { useRef, useEffect } from 'react';

export function BlockRenderer({ block, onContentChange, onRemove }) {
  const { id, type, content } = block;
  const textRef = useRef(null);

  const textHtml = (type === 'text' && (content?.html ?? '')) || '';
  useEffect(() => {
    if (type === 'text' && textRef.current) {
      const next = textHtml || '<p>Click to edit</p>';
      if (textRef.current.innerHTML !== next) textRef.current.innerHTML = next;
    }
  }, [type, textHtml]);

  const handleTextBlur = () => {
    if (textRef.current) onContentChange?.(id, { ...content, html: textRef.current.innerHTML });
  };

  if (type === 'text') {
    return (
      <div className="border border-gray-200 rounded p-3 bg-white mb-2">
        <div
          ref={textRef}
          className="email-block-text min-h-[60px] text-[var(--hubspot-charcoal)] text-[15px] leading-relaxed outline-none [&_p]:my-1 [&_br]:block [&_p:empty]:min-h-[1em]"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Click to edit..."
          onBlur={handleTextBlur}
          dangerouslySetInnerHTML={{ __html: textHtml || '<p><br></p>' }}
        />
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] mt-1 hover:underline">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'button') {
    return (
      <div className="border border-gray-200 rounded p-3 bg-white mb-2">
        <a
          href={content?.url ?? '#'}
          className="inline-block px-4 py-2 bg-[var(--hubspot-orange)] text-white rounded no-underline hover:bg-[var(--hubspot-orange-hover)]"
        >
          {content?.text ?? 'Button'}
        </a>
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] mt-1 block hover:underline">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'image') {
    return (
      <div className="border border-gray-200 rounded p-3 bg-white mb-2">
        {content?.src ? (
          <img src={content.src} alt={content?.alt ?? ''} className="max-w-full h-auto" />
        ) : (
          <div className="h-24 bg-gray-100 rounded flex items-center justify-center text-gray-500 text-sm">
            Image (add URL)
          </div>
        )}
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] mt-1">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'divider') {
    return (
      <div className="my-2">
        <hr className="border-gray-300" />
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)]">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'footer') {
    return (
      <div className="border border-gray-200 rounded p-3 bg-gray-50 mb-2 text-sm text-gray-600">
        <div dangerouslySetInnerHTML={{ __html: content?.html ?? '<p>Footer</p>' }} />
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] mt-1">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'html') {
    return (
      <div className="border border-gray-200 rounded p-3 bg-white mb-2">
        <div className="text-sm text-gray-600" dangerouslySetInnerHTML={{ __html: content?.html ?? '' }} />
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] mt-1">
            Remove
          </button>
        )}
      </div>
    );
  }

  if (type === 'video' || type === 'social' || type === 'products' || type === 'cart' || type === 'payments') {
    return (
      <div className="border border-dashed border-gray-300 rounded p-3 bg-gray-50 mb-2 text-gray-500 text-sm">
        <span className="capitalize">{type}</span> block
        {onRemove && (
          <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] ml-2">
            Remove
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded p-2 mb-2 text-gray-500 text-sm">
      Unknown block: {type}
      {onRemove && (
        <button type="button" onClick={() => onRemove(id)} className="text-xs text-[var(--hubspot-orange)] ml-2">
          Remove
        </button>
      )}
    </div>
  );
}
