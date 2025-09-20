/**
 * 空のテキストファイルを作成する
 * @param fileName ダウンロードするファイル名
 */
const createEmptyTxtFile = (fileName: string = "empty.txt") => {
  const blob = new Blob([""], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export default createEmptyTxtFile;
