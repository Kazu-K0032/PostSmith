import React from "react";
import { Form, Input, Button } from "antd";
import { LockOutlined, MailOutlined, GoogleOutlined } from "@ant-design/icons";
import { errorMessages, buttonLabels } from "../AuthForms.constants";

type LoginValues = { email: string; password: string };

interface LoginFormProps {
  loginLoading: boolean;
  googleLoginLoading: boolean;
  onSubmit: (values: LoginValues) => void | Promise<void>;
  onGoogleLogin: () => void | Promise<void>;
}

export default function LoginForm({
  loginLoading,
  googleLoginLoading,
  onSubmit,
  onGoogleLogin,
}: LoginFormProps) {
  return (
    <Form name="login_form" onFinish={onSubmit} layout="vertical">
      <Form.Item
        name="email"
        rules={[
          { required: true, message: errorMessages.emailRequired },
          { type: "email", message: errorMessages.emailInvalid },
        ]}
      >
        <Input
          prefix={<MailOutlined />}
          placeholder="メールアドレス"
          size="large"
        />
      </Form.Item>
      <Form.Item
        name="password"
        rules={[
          { required: true, message: errorMessages.passwordRequired },
          { min: 6, message: errorMessages.passwordMin },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="パスワード"
          size="large"
        />
      </Form.Item>
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loginLoading}
          style={{ width: "100%" }}
          size="large"
        >
          {buttonLabels.login}
        </Button>
      </Form.Item>
      <Form.Item>
        <Button
          icon={<GoogleOutlined />}
          onClick={onGoogleLogin}
          loading={googleLoginLoading}
          style={{ width: "100%" }}
          size="large"
        >
          {buttonLabels.googleLogin}
        </Button>
      </Form.Item>
    </Form>
  );
}
