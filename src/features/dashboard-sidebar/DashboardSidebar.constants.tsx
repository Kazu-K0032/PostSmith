import {
  SettingOutlined,
  TwitterOutlined,
  // SoundOutlined,
  // YoutubeOutlined,
  // ThunderboltOutlined,
} from "@ant-design/icons";
import { CONTENT_CONFIG } from "@/constants/global";
import type { MenuProps } from "antd";

export const menuItems: MenuProps["items"] = [
  {
    key: CONTENT_CONFIG.SETTINGS.key,
    icon: <SettingOutlined />,
    label: CONTENT_CONFIG.SETTINGS.name,
  },
  {
    key: CONTENT_CONFIG.XPOST.key,
    icon: <TwitterOutlined />,
    label: CONTENT_CONFIG.XPOST.name,
  },
  // {
  //   key: CONTENT_CONFIG.YMM.key,
  //   icon: <ThunderboltOutlined />,
  //   label: CONTENT_CONFIG.YMM.name,
  // },
  // {
  //   key: CONTENT_CONFIG.SUNO_AI.key,
  //   icon: <SoundOutlined />,
  //   label: CONTENT_CONFIG.SUNO_AI.name,
  // },
  // {
  //   key: CONTENT_CONFIG.TRENDS.key,
  //   icon: <YoutubeOutlined />,
  //   label: CONTENT_CONFIG.TRENDS.name,
  // },
];
