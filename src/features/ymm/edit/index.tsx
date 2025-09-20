import React from "react";
import { Input, Button, Table, Typography, Space, App } from "antd";
import { useMangaSearch } from "./hook";

const { Text, Link } = Typography;

const YmmEditSection = () => {
  const {
    input,
    setInput,
    result,
    history,
    loading,
    handleSearch,
    handleCopy,
    handleRowClick,
  } = useMangaSearch();
  const columns = [
    { title: "作品名", dataIndex: "title", key: "title" },
    { title: "著作権表記", dataIndex: "display", key: "display" },
  ];

  // 行ホバー用クラス
  const rowClassName = () => "ymm-table-row";

  return (
    <>
      <App>
        <div className="bg-[#f6fbff] p-4 border border-[#bfc9ce] rounded size-full">
          <Space direction="vertical" size="middle" className="w-full">
            <Space.Compact className="w-full flex justify-center gap-4">
              <Input
                placeholder="Wikipediaの作品名"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPressEnter={() => handleSearch()}
                className="rounded-full"
              />
              <Button
                type="primary"
                onClick={() => handleSearch()}
                loading={loading}
                disabled={!input.trim()}
                className="rounded-full"
              >
                入力
              </Button>
            </Space.Compact>
            <div className="text-center m-4">
              <div className="text-2xl text-[#555]">↓</div>
              <div className="m-4">
                <Text>{result.display}</Text>
                {result.url && (
                  <Button
                    size="small"
                    className="ml-3 rounded-full"
                    onClick={handleCopy}
                  >
                    コピー
                  </Button>
                )}
              </div>
              {result.url && result.url !== "" ? (
                <div className="mb-2">
                  <Link
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {result.title}
                  </Link>
                </div>
              ) : (
                <div className="mb-2">
                  <Text className="text-gray-300">
                    Wikipediaの作品名を入力してください
                  </Text>
                </div>
              )}
            </div>
            <Table
              columns={columns}
              dataSource={history}
              rowKey="id"
              pagination={false}
              bordered
              size="small"
              className="bg-[#98f3ad]"
              onRow={(record) => ({
                onClick: () => handleRowClick(record),
                style: { cursor: "pointer" },
              })}
              rowClassName={rowClassName}
            />
          </Space>
        </div>
      </App>
    </>
  );
};

export default YmmEditSection;
