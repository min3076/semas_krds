/**
 * API 호출 공통 함수
 * Node.js 없이 Mock 데이터를 직접 로드하는 방식
 */

// 개발 모드 설정 (true: Mock 데이터 사용, false: 실제 API 사용)
let USE_MOCK_DATA = true;

// API Base URL
const API_BASE_URL = 'http://localhost:8080';

// Mock 데이터 경로
const MOCK_DATA_PATH = '../../mock-data/';

// Mock 데이터 캐시
const mockDataCache = {};

/**
 * Mock 데이터 로드
 */
async function loadMockData(fileName) {
  // 캐시에 있으면 반환
  if (mockDataCache[fileName]) {
    return mockDataCache[fileName];
  }

  try {
    const response = await fetch(`${MOCK_DATA_PATH}${fileName}`);
    if (!response.ok) {
      throw new Error(`Mock 데이터 로드 실패: ${fileName}`);
    }
    const data = await response.json();
    mockDataCache[fileName] = data;
    return data;
  } catch (error) {
    console.error('Mock 데이터 로드 오류:', error);
    throw error;
  }
}

/**
 * API 엔드포인트를 Mock 데이터로 매핑
 */
async function getMockResponse(endpoint, method = 'GET', body = null) {
  // 엔드포인트별 Mock 데이터 매핑
  const mockMap = {
    // 인증 관련
    '/api/v1/auth/epki/login': { file: 'auth-mock.json', path: 'auth.epkiLogin' },
    '/api/v1/auth/login': { file: 'auth-mock.json', path: 'auth.adminLogin' },
    '/api/v1/auth/register': { file: 'auth-mock.json', path: 'auth.register' },
    '/api/v1/auth/find-id': { file: 'auth-mock.json', path: 'auth.findId' },
    '/api/v1/auth/find-password': { file: 'auth-mock.json', path: 'auth.findPassword' },
    '/api/v1/auth/register/check-duplicate': { file: 'auth-mock.json', path: 'auth.checkDuplicate' },
    '/api/v1/auth/register/schools/search': { file: 'auth-mock.json', path: 'auth.schoolSearch' },

    // 마이페이지
    '/api/v1/mypage/profile': { file: 'auth-mock.json', path: 'mypage.profile' },
    '/api/v1/mypage/applications': { file: 'auth-mock.json', path: 'mypage.applications' },
    '/api/v1/mypage/reports': { file: 'auth-mock.json', path: 'mypage.reports' },

    // 사업 관련
    '/api/v1/business/projects': { file: 'business-mock.json', path: 'businessProjects' },
    '/api/v1/supervisor/projects': { file: 'business-mock.json', path: 'supervisorProjects' },
    '/api/v1/supervisor/projects/supervisors/search': { file: 'business-mock.json', path: 'supervisorSearch' },
    '/api/v1/supervisor/projects/district-supervisors/search': { file: 'business-mock.json', path: 'districtSupervisorSearch' },

    // 신청 관련
    '/api/v1/applications': { file: 'application-mock.json', path: 'applications' },
    '/api/v1/applications/results': { file: 'application-mock.json', path: 'applicationResults' },
    '/api/v1/school/applications': { file: 'application-mock.json', path: 'schoolApplications' },
    '/api/v1/school/succession': { file: 'application-mock.json', path: 'succession' },
    '/api/v1/school/succession/teachers/search': { file: 'application-mock.json', path: 'teacherSearch' },
    '/api/v1/supervisor/applications': { file: 'application-mock.json', path: 'supervisorApplications' },

    // 보고 관련
    '/api/v1/reports': { file: 'report-mock.json', path: 'reports' },
    '/api/v1/school/reports': { file: 'report-mock.json', path: 'schoolReports' },
    '/api/v1/supervisor/reports': { file: 'report-mock.json', path: 'supervisorReports' },

    // 게시판 관련
    '/api/v1/board/notices': { file: 'board-mock.json', path: 'notices' },
    '/api/v1/board/resources': { file: 'board-mock.json', path: 'resources' },
    '/api/v1/board/qna': { file: 'board-mock.json', path: 'qna' },
    '/api/v1/main/popups': { file: 'board-mock.json', path: 'popups' },
    '/api/v1/main/search': { file: 'board-mock.json', path: 'mainSearch' }
  };

  // URL에서 쿼리 파라미터 제거
  const baseEndpoint = endpoint.split('?')[0];

  // ID가 포함된 엔드포인트 처리 (예: /api/v1/business/projects/10)
  let mockConfig = mockMap[baseEndpoint];

  if (!mockConfig) {
    // 동적 ID 엔드포인트 처리
    for (const pattern in mockMap) {
      if (baseEndpoint.match(new RegExp(pattern.replace(/\{[^}]+\}/g, '\\d+')))) {
        mockConfig = mockMap[pattern];
        break;
      }
    }
  }

  // 상세 조회 엔드포인트 처리
  if (!mockConfig) {
    if (baseEndpoint.includes('/business/projects/')) {
      mockConfig = { file: 'business-mock.json', path: 'businessProjectDetail' };
    } else if (baseEndpoint.includes('/applications/')) {
      mockConfig = { file: 'application-mock.json', path: 'applicationDetail' };
    } else if (baseEndpoint.includes('/reports/')) {
      mockConfig = { file: 'report-mock.json', path: 'reportDetail' };
    } else if (baseEndpoint.includes('/notices/')) {
      mockConfig = { file: 'board-mock.json', path: 'noticeDetail' };
    } else if (baseEndpoint.includes('/resources/')) {
      mockConfig = { file: 'board-mock.json', path: 'resourceDetail' };
    } else if (baseEndpoint.includes('/qna/')) {
      mockConfig = { file: 'board-mock.json', path: 'qnaDetail' };
    }
  }

  if (!mockConfig) {
    console.warn(`Mock 데이터 매핑 없음: ${endpoint}`);
    return { success: false, message: 'Mock 데이터 없음' };
  }

  // Mock 데이터 로드
  const mockData = await loadMockData(mockConfig.file);

  // path를 따라 데이터 추출
  const pathParts = mockConfig.path.split('.');
  let result = mockData;
  for (const part of pathParts) {
    result = result[part];
  }

  // POST 요청의 경우 성공 응답 시뮬레이션
  if (method === 'POST' && result) {
    return result;
  }

  // 임시저장/제출의 경우 body 데이터를 응답에 포함
  if (endpoint.includes('/draft') || endpoint.includes('/applications')) {
    if (method === 'POST' && body) {
      return {
        ...result,
        ...body,
        requestId: Math.floor(Math.random() * 1000),
        submittedAt: new Date().toISOString()
      };
    }
  }

  return result;
}

