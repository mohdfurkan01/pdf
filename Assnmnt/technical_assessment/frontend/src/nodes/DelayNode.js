import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const DelayNode = ({ id, data }) => {
  const [delayMs, setDelayMs] = useState(data?.delayMs || 1000);

  return (
    <BaseNode
      id={id}
      data={data}
      title="Delay"
      handles={[
        { position: "left", id: `${id}-input`, label: "input" },
        { position: "right", id: `${id}-output`, label: "delayed" },
      ]}
      style={{ backgroundColor: "#fef3c7" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Delay (ms):
          <input
            type="range"
            min="0"
            max="5000"
            step="100"
            value={delayMs}
            onChange={(e) => setDelayMs(Number(e.target.value))}
            style={{
              width: "100%",
              marginTop: "4px",
            }}
          />
          <div
            style={{ textAlign: "center", fontSize: "11px", color: "#374151" }}
          >
            {delayMs} ms ({(delayMs / 1000).toFixed(1)}s)
          </div>
        </label>
      </div>
    </BaseNode>
  );
};
