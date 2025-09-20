"use client";

import { useState, useRef, useEffect } from "react";
import { Button, Modal, Spin } from "antd";
import { Plus, Trash2, Palette } from "lucide-react";
import { useAuthTabs } from "./useAuthTabs";
import InputSecurityToken from "../input-security-token/InputSecurityToken";
import AkumaAiSettings from "../../../akuma-ai-settings/AkumaAiSettings";
import type { ApiKeyItem } from "../../types/common.types";
import {
  deriveProviderFromSettingTitle,
  resolveLocalTabColorId,
} from "../../utils/provider.utils";
import { generateActiveTabColorStyles } from "../../utils/color.utils";
import { MAX_TAB_COUNT } from "../../constants/providers.constants";
import { DEFAULT_TAB_COLOR } from "../../constants/colors.constants";
import { TAB_COLORS } from "../../constants/colors.constants";
import ChangeColorModal from "./change-color-modal/ChangeColorModal";
import { useChangeColorModal } from "./change-color-modal/useChangeColorModal";
import { useSettings } from "../../../useSettings";

interface AuthTabsProps {
  apiKeyData: readonly ApiKeyItem[];
  settingType: string;
}

export default function AuthTabs({ apiKeyData, settingType }: AuthTabsProps) {
  const provider = deriveProviderFromSettingTitle(settingType);
  const { isAuthReady } = useSettings();

  const {
    authTabs,
    activeAuthTabId,
    addAuthTab,
    removeAuthTab,
    updateTabColor,
    updateSetting,
    updateEnabled,
    getActiveTabSettings,
    getActiveTabEnabled,
    startEditingTab,
    finishEditingTab,
    hasTabValues,
    setActiveAuthTabId,
    secretManagerLoading,
    enableProcessing,
    enableProcessingField,
    isDataReady,
    tabsLoading,
  } = useAuthTabs(provider);

  const [editingValue, setEditingValue] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tabToDelete, setTabToDelete] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 色変更モーダルのフック
  const {
    colorModalVisible,
    handleColorClick,
    handleColorSelect,
    handleCancel,
  } = useChangeColorModal(updateTabColor);

  // 編集中のタブを取得
  const editingTab = authTabs.find((tab) => tab.isEditing);

  // アクティブタブの色を取得
  const activeTab = authTabs.find((tab) => tab.id === activeAuthTabId);
  const activeTabColor = activeTab?.color;

  // 編集開始時の処理
  const handleDoubleClick = (tab: { id: string; name: string }) => {
    setEditingValue(tab.name);
    startEditingTab(tab.id);
  };

  // 編集完了時の処理
  const handleEditFinish = () => {
    if (editingTab) {
      finishEditingTab(editingTab.id, editingValue);
      setEditingValue("");
    }
  };

  // Enterキーで編集完了
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleEditFinish();
    } else if (e.key === "Escape") {
      if (editingTab) {
        finishEditingTab(editingTab.id, editingTab.name);
        setEditingValue("");
      }
    }
  };

  // 編集モード時にinputにフォーカス
  useEffect(() => {
    if (editingTab && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTab]);

  // データが完全に取得されるまでローディング表示
  if (!isAuthReady || !isDataReady || tabsLoading || secretManagerLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Spin size="large" />
          <p className="mt-2 text-gray-600">設定を読み込み中...</p>
        </div>
      </div>
    );
  }

  // 設定タイプから色を取得（型安全）
  const settingId = resolveLocalTabColorId(settingType);
  const tabColors = TAB_COLORS[settingId];

  return (
    <>
      {/* 認証設定内のタブ */}
      <div className="mb-6">
        <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
          <div className="flex items-center gap-1 flex-1 overflow-x-auto">
            {authTabs.map((authTab) => {
              const isActive = activeAuthTabId === authTab.id;
              const effectiveColor = authTab.color || DEFAULT_TAB_COLOR;
              const activeStyles = generateActiveTabColorStyles(effectiveColor);
              const containerInlineStyle: React.CSSProperties = {
                ...(isActive ? activeStyles.containerStyle : {}),
                borderBottomColor: isActive ? effectiveColor : undefined,
              };

              return (
                <div
                  key={authTab.id}
                  className={`flex items-center gap-1 px-3 py-2 rounded-t-lg cursor-pointer transition-colors border-b-2 ${
                    isActive ? "" : tabColors.inactive
                  }`}
                  onClick={() => setActiveAuthTabId(authTab.id)}
                  onDoubleClick={() => handleDoubleClick(authTab)}
                  style={containerInlineStyle}
                >
                  {!isActive && authTab.color ? (
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-1"
                      style={{ backgroundColor: effectiveColor }}
                    />
                  ) : null}
                  {authTab.isEditing ? (
                    <input
                      ref={inputRef}
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={handleEditFinish}
                      onKeyDown={handleKeyPress}
                      className="bg-transparent border-none outline-none text-sm min-w-0"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="text-sm font-medium truncate max-w-32">
                      {authTab.name}
                    </span>
                  )}

                  {/* 色選択ボタン */}
                  <button
                    onClick={(e) => handleColorClick(authTab.id, e)}
                    className="ml-1 p-0.5 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-700 transition-colors"
                    title="色を変更"
                  >
                    <Palette className="w-3 h-3" />
                  </button>

                  {/* 削除ボタン */}
                  {authTabs.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTabToDelete(authTab.id);
                        setShowDeleteModal(true);
                      }}
                      className="ml-1 p-0.5 hover:bg-red-100 rounded text-gray-500 hover:text-red-600 transition-colors"
                      title="タブを削除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <Button
            type="text"
            size="small"
            icon={<Plus className="w-4 h-4" />}
            onClick={addAuthTab}
            className="flex-shrink-0"
            disabled={authTabs.length >= MAX_TAB_COUNT}
            title={
              authTabs.length >= MAX_TAB_COUNT
                ? `タブは最大${MAX_TAB_COUNT}つまで作成できます`
                : "タブを追加"
            }
          />
        </div>
      </div>

      {/* 認証設定の入力フィールド */}
      {authTabs.length > 0 && activeAuthTabId ? (
        settingType.includes("AkumaAI") ? (
          <AkumaAiSettings
            provider={provider}
            tabId={activeAuthTabId}
            tabColor={activeTabColor}
          />
        ) : (
          <ul>
            {apiKeyData.map((item) => {
              const currentSettings = getActiveTabSettings();
              const currentEnabled = getActiveTabEnabled();
              const itemValue = currentSettings[item.name] || "";
              const itemChecked = currentEnabled[item.name] || false;

              return (
                <InputSecurityToken
                  key={`${activeAuthTabId}-${item.name}`}
                  name={item.name}
                  placeholder={item.placeholder}
                  value={itemValue}
                  checked={itemChecked}
                  tabColor={activeTabColor}
                  tabId={activeAuthTabId}
                  onValueChange={(value) =>
                    updateSetting(activeAuthTabId, item.name, value)
                  }
                  onCheckedChange={(checked) =>
                    updateEnabled(activeAuthTabId, item.name, checked)
                  }
                  enableProcessing={enableProcessing}
                  enableProcessingField={enableProcessingField}
                />
              );
            })}
          </ul>
        )
      ) : (
        <div className="text-center py-8 text-gray-500">
          タブを読み込み中...
        </div>
      )}

      {/* 色選択モーダル */}
      <ChangeColorModal
        visible={colorModalVisible}
        onCancel={handleCancel}
        onColorSelect={handleColorSelect}
      />

      {/* 削除確認モーダル */}
      <Modal
        title="タブの削除確認"
        open={showDeleteModal}
        onOk={() => {
          if (tabToDelete) removeAuthTab(tabToDelete);
          setShowDeleteModal(false);
          setTabToDelete(null);
        }}
        onCancel={() => {
          setShowDeleteModal(false);
          setTabToDelete(null);
        }}
        okText="削除"
        cancelText="キャンセル"
        okButtonProps={{ danger: true }}
      >
        {tabToDelete && hasTabValues(tabToDelete) ? (
          <div>
            <p>このタブには設定値が含まれています。</p>
            <p className="text-red-600 font-medium">本当に削除しますか？</p>
            <p className="text-sm text-gray-600 mt-2">
              削除すると、このタブのすべての設定が失われます。
            </p>
          </div>
        ) : (
          <p>このタブを削除しますか？</p>
        )}
      </Modal>

      {/* 有効化処理中のオーバーレイ */}
      {enableProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center shadow-lg pointer-events-auto">
            <Spin size="large" />
            <div className="mt-3 text-center">
              <div className="text-sm font-medium text-gray-900">
                {enableProcessingField}を処理中...
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
