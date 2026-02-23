import { useState } from 'react';
import { useEmailState } from './hooks/useEmailState';
import { AddPanel } from './components/AddPanel';
import { EmailCanvas } from './components/EmailCanvas';
import { ChatSidebar } from './components/ChatSidebar';

function App() {
  const {
    state: emailState,
    setState: setEmailState,
    addBlock,
    updateBlockContent,
    removeBlock,
    applyToolCalls,
  } = useEmailState();

  const [chatOpen, setChatOpen] = useState(true);
  const [addPanelOpen, setAddPanelOpen] = useState(true);

  const handleAddBlock = (blockType, content) => {
    addBlock(blockType, emailState.blocks.length, content);
  };

  const estimatedSize = () => {
    const str = JSON.stringify(emailState);
    return (new Blob([str]).size / 1024).toFixed(1) + ' KB';
  };

  return (
    <div className="h-screen flex flex-col bg-[#f5f8fa]">
      <header className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button type="button" className="text-[var(--hubspot-charcoal)] hover:text-[var(--hubspot-orange)]">← Back</button>
          <span className="font-medium text-[var(--hubspot-charcoal)]">New email</span>
          <button type="button" className="text-[var(--hubspot-charcoal-light)] text-sm">Display options ▾</button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {}}
            className="px-3 py-1.5 border border-gray-200 rounded text-sm text-[var(--hubspot-charcoal)] hover:bg-gray-50"
          >
            Save
          </button>
          <button type="button" className="px-3 py-1.5 bg-[var(--hubspot-orange)] text-white rounded text-sm hover:bg-[var(--hubspot-orange-hover)]">
            Preview and test ▾
          </button>
          <button type="button" className="px-3 py-1.5 border border-[var(--hubspot-charcoal)] text-[var(--hubspot-charcoal)] rounded text-sm hover:bg-gray-100">
            Review and send
          </button>
          <span className="text-[var(--hubspot-charcoal-light)] text-sm">Estimated size: {estimatedSize()}</span>
          <button type="button" className="text-sm text-[var(--hubspot-charcoal)]">A/B test</button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {addPanelOpen && (
          <AddPanel
            onAddBlock={handleAddBlock}
            onClose={() => setAddPanelOpen(false)}
          />
        )}
        {!addPanelOpen && (
          <button
            type="button"
            onClick={() => setAddPanelOpen(true)}
            className="flex-shrink-0 border-r border-gray-200 bg-white px-2 text-sm text-[var(--hubspot-orange)] hover:bg-gray-50"
          >
            Add +
          </button>
        )}

        <EmailCanvas
          state={emailState}
          onUpdateState={setEmailState}
          addBlock={handleAddBlock}
          updateBlockContent={updateBlockContent}
          removeBlock={removeBlock}
        />

        <ChatSidebar
          emailState={emailState}
          applyToolCalls={applyToolCalls}
          onClose={() => setChatOpen(false)}
          open={chatOpen}
        />
      </div>

      {!chatOpen && (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="fixed bottom-4 right-4 bg-[var(--hubspot-orange)] text-white rounded-full p-3 shadow-lg hover:bg-[var(--hubspot-orange-hover)]"
          aria-label="Open chat"
        >
          💬
        </button>
      )}
    </div>
  );
}

export default App;
