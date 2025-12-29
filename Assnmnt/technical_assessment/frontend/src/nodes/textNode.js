// textNode.js
import { useState, useEffect, useRef, useCallback } from "react";
import { BaseNode } from "./BaseNode";

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || "{{input}}");
  const [nodeHeight, setNodeHeight] = useState(data?.height || 100);
  const textareaRef = useRef(null);

  // Extract variables from text like {{variable_name}}
  const extractVariables = useCallback((text) => {
    const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
    const variables = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
      variables.push(match[1]);
    }

    // Remove duplicates
    return [...new Set(variables)];
  }, []);

  const handleTextChange = useCallback((e) => {
    const newText = e.target.value;
    setCurrText(newText);

    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  const variables = extractVariables(currText);

  // Create handles for each variable
  const leftHandles = variables.map((variable, index) => ({
    position: "left",
    id: `${id}-${variable}`,
    label: variable,
    style: { top: `${(index + 1) * (100 / (variables.length + 1))}%` },
  }));

  // Update height only when needed (not on every render)
  useEffect(() => {
    if (textareaRef.current) {
      const textareaHeight = textareaRef.current.scrollHeight;
      const baseHeight = 140; // Header + padding
      const newHeight = Math.max(baseHeight + textareaHeight, 100);

      if (newHeight !== nodeHeight) {
        setNodeHeight(newHeight);
      }
    }
  }, [currText, nodeHeight]);

  return (
    <BaseNode
      id={id}
      data={data}
      title="Text"
      handles={[
        ...leftHandles,
        { position: "right", id: `${id}-output`, label: "text" },
      ]}
      style={{ minHeight: nodeHeight }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Text Content:
          <textarea
            ref={textareaRef}
            value={currText}
            onChange={handleTextChange}
            placeholder="Enter text. Use {{variable}} for inputs..."
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
              minHeight: "60px",
              resize: "none",
              fontFamily: "inherit",
              fontSize: "12px",
            }}
            rows={3}
          />
        </label>

        {variables.length > 0 && (
          <div style={{ marginTop: "8px" }}>
            <div
              style={{
                fontSize: "11px",
                color: "#6b7280",
                fontWeight: "500",
                marginBottom: "4px",
              }}
            >
              Detected Variables:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
              {variables.map((variable) => (
                <span
                  key={variable}
                  style={{
                    fontSize: "10px",
                    backgroundColor: "#dbeafe",
                    color: "#1e40af",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    border: "1px solid #93c5fd",
                  }}
                >
                  {variable}
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            fontSize: "11px",
            color: "#9ca3af",
            fontStyle: "italic",
            marginTop: "4px",
          }}
        >
          {`Tip: Use {{variable_name}} to create input handles`}
        </div>
      </div>
    </BaseNode>
  );
};
