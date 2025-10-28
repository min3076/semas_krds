/**
 * Common JavaScript - 공통 유틸리티 함수
 * 충청남도교육청 단위학교 사업선택제 시스템
 *
 * 모든 페이지에서 사용되는 공통 함수 모음
 */

// ==================== 날짜/시간 포맷 ====================

/**
 * 날짜 포맷 (ISO 8601 → yyyy-MM-dd)
 */
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${MM}-${dd}`;
}

/**
 * 날짜시간 포맷 (ISO 8601 → yyyy-MM-dd HH:mm)
 */
function formatDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const HH = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${MM}-${dd} ${HH}:${mm}`;
}

/**
 * 날짜시간 포맷 (ISO 8601 → yyyy-MM-dd HH:mm:ss)
 */
function formatDateTimeFull(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const HH = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`;
}

/**
 * 상대적 시간 표시 (방금 전, 1분 전, 1시간 전 등)
 */
function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHour < 24) return `${diffHour}시간 전`;
  if (diffDay < 7) return `${diffDay}일 전`;

  return formatDate(dateString);
}

// ==================== 숫자 포맷 ====================

/**
 * 숫자 포맷 (천단위 콤마)
 */
function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  const number = Number(num);
  if (isNaN(number)) return num;
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 통화 포맷 (원 단위)
 */
function formatCurrency(amount) {
  return formatNumber(amount) + '원';
}

/**
 * 파일 크기 포맷 (byte → MB/KB)
 */
function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
}

// ==================== 문자열 처리 ====================

/**
 * 텍스트 말줄임 (최대 길이 초과 시 ... 표시)
 */
function truncateText(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * HTML 이스케이프
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * 전화번호 포맷 (010-1234-5678)
 */
function formatPhoneNumber(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{4})(\d{4})$/);
  if (match) {
    return match[1] + '-' + match[2] + '-' + match[3];
  }
  return phone;
}

// ==================== 로딩 표시 ====================

/**
 * 로딩 오버레이 표시
 */
function showLoading(message = '처리 중...') {
  let overlay = document.getElementById('loadingOverlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    `;

    const spinner = document.createElement('div');
    spinner.style.cssText = `
      width: 50px;
      height: 50px;
      border: 5px solid #f3f3f3;
      border-top: 5px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    `;

    const text = document.createElement('div');
    text.id = 'loadingText';
    text.style.cssText = `
      color: white;
      margin-top: 20px;
      font-size: 16px;
    `;
    text.textContent = message;

    overlay.appendChild(spinner);
    overlay.appendChild(text);
    document.body.appendChild(overlay);

    // 애니메이션 추가
    const style = document.createElement('style');
    style.textContent = '@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }';
    document.head.appendChild(style);
  } else {
    overlay.style.display = 'flex';
    const loadingText = document.getElementById('loadingText');
    if (loadingText) {
      loadingText.textContent = message;
    }
  }
}

/**
 * 로딩 오버레이 숨김
 */
function hideLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

// ==================== 확인/경고 메시지 ====================

/**
 * 확인 메시지 (사용자 동의 필요)
 */
function confirmAction(message = '정말 진행하시겠습니까?') {
  return confirm(message);
}

/**
 * 알림 메시지
 */
function alertMessage(message, type = 'info') {
  // Bootstrap Alert 사용 시
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.setAttribute('role', 'alert');
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;

  const container = document.querySelector('.content-wrapper') || document.body;
  container.insertBefore(alertDiv, container.firstChild);

  // 5초 후 자동 제거
  setTimeout(() => {
    alertDiv.classList.remove('show');
    setTimeout(() => alertDiv.remove(), 150);
  }, 5000);
}

// ==================== URL 파라미터 ====================

/**
 * URL 파라미터 가져오기
 */
function getUrlParam(param) {
  const params = new URLSearchParams(window.location.search);
  return params.get(param);
}

/**
 * URL 파라미터 설정 (페이지 이동 없이)
 */
function setUrlParam(param, value) {
  const url = new URL(window.location);
  url.searchParams.set(param, value);
  window.history.pushState({}, '', url);
}

/**
 * 객체를 쿼리 스트링으로 변환
 */
function objectToQueryString(obj) {
  return Object.keys(obj)
    .filter(key => obj[key] !== null && obj[key] !== undefined && obj[key] !== '')
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
    .join('&');
}

// ==================== 스크롤 ====================

/**
 * 페이지 최상단으로 부드럽게 스크롤
 */
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

/**
 * 특정 요소로 스크롤
 */
function scrollToElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// ==================== 로컬 스토리지 ====================

/**
 * 로컬 스토리지에 저장
 */
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Storage save error:', error);
    return false;
  }
}

/**
 * 로컬 스토리지에서 가져오기
 */
function getFromStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Storage load error:', error);
    return defaultValue;
  }
}

/**
 * 로컬 스토리지에서 삭제
 */
function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Storage remove error:', error);
    return false;
  }
}

// ==================== 디바운스/스로틀 ====================

/**
 * 디바운스 (연속 호출 방지)
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * 스로틀 (일정 시간마다 한 번만 실행)
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// ==================== 전역 노출 ====================

window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.formatDateTimeFull = formatDateTimeFull;
window.formatRelativeTime = formatRelativeTime;
window.formatNumber = formatNumber;
window.formatCurrency = formatCurrency;
window.formatFileSize = formatFileSize;
window.truncateText = truncateText;
window.escapeHtml = escapeHtml;
window.formatPhoneNumber = formatPhoneNumber;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.confirmAction = confirmAction;
window.alertMessage = alertMessage;
window.getUrlParam = getUrlParam;
window.setUrlParam = setUrlParam;
window.objectToQueryString = objectToQueryString;
window.scrollToTop = scrollToTop;
window.scrollToElement = scrollToElement;
window.saveToStorage = saveToStorage;
window.getFromStorage = getFromStorage;
window.removeFromStorage = removeFromStorage;
window.debounce = debounce;
window.throttle = throttle;

console.log('✅ common.js 로드 완료');
