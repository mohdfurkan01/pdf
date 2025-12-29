import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const ConditionNode = ({ id, data }) => {
  const [condition, setCondition] = useState(data?.condition || "equals");

  return (
    <BaseNode
      id={id}
      data={data}
      title="Condition"
      handles={[
        { position: "left", id: `${id}-a`, label: "A" },
        { position: "left", id: `${id}-b`, label: "B" },
        { position: "right", id: `${id}-true`, label: "True" },
        { position: "right", id: `${id}-false`, label: "False" },
      ]}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Condition:
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
              backgroundColor: "white",
            }}
          >
            <option value="equals">Equals</option>
            <option value="greater">Greater than</option>
            <option value="less">Less than</option>
            <option value="contains">Contains</option>
          </select>
        </label>
        <div
          style={{ fontSize: "11px", color: "#9ca3af", fontStyle: "italic" }}
        >
          Outputs different flow based on condition
        </div>
      </div>
    </BaseNode>
  );
};
