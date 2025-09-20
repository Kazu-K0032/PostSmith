import OAuth from "oauth-1.0a";
import crypto from "crypto";
import { getTwitterXConfig } from "@/lib/twitterX";

// --- OAuth インスタンスを動的に生成 ---
export const createOAuth = async (firebaseUid: string) => {
  const config = await getTwitterXConfig(firebaseUid);

  return new OAuth({
    consumer: { key: config.apiKey, secret: config.apiSecret },
    signature_method: "HMAC-SHA1",
    hash_function(base, key) {
      return crypto.createHmac("sha1", key).update(base).digest("base64");
    },
  });
};
