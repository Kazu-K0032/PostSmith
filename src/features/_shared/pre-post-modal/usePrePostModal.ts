import { useState } from "react";

export const usePrePostModal = () => {
  // 内部状態管理
  const [open, setOpen] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [loading, setLoading] = useState(false);

  const handleScheduledAtChange = (newScheduledAt: string) => {
    setScheduledAt(newScheduledAt);
  };

  return {
    open,
    setOpen,
    scheduledAt,
    setScheduledAt,
    loading,
    setLoading,
    handleScheduledAtChange,
  };
};
