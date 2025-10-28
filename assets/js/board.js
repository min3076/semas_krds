/**
 * Board JavaScript - 게시판 공통 함수
 * 충청남도교육청 단위학교 사업선택제 시스템
 *
 * 게시판 (공지사항, 자료실, Q&A) 공통 기능
 */

// ==================== 게시판 목록 렌더링 ====================

/**
 * 게시판 목록 렌더링
 */
function renderBoardList(items, options = {}) {
  const {
    tableBodySelector = 'tbody',
    noDataMessage = '등록된 게시글이 없습니다.',
    onItemClick = null,
    showAttachment = true,
    showPinned = true
  } = options;

  const tbody = document.querySelector(tableBodySelector);
  if (!tbody) {
    console.error(`Table body not found: ${tableBodySelector}`);
    return;
  }

  tbody.innerHTML = '';

  // 데이터 없을 때
  if (!items || items.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="5" class="text-center py-5 text-muted">${noDataMessage}</td>`;
    tbody.appendChild(tr);
    return;
  }

  // 데이터 렌더링
  items.forEach((item, index) => {
    const tr = document.createElement('tr');
    if (showPinned && item.isPinned) {
      tr.classList.add('pinned');
    }

    // 공지 배지
    let pinnedBadge = '';
    if (showPinned && item.isPinned) {
      pinnedBadge = '<span class="badge bg-danger me-2">공지</span>';
    }

    // 제목 (새 글 표시)
    let titleHtml = escapeHtml(item.title);
    if (item.isNew) {
      titleHtml += ' <span class="badge bg-success ms-2">New</span>';
    }

    // 첨부파일 아이콘
    let attachmentIcon = '';
    if (showAttachment && item.hasAttachment) {
      attachmentIcon = '<i class="bi bi-paperclip"></i>';
    }

    tr.innerHTML = `
      <td class="text-start">
        ${pinnedBadge}<a href="javascript:void(0)" class="board-title" data-id="${item.id}">
          ${titleHtml}
        </a>
      </td>
      <td class="text-center">${escapeHtml(item.author || item.department || '-')}</td>
      <td class="text-center">${formatDate(item.createdAt)}</td>
      <td class="text-center">${formatNumber(item.viewCount || 0)}</td>
      <td class="text-center">${attachmentIcon}</td>
    `;

    // 클릭 이벤트
    const titleLink = tr.querySelector('.board-title');
    if (titleLink) {
      titleLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (onItemClick) {
          onItemClick(item);
        } else {
          // 기본 동작: 상세 페이지로 이동
          window.location.href = `detail.html?id=${item.id}`;
        }
      });
    }

    tbody.appendChild(tr);
  });
}

// ==================== 게시글 상세 렌더링 ====================

/**
 * 게시글 상세 렌더링
 */
function renderBoardDetail(data) {
  // 제목
  const titleEl = document.querySelector('.board-detail-title');
  if (titleEl) {
    titleEl.textContent = data.title;
  }

  // 메타 정보
  const authorEl = document.querySelector('[data-field="author"]');
  if (authorEl) {
    authorEl.textContent = data.author || data.department || '-';
  }

  const dateEl = document.querySelector('[data-field="createdAt"]');
  if (dateEl) {
    dateEl.textContent = formatDateTime(data.createdAt);
  }

  const viewEl = document.querySelector('[data-field="viewCount"]');
  if (viewEl) {
    viewEl.textContent = formatNumber(data.viewCount);
  }

  // 내용
  const contentEl = document.querySelector('.board-detail-content');
  if (contentEl) {
    contentEl.innerHTML = data.content || '';
  }

  // 첨부파일
  if (data.attachments && data.attachments.length > 0) {
    renderAttachments(data.attachments);
  }
}

/**
 * 첨부파일 렌더링
 */
function renderAttachments(attachments, containerSelector = '.attachments-section') {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  container.style.display = 'block';
  const listEl = container.querySelector('.attachment-list') || container;

  listEl.innerHTML = '';

  attachments.forEach(file => {
    const item = document.createElement('div');
    item.className = 'attachment-item';
    item.innerHTML = `
      <i class="bi bi-file-earmark attachment-icon"></i>
      <div class="attachment-info">
        <div class="attachment-name">${escapeHtml(file.fileName)}</div>
        <div class="attachment-size">${formatFileSize(file.fileSize)}</div>
      </div>
      <a href="${file.downloadUrl}" class="btn btn-sm btn-primary" download>
        <i class="bi bi-download"></i> 다운로드
      </a>
    `;
    listEl.appendChild(item);
  });
}

// ==================== 게시글 삭제 ====================

/**
 * 게시글 삭제 확인
 */
function confirmDeleteBoard(id, callback) {
  if (confirmAction('정말 삭제하시겠습니까?\n삭제된 게시글은 복구할 수 없습니다.')) {
    if (callback) {
      callback(id);
    } else {
      // 기본 동작: Mock 모드
      alertMessage('게시글이 삭제되었습니다. (Mock 모드: 실제로 삭제되지 않습니다)', 'success');
      setTimeout(() => {
        window.location.href = 'list.html';
      }, 1000);
    }
  }
}

// ==================== 검색 ====================

/**
 * 검색 폼 처리
 */
function handleBoardSearch(formSelector = '#searchForm') {
  const form = document.querySelector(formSelector);
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const searchType = form.querySelector('#searchType')?.value || 'all';
    const searchKeyword = form.querySelector('#searchKeyword')?.value || '';

    if (!searchKeyword.trim()) {
      alertMessage('검색어를 입력해주세요.', 'warning');
      return;
    }

    // URL 파라미터로 검색 조건 전달
    const params = new URLSearchParams();
    params.set('searchType', searchType);
    params.set('searchKeyword', searchKeyword);
    params.set('page', '1');

    window.location.href = `list.html?${params.toString()}`;
  });
}

// ==================== 페이징 ====================

/**
 * 클라이언트 사이드 페이징 시스템
 */
class ClientPagination {
  constructor(allItems, options = {}) {
    this.allItems = allItems || [];
    this.currentPage = 1;
    this.pageSize = options.pageSize || 10;
    this.onPageChange = options.onPageChange || null;
    this.pinnedItems = []; // 고정 항목 (공지사항 등)
    this.normalItems = []; // 일반 항목

    // 고정 항목과 일반 항목 분리
    this.separatePinnedItems();
  }

  separatePinnedItems() {
    this.pinnedItems = this.allItems.filter(item => item.isPinned);
    this.normalItems = this.allItems.filter(item => !item.isPinned);
  }

  setPageSize(size) {
    this.pageSize = parseInt(size);
    this.currentPage = 1; // 페이지 크기 변경 시 첫 페이지로
    if (this.onPageChange) {
      this.onPageChange(this.getCurrentPageItems(), this.getPaginationInfo());
    }
  }

  setPage(page) {
    const totalPages = this.getTotalPages();
    if (page < 1) page = 1;
    if (page > totalPages) page = totalPages;
    this.currentPage = page;
    if (this.onPageChange) {
      this.onPageChange(this.getCurrentPageItems(), this.getPaginationInfo());
    }
  }

  getTotalPages() {
    return Math.ceil(this.normalItems.length / this.pageSize);
  }

  getCurrentPageItems() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    const normalPageItems = this.normalItems.slice(start, end);

    // 고정 항목을 매 페이지 상단에 추가
    return [...this.pinnedItems, ...normalPageItems];
  }

  getPaginationInfo() {
    const totalPages = this.getTotalPages();
    const startPage = Math.max(1, this.currentPage - 2);
    const endPage = Math.min(totalPages, this.currentPage + 2);

    return {
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      totalCount: this.normalItems.length, // 일반 항목만 카운트
      totalPages: totalPages,
      startPage: startPage,
      endPage: endPage
    };
  }
}

/**
 * 페이징 렌더링 (클라이언트 사이드)
 */
function renderBoardPagination(pagination, containerSelector = '.pagination', onPageClick = null) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const { currentPage, totalPages, startPage, endPage } = pagination;

  container.innerHTML = '';

  // 이전 버튼
  const prevLi = document.createElement('li');
  prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
  prevLi.innerHTML = `
    <a class="page-link" href="javascript:void(0)" aria-label="Previous">
      <span aria-hidden="true">&laquo;</span>
    </a>
  `;
  if (currentPage > 1) {
    prevLi.querySelector('a').addEventListener('click', (e) => {
      e.preventDefault();
      if (onPageClick) onPageClick(currentPage - 1);
    });
  }
  container.appendChild(prevLi);

  // 페이지 번호
  for (let i = startPage; i <= endPage; i++) {
    const li = document.createElement('li');
    li.className = `page-item ${i === currentPage ? 'active' : ''}`;
    li.innerHTML = `<a class="page-link" href="javascript:void(0)">${i}</a>`;
    li.querySelector('a').addEventListener('click', (e) => {
      e.preventDefault();
      if (onPageClick) onPageClick(i);
    });
    container.appendChild(li);
  }

  // 다음 버튼
  const nextLi = document.createElement('li');
  nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
  nextLi.innerHTML = `
    <a class="page-link" href="javascript:void(0)" aria-label="Next">
      <span aria-hidden="true">&raquo;</span>
    </a>
  `;
  if (currentPage < totalPages) {
    nextLi.querySelector('a').addEventListener('click', (e) => {
      e.preventDefault();
      if (onPageClick) onPageClick(currentPage + 1);
    });
  }
  container.appendChild(nextLi);
}

// ==================== 파일 업로드 ====================

/**
 * 파일 업로드 핸들러
 */
function initFileUpload(inputSelector = '#fileInput', listSelector = '#fileList') {
  const fileInput = document.querySelector(inputSelector);
  const fileList = document.querySelector(listSelector);

  if (!fileInput || !fileList) return;

  const uploadedFiles = [];

  fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);

    files.forEach(file => {
      // 파일 크기 체크 (100MB)
      if (file.size > 100 * 1024 * 1024) {
        alertMessage(`파일 크기가 너무 큽니다: ${file.name} (최대 100MB)`, 'danger');
        return;
      }

      uploadedFiles.push(file);
      renderFileItem(file, fileList);
    });

    // input 초기화
    fileInput.value = '';
  });

  function renderFileItem(file, container) {
    const item = document.createElement('div');
    item.className = 'file-list-item';
    item.innerHTML = `
      <div>
        <i class="bi bi-file-earmark"></i>
        <span>${escapeHtml(file.name)}</span>
        <span class="text-muted ms-2">(${formatFileSize(file.size)})</span>
      </div>
      <button type="button" class="btn btn-sm btn-danger" data-filename="${file.name}">
        <i class="bi bi-x"></i> 삭제
      </button>
    `;

    const deleteBtn = item.querySelector('button');
    deleteBtn.addEventListener('click', () => {
      const index = uploadedFiles.findIndex(f => f.name === file.name);
      if (index > -1) {
        uploadedFiles.splice(index, 1);
      }
      item.remove();
    });

    container.appendChild(item);
  }

  return {
    getFiles: () => uploadedFiles,
    clearFiles: () => {
      uploadedFiles.length = 0;
      fileList.innerHTML = '';
    }
  };
}

// ==================== 전역 노출 ====================

window.ClientPagination = ClientPagination;
window.renderBoardList = renderBoardList;
window.renderBoardDetail = renderBoardDetail;
window.renderAttachments = renderAttachments;
window.confirmDeleteBoard = confirmDeleteBoard;
window.handleBoardSearch = handleBoardSearch;
window.renderBoardPagination = renderBoardPagination;
window.initFileUpload = initFileUpload;

console.log('✅ board.js 로드 완료');
