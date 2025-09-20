# Cloud SQL for PostgreSQL インスタンス設定
resource "google_sql_database_instance" "pg" {
  name                = "${var.environment}-${var.project_name}-pg"
  region              = var.region
  database_version    = "POSTGRES_15"
  deletion_protection = false

  settings {
    tier              = var.db_tier
    availability_type = "ZONAL"
    disk_type         = "PD_SSD"
    disk_size         = var.db_disk_size_gb

    backup_configuration {
      enabled                        = true
      start_time                     = "03:00"
      point_in_time_recovery_enabled = true
      transaction_log_retention_days = 7
    }

    ip_configuration {
      ipv4_enabled = true
    }

    database_flags {
      name  = "max_connections"
      value = "100"
    }
  }
}

# 初期DB
resource "google_sql_database" "appdb" {
  name     = "${var.environment}_${var.project_name}"
  instance = google_sql_database_instance.pg.name
}

# 初期ユーザー
resource "google_sql_user" "appuser" {
  instance = google_sql_database_instance.pg.name
  name     = "${var.environment}_${var.project_name}_user"
  password = var.db_password
}
