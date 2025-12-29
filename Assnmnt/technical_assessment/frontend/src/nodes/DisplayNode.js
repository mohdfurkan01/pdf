import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const DisplayNode = ({ id, data }) => {
  const [label, setLabel] = useState(data?.label || "Display");

  return (
    <BaseNode
      id={id}
      data={data}
      title="Display"
      handles={[{ position: "left", id: `${id}-input`, label: "value" }]}
      style={{ backgroundColor: "#dbeafe" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Label:
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
            }}
          />
        </label>
        <div
          style={{
            padding: "8px",
            backgroundColor: "#f9fafb",
            borderRadius: "4px",
            fontSize: "12px",
            color: "#4b5563",
            minHeight: "40px",
            border: "1px dashed #d1d5db",
          }}
        >
          Value will be displayed here
        </div>
      </div>
    </BaseNode>
  );
};
