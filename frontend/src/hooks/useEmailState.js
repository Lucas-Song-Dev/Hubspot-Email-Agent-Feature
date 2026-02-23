import { useState, useCallback, useEffect } from 'react';
import {
  loadEmailState,
  saveEmailState,
  generateBlockId,
  DEFAULT_BLOCK_CONTENT,
  BLOCK_TYPES,
  plainTextToHtml,
} from '../lib/emailModel';

export function useEmailState() {
  const [state, setState] = useState(loadEmailState);

  useEffect(() => {
    saveEmailState(state);
  }, [state]);

  const updateState = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next ?? prev;
    });
  }, []);

  const addBlock = useCallback((blockType, position, content) => {
    const type = BLOCK_TYPES.includes(blockType) ? blockType : 'text';
    const defaultContent = DEFAULT_BLOCK_CONTENT[type] ?? DEFAULT_BLOCK_CONTENT.text;
    const block = {
      id: generateBlockId(),
      type,
      content: content ?? defaultContent,
    };
    setState((prev) => ({
      ...prev,
      blocks: [
        ...prev.blocks.slice(0, Math.max(0, position)),
        block,
        ...prev.blocks.slice(Math.max(0, position)),
      ],
    }));
  }, []);

  const replaceBlockContent = useCallback((blockId, content) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId ? { ...b, content: content ?? b.content } : b
      ),
    }));
  }, []);

  const removeBlock = useCallback((blockId) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== blockId),
    }));
  }, []);

  const setFullEmail = useCallback((subject, previewText, blocks) => {
    setState((prev) => ({
      ...prev,
      subject: subject ?? prev.subject,
      previewText: previewText ?? prev.previewText,
      blocks: Array.isArray(blocks) ? blocks : prev.blocks,
    }));
  }, []);

  const updateBlockContent = useCallback((blockId, contentUpdater) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId
          ? { ...b, content: typeof contentUpdater === 'function' ? contentUpdater(b.content) : contentUpdater }
          : b
      ),
    }));
  }, []);

  /** Apply multiple tool calls in order in a single state update */
  const applyToolCalls = useCallback((tools) => {
    if (!Array.isArray(tools) || tools.length === 0) return;
    setState((prev) => {
      let next = { ...prev, blocks: [...prev.blocks] };
      for (const tool of tools) {
        const { name, input } = tool;
        if (name === 'replace_block_content' && input?.block_id != null) {
          next = {
            ...next,
            blocks: next.blocks.map((b) => {
              if (b.id !== input.block_id) return b;
              const c = input.content ?? b.content;
              if (b.type === 'text' && c && typeof c === 'object') {
                const html = c.html != null ? c.html : plainTextToHtml(c.text ?? '');
                return { ...b, content: { html: html || '<p>Click to edit</p>' } };
              }
              return { ...b, content: c ?? b.content };
            }),
          };
        } else if (name === 'add_block' && input?.block_type != null) {
          const type = BLOCK_TYPES.includes(input.block_type) ? input.block_type : 'text';
          const defaultContent = DEFAULT_BLOCK_CONTENT[type] ?? DEFAULT_BLOCK_CONTENT.text;
          let content = input.content ?? defaultContent;
          if (type === 'text') {
            const raw = typeof content === 'string' ? content : content;
            const html =
              (typeof raw === 'object' && raw?.html != null)
                ? raw.html
                : (typeof raw === 'string' ? raw : plainTextToHtml(raw?.text ?? ''));
            content = { html: html || '<p>Click to edit</p>' };
          }
          const block = {
            id: generateBlockId(),
            type,
            content,
          };
          const pos = Math.max(0, typeof input.position === 'number' ? input.position : next.blocks.length);
          next = {
            ...next,
            blocks: [...next.blocks.slice(0, pos), block, ...next.blocks.slice(pos)],
          };
        } else if (name === 'remove_block' && input?.block_id != null) {
          next = { ...next, blocks: next.blocks.filter((b) => b.id !== input.block_id) };
        } else if (name === 'set_full_email') {
          const rawBlocks = Array.isArray(input?.blocks) ? input.blocks : next.blocks;
          const blocks = rawBlocks.map((b) => {
            const c = b?.content ?? {};
            if (b?.type === 'text') {
              const html =
                typeof c === 'string'
                  ? c
                  : (c.html != null ? c.html : plainTextToHtml(c.text ?? ''));
              return { ...b, id: b.id || generateBlockId(), type: 'text', content: { html: html || '<p>Click to edit</p>' } };
            }
            if (b?.type === 'footer') {
              const html = c.html != null ? c.html : plainTextToHtml(c.text ?? '');
              return { ...b, id: b.id || generateBlockId(), type: 'footer', content: { html: html || '<p></p>' } };
            }
            return { ...b, id: b.id || generateBlockId(), content: b.content ?? {} };
          });
          next = {
            ...next,
            subject: input?.subject ?? next.subject,
            previewText: input?.preview_text ?? next.previewText,
            blocks,
          };
        }
      }
      return next;
    });
  }, []);

  return {
    state,
    setState: updateState,
    addBlock,
    replaceBlockContent,
    removeBlock,
    setFullEmail,
    updateBlockContent,
    applyToolCalls,
  };
}
