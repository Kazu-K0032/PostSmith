import { message } from "antd";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Typography } from "@/components/ui/typography";
import useInputSecurityToken from "./useInputSecurityToken";
import { generateTabColorStyles } from "../../utils/color.utils";

interface InputSecurityTokenProps {
  name: string;
  placeholder: string;
  value?: string;
  checked?: boolean;
  tabColor?: string;
  onValueChange?: (value: string) => void;
  onCheckedChange?: (checked: boolean) => void;
  enableProcessing?: boolean;
  enableProcessingField?: string | null;
  tabId?: string; // タブIDを追加
  uniqueId?: string; // ユニークIDを追加
}

export default function InputSecurityToken({
  name,
  placeholder,
  value: externalValue,
  checked: externalChecked,
  tabColor,
  onValueChange,
  onCheckedChange,
  enableProcessing = false,
  enableProcessingField = null,
  tabId,
  uniqueId,
}: InputSecurityTokenProps) {
  const {
    value,
    checked,
    handleInputChangeWithCallback,
    handleSwitchChangeWithCallback,
  } = useInputSecurityToken({
    onValueChange,
    onCheckedChange,
  });

  // 外部値が渡された場合はそれを使用、そうでなければ内部状態を使用
  const currentValue = externalValue !== undefined ? externalValue : value;
  const currentChecked =
    externalChecked !== undefined ? externalChecked : checked;

  // このフィールドが有効化処理中かどうか
  const isProcessing = enableProcessing && enableProcessingField === name;

  const { containerStyle } = generateTabColorStyles(tabColor);

  // ユニークなIDを生成（タブIDとフィールド名を組み合わせ）
  const uniqueIdentifier =
    uniqueId ||
    tabId ||
    `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const inputId = `input-${name}-${uniqueIdentifier}`;
  const switchId = `switch-${name}-${uniqueIdentifier}`;

  /**
   * スイッチの状態変更時の処理
   * @param newChecked 新しいスイッチの状態
   * @returns
   */
  const handleSwitchChangeWithMessage = (newChecked: boolean) => {
    if (isProcessing) return;
    handleSwitchChangeWithCallback(newChecked);
    if (newChecked) {
      message.success(
        `${name}を有効化しました。認証情報がSecret Managerに保存されました。`,
      );
    } else {
      message.info(`${name}を無効化しました`);
    }
  };

  return (
    <li
      className="flex flex-col gap-2 p-4 mb-4 rounded-lg border border-gray-200"
      style={containerStyle}
    >
      <Typography.h4 className="h4-style text-gray-800" id={`${inputId}-label`}>
        {name}
      </Typography.h4>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
        <Input
          id={inputId}
          aria-label={`${name}入力欄`}
          aria-labelledby={`${inputId}-label`}
          placeholder={currentChecked ? "有効化済み - 編集不可" : placeholder}
          className={`w-full sm:w-[480px] border rounded-md shadow-sm transition ${
            currentChecked
              ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
              : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
          }`}
          value={currentValue}
          onChange={(e) => handleInputChangeWithCallback(e.target.value)}
          disabled={isProcessing || currentChecked}
        />
        <div className="flex items-center gap-2">
          <Switch
            id={switchId}
            aria-label={`${name}有効化スイッチ`}
            checked={currentChecked}
            onCheckedChange={handleSwitchChangeWithMessage}
            className="hover:cursor-pointer"
            disabled={isProcessing}
          />
          <span className="text-sm text-gray-600">
            {currentChecked ? "有効" : "無効"}
          </span>
        </div>
      </div>
    </li>
  );
}
