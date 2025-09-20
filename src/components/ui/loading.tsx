import { Spin } from "antd";

export default function Loading() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        width: "100vw",
        background: "#fff",
      }}
    >
      <Spin size="large" />
    </div>
  );
}
