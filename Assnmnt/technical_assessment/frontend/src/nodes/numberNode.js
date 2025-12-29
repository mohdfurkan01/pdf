import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const NumberNode = ({ id, data }) => {
  const [value, setValue] = useState(data?.value || 0);
  const [step, setStep] = useState(data?.step || 1);

  return (
    <BaseNode
      id={id}
      data={data}
      title="Number"
      handles={[{ position: "right", id: `${id}-output`, label: "number" }]}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Value:
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            step={step}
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
          Step:
          <input
            type="number"
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            min="0.1"
            step="0.1"
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
            }}
          />
        </label>
      </div>
    </BaseNode>
  );
};
