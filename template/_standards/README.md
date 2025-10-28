# 표준 템플릿 디렉토리

이 디렉토리는 애플리케이션의 모든 페이지에 대한 기초가 되는 9개의 HTML 템플릿을 포함하고 있습니다.

## 빠른 참조

### 기본 템플릿 (범용)

| 템플릿 | 용도 | 사용 시기 |
|----------|---------|----------|
| **standard-list.html** | 검색/페이징이 포함된 테이블 목록 | 게시판, 자료실 등 모든 목록 화면 생성 시 |
| **standard-edit.html** | 생성/수정 폼 레이아웃 | 간단한 입력 폼 구성 시 |
| **standard-view.html** | 상세/읽기전용 화면 | 항목 상세정보를 메타데이터와 함께 표시할 때 |

### 사업신청 템플릿 (업무 워크플로우)

| 템플릿 | 용도 | 사용 시기 |
|----------|---------|----------|
| **standard-proposal-list.html** | 사업신청 목록 | 프로젝트/사업신청을 상태와 함께 표시할 때 |
| **standard-proposal-edit.html** | 복잡한 필드를 포함한 신청서 폼 | 사업신청서 작성/편집 시 |
| **standard-proposal-view.html** | 메타데이터를 포함한 신청서 상세 | 사업신청 정보 표시 시 |

### 결과보고 템플릿 (보고서 제출 프로세스)

| 템플릿 | 용도 | 사용 시기 |
|----------|---------|----------|
| **standard-report-list.html** | 결과보고 목록 | 제출된 보고서 추적 시 |
| **standard-report-edit.html** | 예산집행 추적을 포함한 보고서 폼 | 운영/정산 보고서 제출 시 |
| **standard-report-view.html** | 결재정보를 포함한 보고서 상세 | 제출된 보고서 검토 시 |

## 파일 구조

```
_standards/
├── README.md                           # 이 파일
├── STANDARD_TEMPLATES_CHANGELOG.md     # 상세 문서
│
├── standard-list.html                  # 기본 목록 템플릿
├── standard-edit.html                  # 기본 폼 템플릿
├── standard-view.html                  # 기본 상세보기 템플릿
│
├── standard-proposal-list.html         # 사업신청 목록 템플릿
├── standard-proposal-edit.html         # 사업신청 폼 템플릿
├── standard-proposal-view.html         # 사업신청 상세보기 템플릿
│
├── standard-report-list.html           # 결과보고 목록 템플릿
├── standard-report-edit.html           # 결과보고 폼 템플릿
└── standard-report-view.html           # 결과보고 상세보기 템플릿
```

## 목업 데이터 파일

각 템플릿은 `/mock-data/_templates/`에 대응하는 JSON 파일을 갖습니다:

- `edit.json` → standard-edit.html
- `list.json` → standard-list.html
- `view.json` → standard-view.html
- `proposal-edit.json` → standard-proposal-edit.html
- `proposal-list.json` → standard-proposal-list.html
- `proposal-view.json` → standard-proposal-view.html
- `report-edit.json` → standard-report-edit.html
- `report-list.json` → standard-report-list.html
- `report-view.json` → standard-report-view.html

## 빠른 시작

### 1. 기본 템플릿 선택하기

```bash
# 간단한 목록 페이지의 경우
cp _standards/standard-list.html ../admin/my-new-list.html

# 폼 페이지의 경우
cp _standards/standard-edit.html ../admin/my-new-form.html

# 상세보기 페이지의 경우
cp _standards/standard-view.html ../admin/my-new-detail.html
```

### 2. 목업 데이터 생성하기

```bash
# 대응하는 JSON 복사
cp ../mock-data/_templates/list.json ../mock-data/admin/my-new-list.json
```

### 3. 커스터마이징

- 페이지 제목과 아이콘 업데이트
- 테이블 컬럼 또는 폼 필드 수정
- 버튼 액션 조정
- Thymeleaf 변수 업데이트

### 4. 테스트

```bash
# Live Server로 테스트 (목업 모드)
# 브라우저에서 열기: http://localhost:8080/template/admin/my-new-list.html

# Spring Boot로 테스트 (운영 모드)
# 접속 경로: http://localhost:8080/admin/my-new-list
```

## 주요 기능

