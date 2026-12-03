# terraform/ — GitHub Actions 시크릿 셋업

공공데이터포털([data.go.kr](https://www.data.go.kr))의 **한국천문연구원 특일정보 API**
서비스 키를 `unistbusinfo.github.io` 리포의 `HOLIDAY_API_KEY` 시크릿으로 등록한다.
등록되면 `crawl-static` 워크플로우가 매주 KASI 특일 API로 `public/data/holidays.json`을
자동 갱신한다.

## 사용법

```bash
# 1. GitHub 토큰 준비 (org admin 권한, repo admin:write 스코프)
export GITHUB_TOKEN=ghp_xxxxxxxxxxxx

# 2. Terraform 초기화
terraform init

# 3. 키를 주입 (로컬 tfvars 또는 -var 플래그)
terraform plan -var "holiday_api_key=<발급받은 서비스키>"
terraform apply -var "holiday_api_key=<발급받은 서비스키>"
```

상태 파일(`*.tfstate`)은 시크릿 평문을 포함할 수 있으므로 커밋 금지 (`.gitignore` 처리됨).

## 키 발급 절차 (data.go.kr)

1. 공공데이터포털 로그인 (회원가입 필요)
2. "한국천문연구원_특일정보" API 페이지에서 **활용신청** (자동승인)
3. 마이페이지 → 데이터 활용 → **인증키 조회** → serviceKey 복사 (Decoding 값)