/**
 * 공통 API 호출 함수
 */
async function apiCall(endpoint, method = 'GET', data = null, requiresAuth = true) {
  // Mock 데이터 사용
  if (USE_MOCK_DATA) {
    // 로딩 시뮬레이션 (300ms)
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const mockResponse = await getMockResponse(endpoint, method, data);
      return mockResponse;
    } catch (error) {
      console.error('Mock API 호출 오류:', error);
      throw error;
    }
  }

  // 실제 API 호출
  const config = {
    method: method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  // JWT 토큰 추가
  if (requiresAuth) {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // Request Body 추가
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // 인증 오류 처리
    if (response.status === 401) {
      alert('로그인이 필요합니다.');
      window.location.href = '/login';
      return null;
    }

    // 에러 응답 처리
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || '요청 실패');
    }

    return await response.json();
  } catch (error) {
    console.error('API 호출 오류:', error);
    alert(error.message);
    throw error;
  }
}

/**
 * GET 요청
 */
async function apiGet(endpoint, requiresAuth = true) {
  return apiCall(endpoint, 'GET', null, requiresAuth);
}

/**
 * POST 요청
 */
async function apiPost(endpoint, data, requiresAuth = true) {
  return apiCall(endpoint, 'POST', data, requiresAuth);
}

