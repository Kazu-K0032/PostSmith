"use client";

import { Modal } from "antd";
import { TAB_COLOR_OPTIONS } from "../../../constants/colors.constants";
import type { ColorOption } from "../../../types/common.types";

interface ChangeColorModalProps {
  visible: boolean;
  onCancel: () => void;
  onColorSelect: (color: string) => void;
}

export default function ChangeColorModal({
  visible,
  onCancel,
  onColorSelect,
}: ChangeColorModalProps) {
  return (
    <Modal
      title="タブの色を選択"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={400}
    >
      <div className="p-4">
        <h3 className="text-lg font-medium mb-4">タブの色を選択</h3>
        <div className="grid grid-cols-4 gap-3">
          {TAB_COLOR_OPTIONS.map((option: ColorOption) => (
            <button
              key={option.value}
              onClick={() => onColorSelect(option.value)}
              className={`w-12 h-12 rounded-lg border-2 border-gray-200 hover:border-gray-400 transition-colors ${option.className}`}
              title={option.label}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
