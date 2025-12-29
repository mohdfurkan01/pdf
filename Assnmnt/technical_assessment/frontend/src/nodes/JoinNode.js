import { useState } from "react";
import { BaseNode } from "./BaseNode";

export const JoinNode = ({ id, data }) => {
  const [separator, setSeparator] = useState(data?.separator || ", ");

  return (
    <BaseNode
      id={id}
      data={data}
      title="Join Text"
      handles={[
        { position: "left", id: `${id}-input-1`, label: "text 1" },
        { position: "left", id: `${id}-input-2`, label: "text 2" },
        { position: "left", id: `${id}-input-3`, label: "text 3" },
        { position: "right", id: `${id}-output`, label: "joined" },
      ]}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#6b7280" }}>
          Separator:
          <input
            type="text"
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            placeholder=", "
            style={{
              width: "100%",
              padding: "4px 8px",
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              marginTop: "4px",
            }}
          />
        </label>
        <div style={{ fontSize: "11px", color: "#9ca3af" }}>
          Joins multiple text inputs with separator
        </div>
      </div>
    </BaseNode>
  );
};
