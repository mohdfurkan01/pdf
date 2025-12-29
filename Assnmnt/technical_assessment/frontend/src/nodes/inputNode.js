import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const InputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(
    data?.inputName || id.replace("customInput-", "input_")
  );
  const [inputType, setInputType] = useState(data.inputType || "Text");

  return (
    <BaseNode
      id={id}
      data={data}
      title="Input"
      handles={[{ position: "right", id: `${id}-value`, label: "value" }]}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Name:
          <input
            type="text"
            value={currName}
            onChange={(e) => setCurrName(e.target.value)}
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
            }}
          />
        </label>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Type:
          <select
            value={inputType}
            onChange={(e) => setInputType(e.target.value)}
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
              backgroundColor: "white",
            }}
          >
            <option value="Text">Text</option>
            <option value="File">File</option>
            <option value="Number">Number</option>
            <option value="Boolean">Boolean</option>
          </select>
        </label>
      </div>
    </BaseNode>
  );
};
