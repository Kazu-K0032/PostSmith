-- Cloud SQL用のRLS設定
-- アプリケーションレベルでユーザーIDを管理する方式

-- RLSを有効化
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_pattern_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_previews ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_tabs ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_credential_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_credential_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_tab_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_context_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_pattern_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_pattern_settings ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分のデータのみアクセス可能
-- アプリケーションレベルでユーザーIDを設定するため、一時的にRLSを無効化
-- 実際のアプリケーションでは、セッション変数やアプリケーションレベルでの制御を使用

-- 注意: Cloud SQLでは、アプリケーションレベルでの認証・認可を実装することを推奨
-- このファイルは基本的なRLS有効化のみを行い、詳細なポリシーはアプリケーションで制御

COMMENT ON TABLE users IS 'RLS enabled - User access control managed at application level';
COMMENT ON TABLE posts IS 'RLS enabled - Post access control managed at application level';
COMMENT ON TABLE post_media IS 'RLS enabled - Media access control managed at application level';
COMMENT ON TABLE post_tags IS 'RLS enabled - Tag access control managed at application level';
COMMENT ON TABLE post_patterns IS 'RLS enabled - Pattern access control managed at application level';
COMMENT ON TABLE post_pattern_words IS 'RLS enabled - Pattern word access control managed at application level';
COMMENT ON TABLE post_schedules IS 'RLS enabled - Schedule access control managed at application level';
COMMENT ON TABLE post_previews IS 'RLS enabled - Preview access control managed at application level';
COMMENT ON TABLE api_sections IS 'RLS enabled - API section access control managed at application level';
COMMENT ON TABLE api_tabs IS 'RLS enabled - API tab access control managed at application level';
COMMENT ON TABLE api_credential_fields IS 'RLS enabled - Credential field access control managed at application level';
COMMENT ON TABLE api_credential_files IS 'RLS enabled - Credential file access control managed at application level';
COMMENT ON TABLE auth_tab_selections IS 'RLS enabled - Auth tab selection access control managed at application level';
COMMENT ON TABLE user_context_schedules IS 'RLS enabled - User context schedule access control managed at application level';
COMMENT ON TABLE ai_pattern_settings IS 'RLS enabled - AI pattern setting access control managed at application level';
COMMENT ON TABLE system_pattern_settings IS 'RLS enabled - System pattern setting access control managed at application level';
