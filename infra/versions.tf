# Terraformの状態ファイル（tfstate）の保存場所を指定する設定
terraform {
	# Terraform CLIのバージョン制約
  required_version = ">= 1.6.0" # Terraform 1.6.0 以上でないと動かない

	# Terraformで利用する プロバイダ（クラウドのAPIとの接続モジュール）設定
  required_providers {
	  # 使うプロバイダの名前。ここでは Google Cloud Platform(GCP) 用のプロバイダ
    google = {
	    # どこからそのプロバイダを取得するか
      source  = "hashicorp/google" # Terraform公式のレジストリにある hashicorp/google を利用
      # プロバイダのバージョン制約
      version = "~> 5.40" # プロバイダのバージョン制約
    }
  }

	# Terraformがインフラの状態を記録するファイル terraform.tfstate をどこに置くか
	# local: ローカル環境に保存する方式
  backend "local" {
	  # 状態ファイルの保存パス
    path = "./terraform.tfstate"
  }
}
