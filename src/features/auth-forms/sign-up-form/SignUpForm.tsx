import React from "react";
import { Form, Input, Button } from "antd";
import { LockOutlined, MailOutlined, GoogleOutlined } from "@ant-design/icons";
import { errorMessages, buttonLabels } from "../AuthForms.constants";

type SignUpValues = { email: string; password: string };

interface SignUpFormProps {
  loading: boolean;
  onSubmit: (values: SignUpValues) => void | Promise<void>;
  onGoogleSignup: () => void | Promise<void>;
}

export default function SignUpForm({
  loading,
  onSubmit,
  onGoogleSignup,
}: SignUpFormProps) {
  return (
    <Form name="signup_form" onFinish={onSubmit} layout="vertical">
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
          loading={loading}
          style={{ width: "100%" }}
          size="large"
        >
          {buttonLabels.signup}
        </Button>
      </Form.Item>
      <Form.Item>
        <Button
          icon={<GoogleOutlined />}
          onClick={onGoogleSignup}
          loading={loading}
          style={{ width: "100%" }}
          size="large"
        >
          {buttonLabels.googleSignup}
        </Button>
      </Form.Item>
    </Form>
  );
}
