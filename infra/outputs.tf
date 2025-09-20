# 作成したPostgreSQLインスタンスの接続名を公開
output "instance_connection_name" {
  value       = google_sql_database_instance.pg.connection_name
  description = "Cloud Runアプリケーションがデータベースに接続する際に使用"
}
# データベースのパブリックIPアドレスを公開
output "public_ip_address" {
  value       = google_sql_database_instance.pg.public_ip_address
  description = "開発者が手動で接続をテストする際に使用"
}
# 作成したデータベースの名前を公開
output "db_name" { value = google_sql_database.appdb.name }
# 作成したデータベースユーザー名を公開
output "db_user" { value = google_sql_user.appuser.name }
