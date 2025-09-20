import { useState, useEffect } from "react";

interface UseInputSecurityTokenProps {
  onValueChange?: (value: string) => void;
  onCheckedChange?: (checked: boolean) => void;
  externalValue?: string;
  externalChecked?: boolean;
}

export default function useInputSecurityToken({
  onValueChange,
  onCheckedChange,
  externalValue,
  externalChecked,
}: UseInputSecurityTokenProps = {}) {
  // 入力値
  const [value, setValue] = useState("");
  // スイッチの状態
  const [checked, setChecked] = useState(false);

  // 外部から渡された値が変更されたときに内部状態を更新
  useEffect(() => {
    if (externalValue !== undefined) {
      setValue(externalValue);
    }
  }, [externalValue]);

  useEffect(() => {
    if (externalChecked !== undefined) {
      setChecked(externalChecked);
    }
  }, [externalChecked]);

  /**
   * 入力値変更時の処理
   * @param newValue 新しい入力値
   */
  const handleInputChange = (newValue: string) => {
    setValue(newValue);
  };

  /**
   * 入力値変更時の処理
   * @param newValue 新しい入力値
   */
  const handleInputChangeWithCallback = (newValue: string) => {
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      handleInputChange(newValue);
    }
  };

  /**
   * 有効化状態変更時の処理
   * @param newChecked 新しいスイッチの状態
   */
  const handleSwitchChangeWithCallback = (newChecked: boolean) => {
    setChecked(newChecked);
    if (onCheckedChange) {
      onCheckedChange(newChecked);
    }
  };

  return {
    value,
    checked,
    handleInputChange,
    handleInputChangeWithCallback,
    handleSwitchChangeWithCallback,
  };
}
