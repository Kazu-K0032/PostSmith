variable "project_id" {
  type = string
}

variable "region" {
  type    = string
  default = "asia-northeast1" # 東京
}

variable "environment" {
  type    = string
  default = "dev"
}

variable "project_name" {
  type    = string
  default = "postsmith"
}

variable "db_password" {
  type      = string
  sensitive = true
}


# 検証向けの軽いプラン
variable "db_tier" {
  type    = string
  default = "db-f1-micro"
}

variable "db_disk_size_gb" {
  type    = number
  default = 20
}