/**
 * PUT 요청
 */
async function apiPut(endpoint, data, requiresAuth = true) {
  return apiCall(endpoint, 'PUT', data, requiresAuth);
}

/**
 * PATCH 요청
 */
async function apiPatch(endpoint, data, requiresAuth = true) {
  return apiCall(endpoint, 'PATCH', data, requiresAuth);
}

/**
 * DELETE 요청
 */
async function apiDelete(endpoint, requiresAuth = true) {
  return apiCall(endpoint, 'DELETE', null, requiresAuth);
}

/**
 * 파일 업로드
 */
async function apiUploadFile(file, fileType) {
  // Mock 모드에서는 가짜 응답 반환
  if (USE_MOCK_DATA) {
    await new Promise(resolve => setTimeout(resolve, 1000)); // 업로드 시뮬레이션

    return {
      fileId: Math.floor(Math.random() * 1000),
      originalFilename: file.name,
      storedFilename: `${Date.now()}_${file.name}`,
      filePath: `/uploads/${fileType}/${file.name}`,
      fileSize: file.size,
      fileExtension: file.name.split('.').pop(),
      mimeType: file.type,
      downloadUrl: `/api/v1/files/download/${Math.floor(Math.random() * 1000)}`,
      uploadedAt: new Date().toISOString()
    };
  }

  // 실제 API 호출
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileType', fileType);

  const token = localStorage.getItem('authToken');
  const response = await fetch(`${API_BASE_URL}/api/v1/files/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  if (!response.ok) {
    throw new Error('파일 업로드 실패');
  }

  return await response.json();
}

/**
 * 페이지네이션 URL 생성
 */
function buildPaginationUrl(baseUrl, page, size, filters = {}) {
  const params = new URLSearchParams({
    page: page,
    size: size
  });

  // 필터 추가 (빈 값 제외)
  Object.keys(filters).forEach(key => {
    if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
      params.append(key, filters[key]);
    }
  });

  return `${baseUrl}?${params.toString()}`;
}

/**
 * 로딩 표시
 */
function showLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
  }
}

/**
 * 로딩 숨김
 */
function hideLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

/**
 * Mock 모드 전환
 */
function toggleMockMode(useMock) {
  USE_MOCK_DATA = useMock;
  console.log(`Mock 모드: ${USE_MOCK_DATA ? 'ON' : 'OFF'}`);
}

/**
 * HTML 파일명 기반 자동 Mock 데이터 로드 및 렌더링
 */
async function autoLoadMockData() {
  const htmlFileName = window.location.pathname
    .split('/').pop()
    .replace('.html', '');
  const jsonFileName = `${htmlFileName}.json`;

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔧 [API.js] Auto Mock 데이터 로드');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📄 HTML: ${htmlFileName}.html`);
  console.log(`📊 JSON: ${jsonFileName}`);

  try {
    const data = await loadMockData(jsonFileName);

    // 전역으로 노출
    window.mockData = data;
    window.mockLoginData = data; // 로그인 페이지 호환성

    console.log('✅ Mock 데이터 로드 완료');
    console.log('📦 데이터:', data);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return data;
  } catch (error) {
    console.error('❌ Mock 데이터 로드 실패:', error);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    throw error;
  }
}

// 전역으로 노출
window.apiGet = apiGet;
window.apiPost = apiPost;
window.apiPut = apiPut;
window.apiPatch = apiPatch;
window.apiDelete = apiDelete;
window.apiUploadFile = apiUploadFile;
window.buildPaginationUrl = buildPaginationUrl;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.toggleMockMode = toggleMockMode;
window.loadMockData = loadMockData;
window.autoLoadMockData = autoLoadMockData;
