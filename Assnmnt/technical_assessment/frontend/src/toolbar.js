// toolbar.js
import { DraggableNode } from "./draggableNode";

export const PipelineToolbar = () => {
  return (
    <div className="toolbar-container">
      <div className="toolbar-title">VectorShift Node Builder</div>
      <div className="draggable-nodes-grid">
        <DraggableNode type="customInput" label="Input" />
        <DraggableNode type="llm" label="LLM" />
        <DraggableNode type="customOutput" label="Output" />
        <DraggableNode type="text" label="Text" />
        <DraggableNode type="number" label="Number" />
        <DraggableNode type="condition" label="Condition" />
        <DraggableNode type="join" label="Join" />
        <DraggableNode type="delay" label="Delay" />
        <DraggableNode type="display" label="Display" />
      </div>
    </div>
  );
};
