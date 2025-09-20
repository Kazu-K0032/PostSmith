import { SecretManagerServiceClient } from "@google-cloud/secret-manager";
import { readFileSync } from "fs";
import { join } from "path";
import { SECRET_MANAGER_PROJECT_ID } from "@/constants/secretManager.constants";

export const getCredentials = () => {
  const serviceAccountPath = process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_PATH;

  if (serviceAccountPath) {
    try {
      const fullPath = serviceAccountPath.startsWith("./")
        ? join(process.cwd(), serviceAccountPath.slice(2))
        : serviceAccountPath;

      const serviceAccountJson = readFileSync(fullPath, "utf8");
      const serviceAccount = JSON.parse(serviceAccountJson);

      return {
        type: "service_account",
        project_id: serviceAccount.project_id,
        private_key_id: serviceAccount.private_key_id,
        private_key: serviceAccount.private_key,
        client_email: serviceAccount.client_email,
        client_id: serviceAccount.client_id,
        auth_uri: serviceAccount.auth_uri,
        token_uri: serviceAccount.token_uri,
        auth_provider_x509_cert_url: serviceAccount.auth_provider_x509_cert_url,
        client_x509_cert_url: serviceAccount.client_x509_cert_url,
      };
    } catch (error) {
      console.error("サービスアカウントJSONファイルの読み込みに失敗:", error);
    }
  }

  return undefined;
};

export const projectId =
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCP_PROJECT_ID ||
  SECRET_MANAGER_PROJECT_ID;

export const secretManagerClient = new SecretManagerServiceClient({
  credentials: getCredentials(),
});
