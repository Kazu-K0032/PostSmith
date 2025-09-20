/**
 * 16進数のカラーコードをRGBに変換
 * @param hex 16進数のカラーコード
 * @returns RGBのオブジェクト
 */
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * タブの色に応じた背景色を生成
 * @param tabColor タブの色（HEX形式）
 * @returns 背景色のスタイル
 */
export function generateTabColorStyles(tabColor?: string) {
  if (!tabColor) {
    return {
      containerStyle: { backgroundColor: "#F9FAFB" },
    } as const;
  }

  const rgb = hexToRgb(tabColor);
  if (!rgb) {
    return {
      containerStyle: { backgroundColor: "#F9FAFB" },
    } as const;
  }

  return {
    containerStyle: {
      backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
    },
  } as const;
}

/**
 * アクティブタブ用の濃い背景
 * @param tabColor タブの色（HEX形式）
 * @returns アクティブ時の背景色スタイル
 */
export function generateActiveTabColorStyles(tabColor?: string) {
  if (!tabColor) {
    return {
      containerStyle: { backgroundColor: "#DBEAFE" },
    } as const;
  }

  const rgb = hexToRgb(tabColor);
  if (!rgb) {
    return {
      containerStyle: { backgroundColor: "#DBEAFE" },
    } as const;
  }

  return {
    containerStyle: {
      backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`,
    },
  } as const;
}
