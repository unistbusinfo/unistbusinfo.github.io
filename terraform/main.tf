# GitHub Actions 시크릿 관리 — Terraform
#
# 공공데이터포털 한국천문연구원 특일정보 API 키를 main 리포의
# HOLIDAY_API_KEY 시크릿으로 등록한다 (crawl-static 워크플로우가 연간 공휴일 자동 갱신에 사용).
#
# 사용법 (terraform/README.md 참조):
#   export GITHUB_TOKEN=ghp_xxx   # org admin 권한의 클래식/파인그레인 토큰
#   terraform init
#   terraform plan -var "holiday_api_key=발급받은키"
#   terraform apply -var "holiday_api_key=발급받은키"

terraform {
  required_version = ">= 1.6"

  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

provider "github" {
  owner = "unistbusinfo"
  token = var.github_token
}

variable "holiday_api_key" {
  description = "공공데이터포털 한국천문연구원 특일정보 API 서비스 키 (data.go.kr)"
  type        = string
  sensitive   = true
}

variable "tago_api_key" {
  description = "공공데이터포털(TAGO) 버스도착정보 API 서비스 키 — crawler 리포 폴백용 (같은 계정 키)"
  type        = string
  sensitive   = true
}

variable "github_token" {
  description = "GitHub 토큰 — org admin + repo admin:write 스코프 (시크릿 쓰기용)"
  type        = string
  sensitive   = true
}

resource "github_actions_secret" "holiday_api_key" {
  repository      = "unistbusinfo.github.io"
  secret_name     = "HOLIDAY_API_KEY"
  plaintext_value = var.holiday_api_key
}

# TAGO 버스도착정보 API (crawler 리포 폴백용) — 같은 계정 서비스키를 쓴다
resource "github_actions_secret" "tago_api_key" {
  repository      = "unist-bus-513-crawler"
  secret_name     = "TAGO_API_KEY"
  plaintext_value = var.tago_api_key
}