### 모든 템플릿에 포함된 것:

✅ Thymeleaf 네임스페이스 (`xmlns:th`)
✅ Bootstrap 5.3.0 반응형 레이아웃
✅ Bootstrap Icons 통합
✅ Live Server 호환성을 위한 `th:remove="all"`
✅ 접근 가능한 HTML5 시맨틱 구조
✅ 모바일 우선 반응형 디자인
✅ 일관된 아이콘 사용
✅ `th:text` 속성을 통한 i18n 준비

### 목록 템플릿이 제공하는 것:

- 검색 기능
- 페이지 네비게이션 컨트롤
- 페이지 크기 선택 (10, 15, 30, 100)
- 전체 건수 표시
- 엑셀 다운로드 버튼
- 신규 항목 생성 버튼
- 순번(No.) 컬럼 미표시 (설계 명세에 따름)

### 편집 템플릿이 제공하는 것:

- 폼 유효성 검사
- 파일 업로드 컴포넌트
- 취소/저장 버튼
- 기존 파일 관리
- 필수 필드 표시

### 상세보기 템플릿이 제공하는 것:

- 메타데이터 표시 (작성자, 날짜, 조회수)
- HTML 지원 컨텐츠 영역
- 첨부파일 다운로드 섹션
- 이전/다음 네비게이션
- 수정/삭제 액션 버튼

## CLAUDE.md 준수 사항

모든 템플릿은 프로젝트 표준을 따릅니다:

- ✅ UTF-8 인코딩
- ✅ `container-fluid` 레이아웃
- ✅ 헤더/푸터/네비게이션 미포함
- ✅ 이중 렌더링 지원 (Live Server + Spring Boot)
- ✅ 한국 로케일 (ko-KR, Asia/Seoul)
- ✅ 케밥-케이스 파일 네이밍

## 일반적인 커스터마이징

### 검색 필터 추가하기

```html
<div class="col-md-3">
  <select class="form-select" id="statusFilter">
    <option value="">상태 전체</option>
    <option th:each="status : ${statuses}"
            th:value="${status.value}"
            th:text="${status.label}">상태</option>
  </select>
</div>
```

### 테이블 컬럼 추가하기

```html
<!-- <thead>에 -->
<th style="width: 10%">새 컬럼</th>

<!-- <tbody>에 -->
<td class="text-center" th:text="${item.newField}">값</td>
```

### 폼 필드 추가하기

```html
<div class="mb-3">
  <label class="form-label required" th:text="'필드명'">필드명</label>
  <input type="text"
         class="form-control"
         id="newField"
         th:value="${item.newField}"
         required>
</div>
```

## 문서

📖 **전체 문서**: 다음 내용은 `STANDARD_TEMPLATES_CHANGELOG.md`를 참조하세요:
- 전체 변경 이력
- 상세 검증 결과
- 모범 사례 가이드
- 문제해결 팁
- 기존 템플릿 마이그레이션 경로

## 템플릿 결정 트리

```
새로운 페이지를 만들어야 하나요?
│
├─ 목록/테이블 화면인가요?
│  ├─ 단순 목록 → standard-list.html
│  ├─ 사업신청/프로젝트 목록 → standard-proposal-list.html
│  └─ 결과보고/제출물 목록 → standard-report-list.html
│
├─ 폼/입력 페이지인가요?
│  ├─ 단순 폼 → standard-edit.html
│  ├─ 복잡한 신청서 폼 → standard-proposal-edit.html
│  └─ 예산이 포함된 보고서 → standard-report-edit.html
│
└─ 상세보기/뷰 페이지인가요?
   ├─ 단순 상세보기 → standard-view.html
   ├─ 사업신청 상세보기 → standard-proposal-view.html
   └─ 결재가 포함된 보고서 → standard-report-view.html
```

## 지원

문제나 질문이 있을 경우:

1. `STANDARD_TEMPLATES_CHANGELOG.md` 확인
2. `CLAUDE.md` 프로젝트 표준 검토
3. 대응하는 JSON 목업 데이터 확인
4. Live Server와 Spring Boot 양쪽에서 테스트

## 버전

**현재 버전**: 1.0 (2025-10-22)
**상태**: 운영 준비 완료 ✅
**최종 업데이트**: 2025-10-22
