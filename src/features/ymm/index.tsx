"use client";

import Tab from "@/features/_shared/tab";
import { FileOutlined } from "@ant-design/icons";
import Edit from "./edit";
import Post from "./post";

const YMM = () => {
  const tabs = [
    {
      title: "編集",
      icon: <FileOutlined />,
      content: <Edit />,
    },
    {
      title: "投稿",
      icon: <FileOutlined />,
      content: <Post />,
    },
  ];
  return (
    <div className="size-full flex flex-col">
      <Tab tabs={tabs} />
    </div>
  );
};

export default YMM;
