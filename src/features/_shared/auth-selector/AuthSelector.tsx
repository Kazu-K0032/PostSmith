"use client";
import { useState, useEffect } from "react";
import { Card, Select, Typography, message, Button } from "antd";
import { SettingOutlined } from "@ant-design/icons";
import type {
  SelectedAuthTab,
  SystemAuthTabs,
  AvailableMode,
  SettingsNavigation,
} from "./AuthSelector.type";
import { useTabsContext } from "@/contexts/tabs-provider";
import { CONTENT_CONFIG } from "@/constants/global";

const { Title } = Typography;

interface AuthSelectorProps {
  systemTabs?: SystemAuthTabs; // システムで定義された認証タブ（フォールバック用）
  availableModes?: AvailableMode[]; // 利用可能な認証タイプの配列（固定）
  selectedTabs?: SelectedAuthTab[]; // 現在選択されている認証タブの配列
  onTabsChange?: (selectedTabs: SelectedAuthTab[]) => void; // 選択変更時のコールバック
  useDynamicTabs?: boolean; // 動的タブを使用するかどうか
  settingsNavigation?: SettingsNavigation; // 設定誘導の設定
}

export default function AuthSelector({
  systemTabs,
  availableModes = [],
  selectedTabs = [],
  onTabsChange,
  useDynamicTabs = true,
  settingsNavigation = {
    enabled: true,
    settingsPath: CONTENT_CONFIG.SETTINGS.path,
  },
}: AuthSelectorProps) {
  // 選択された値を管理
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(
    {},
  );
  // クライアントサイドでのみレンダリングするためのフラグ
  const [isClient, setIsClient] = useState(false);

  // 動的タブ情報を取得
  const { availableTabs, loading, tabsFetched } = useTabsContext();

  // クライアントサイドでのみレンダリングするためのフラグ
  useEffect(() => {
    setIsClient(true);
  }, []);

  // selectedTabsが変更された時に内部状態を更新
  useEffect(() => {
    if (selectedTabs && selectedTabs.length > 0) {
      const values: Record<string, string> = {};
      selectedTabs.forEach((tab) => {
        values[tab.mode] = tab.value;
      });
      setSelectedValues(values);
    } else {
      setSelectedValues({});
    }
  }, [selectedTabs]);

  // availableModesが変更された時に初期化
  useEffect(() => {
    if (availableModes && availableModes.length > 0) {
      setSelectedValues((prevValues) => {
        const newValues = { ...prevValues };
        availableModes.forEach((mode) => {
          if (!(mode in newValues)) {
            newValues[mode] = "";
          }
        });
        return newValues;
      });
    }
  }, [availableModes]);

  /**
   * タブの値を変更
   * @param mode モード
   * @param newValue 新しい値
   */
  const handleValueChange = (mode: AvailableMode, newValue: string) => {
    const newValues = { ...selectedValues, [mode]: newValue };
    setSelectedValues(newValues);

    // 使用するタブ情報を決定
    const tabsToUse = useDynamicTabs ? availableTabs : systemTabs;
    const selectedTab = tabsToUse?.[mode]?.find(
      (tab) => tab.value === newValue,
    );

    if (selectedTab) {
      message.success(`${selectedTab.label}を選択しました`);
    }

    const currentSelectedTabs = (selectedTabs || []).filter(
      (tab) => tab.mode !== mode,
    );
    const newSelectedTabs = [...currentSelectedTabs, { mode, value: newValue }];

    // 無限ループを防ぐため、実際に変更があった場合のみコールバックを呼び出す
    const currentValue = selectedValues[mode] || "";
    if (currentValue !== newValue) {
      onTabsChange?.(newSelectedTabs);
    }
  };

  /**
   * 設定ページに遷移
   */
  const handleGoToSettings = () => {
    const settingsPath =
      settingsNavigation.settingsPath || CONTENT_CONFIG.SETTINGS.path;
    window.location.href = settingsPath;
  };

  // プロバイダー名の正規化マッピング
  const providerMapping: Record<string, string> = {
    X: "X",
    AKUMA_AI: "AkumaAi",
    OPENAI: "OpenAi",
    AkumaAI: "AkumaAi",
    OpenAI: "OpenAi",
  };

  // 使用するタブ情報を決定（プロバイダー名を正規化）
  const normalizedTabs: SystemAuthTabs = useDynamicTabs
    ? {
        X: [],
        AkumaAi: [],
        OpenAi: [],
      }
    : systemTabs || {
        X: [],
        AkumaAi: [],
        OpenAi: [],
      };

  if (useDynamicTabs && availableTabs) {
    Object.entries(availableTabs).forEach(([provider, tabs]) => {
      const normalizedProvider = providerMapping[provider] || provider;
      if (normalizedProvider in normalizedTabs) {
        (normalizedTabs as unknown as Record<string, unknown>)[
          normalizedProvider
        ] = tabs;
      }
    });
  }

  const tabsToUse = normalizedTabs;

  // 動的タブのロード完了判定
  const isLoaded =
    !useDynamicTabs ||
    (tabsFetched && Object.values(availableTabs).some((t) => t.length > 0));

  // 設定誘導メッセージ
  const getSettingsMessage = (mode: AvailableMode) => {
    if (settingsNavigation.message) {
      return settingsNavigation.message;
    }

    const modeName =
      mode === "X" ? "X" : mode === "AkumaAi" ? "AkumaAI" : "OpenAI";
    return `→「${CONTENT_CONFIG.SETTINGS.name}」で${modeName}の認証タブを作成してください`;
  };

  return (
    <Card className="mb-6 max-w-[600px] mw-auto w-full">
      <Title level={4} className="mb-4">
        認証タブ選択
      </Title>

      <div className="space-y-4">
        {(availableModes || []).map((mode, index) => {
          const currentTabOptions = tabsToUse?.[mode] || [];

          // 現在の選択値を取得
          const propValue =
            (selectedTabs || []).find((t) => t.mode === mode)?.value || "";
          const internalValue = selectedValues[mode] || "";
          const selectedValue = propValue || internalValue;

          // 選択された値が現在のオプションに含まれていない場合は「選択済み」として表示
          const mergedOptions =
            selectedValue &&
            !currentTabOptions.some((o) => o.value === selectedValue)
              ? [
                  { label: "選択済み", value: selectedValue },
                  ...currentTabOptions,
                ]
              : currentTabOptions;

          // 選択できる項目がないかどうかを判定
          const hasNoOptions =
            currentTabOptions.length === 0 && !loading && tabsFetched;

          return (
            <div key={mode} className="flex gap-4 items-start">
              {/* 認証タイプ表示（固定） */}
              <div className="flex flex-col gap-2">
                {index === 0 && (
                  <label className="text-sm font-medium text-gray-700">
                    認証タイプ
                  </label>
                )}
                <div className="w-32 p-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700 flex items-center justify-center min-h-[32px]">
                  {mode === "X"
                    ? "X"
                    : mode === "AkumaAi"
                      ? "AkumaAI"
                      : "OpenAI"}
                </div>
              </div>

              {/* タブ選択 */}
              <div className="flex flex-col gap-2 flex-1">
                {index === 0 && (
                  <label className="text-sm font-medium text-gray-700">
                    認証タブ
                  </label>
                )}

                {isClient ? (
                  <Select
                    placeholder={
                      loading
                        ? "読み込み中..."
                        : hasNoOptions
                          ? `${CONTENT_CONFIG.SETTINGS.name}でタブを作成してください`
                          : "認証タブを選択"
                    }
                    value={selectedValue}
                    onChange={(newValue) =>
                      handleValueChange(mode, newValue as string)
                    }
                    style={{ width: "100%", maxWidth: "400px" }}
                    options={mergedOptions}
                    optionLabelProp="label"
                    showSearch={false}
                    loading={loading || !isLoaded}
                    disabled={
                      loading || !isLoaded || mergedOptions.length === 0
                    }
                    notFoundContent={
                      loading || !isLoaded
                        ? "読み込み中..."
                        : hasNoOptions
                          ? `${CONTENT_CONFIG.SETTINGS.name}でタブを作成してください`
                          : "該当するタブが見つかりません"
                    }
                  />
                ) : (
                  <div className="w-full max-w-[400px] h-8 bg-gray-100 rounded animate-pulse" />
                )}

                {/* 設定誘導メッセージ */}
                {hasNoOptions && settingsNavigation.enabled && (
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-xs text-orange-600 font-medium">
                      {getSettingsMessage(mode)}
                    </div>
                    <Button
                      type="link"
                      size="small"
                      icon={<SettingOutlined />}
                      onClick={handleGoToSettings}
                      className="p-0 h-auto text-xs text-blue-600 hover:text-blue-800"
                    >
                      設定へ
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
