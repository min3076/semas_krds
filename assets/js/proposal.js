/**
 * Proposal JavaScript - 사업 관련 공통 함수
 * 충청남도교육청 단위학교 사업선택제 시스템
 *
 * 사업 신청, 공모사업, 결과보고 공통 기능
 */

// ==================== 사업 목록 렌더링 ====================

/**
 * 사업 목록 렌더링
 */
function renderProposalList(items, options = {}) {
  const {
    tableBodySelector = 'tbody',
    noDataMessage = '등록된 사업이 없습니다.',
    onItemClick = null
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
    tr.innerHTML = `<td colspan="8" class="text-center py-5 text-muted">${noDataMessage}</td>`;
    tbody.appendChild(tr);
    return;
  }

  // 데이터 렌더링
  items.forEach((item, index) => {
    const tr = document.createElement('tr');

    // 모집상태 배지
    const statusBadge = renderStatusBadge(item.status);

    tr.innerHTML = `
      <td class="text-center">${escapeHtml(item.businessNumber || '-')}</td>
      <td class="text-start">
        <a href="javascript:void(0)" class="proposal-title" data-id="${item.id}">
          ${escapeHtml(item.businessName)}
        </a>
      </td>
      <td class="text-center">${escapeHtml(item.department || '-')}</td>
      <td class="text-center">${escapeHtml(item.supervisor || '-')}</td>
      <td class="text-end">${formatCurrency(item.budget || 0)}</td>
      <td class="text-end">${formatCurrency(item.avgSupport || 0)}</td>
      <td class="text-center">${formatNumber(item.targetSchools || 0)}</td>
      <td class="text-center">${statusBadge}</td>
    `;

    // 클릭 이벤트
    const titleLink = tr.querySelector('.proposal-title');
    if (titleLink) {
      titleLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (onItemClick) {
          onItemClick(item);
        } else {
          // 기본 동작: 상세 페이지로 이동
          window.location.href = `view.html?id=${item.id}`;
        }
      });
    }

    tbody.appendChild(tr);
  });
}

/**
 * 모집상태 배지 렌더링
 */
function renderStatusBadge(status) {
  const statusMap = {
    'recruiting': { text: '모집중', class: 'recruiting' },
    'scheduled': { text: '모집전', class: 'scheduled' },
    'closed': { text: '모집마감', class: 'closed' },
    'approved': { text: '승인', class: 'approved' },
    'rejected': { text: '반려', class: 'rejected' },
    'pending': { text: '대기중', class: 'pending' },
    'draft': { text: '임시저장', class: 'pending' }
  };

  const statusInfo = statusMap[status] || { text: status, class: 'pending' };
  return `<span class="proposal-status ${statusInfo.class}">${statusInfo.text}</span>`;
}

// ==================== 예산 계획 관리 ====================

let budgetItems = [];

/**
 * 예산 계획 항목 추가
 */
function addBudgetItem(containerSelector = '#budgetItems') {
  const container = document.querySelector(containerSelector);
  if (!container) {
    console.error(`Container not found: ${containerSelector}`);
    return;
  }

  const itemIndex = budgetItems.length + 1;
  const item = {
    id: Date.now(),
    no: itemIndex,
    item: '',
    description: '',
    amount: 0
  };

  budgetItems.push(item);

  const itemDiv = document.createElement('div');
  itemDiv.className = 'budget-item';
  itemDiv.dataset.id = item.id;
  itemDiv.innerHTML = `
    <div class="budget-item-no">${itemIndex}</div>
    <input type="text" class="form-control" data-field="item" placeholder="항목명 (예: 강사비, 재료비)" required>
    <input type="text" class="form-control" data-field="description" placeholder="산출근거 (예: 50,000원 × 10회)" required>
    <input type="number" class="form-control" data-field="amount" placeholder="금액" min="0" required>
    <button type="button" class="btn btn-danger btn-sm" onclick="removeBudgetItem(${item.id})">
      <i class="bi bi-trash"></i>
    </button>
  `;

  // 금액 변경 시 합계 자동 계산
  const amountInput = itemDiv.querySelector('[data-field="amount"]');
  amountInput.addEventListener('input', () => {
    const itemData = budgetItems.find(i => i.id === item.id);
    if (itemData) {
      itemData.amount = Number(amountInput.value) || 0;
    }
    calculateBudgetTotal();
  });

  // 다른 필드 업데이트
  itemDiv.querySelectorAll('[data-field]').forEach(input => {
    input.addEventListener('change', () => {
      const field = input.dataset.field;
      const itemData = budgetItems.find(i => i.id === item.id);
      if (itemData) {
        itemData[field] = input.value;
      }
    });
  });

  container.appendChild(itemDiv);

  // 번호 재정렬
  updateBudgetItemNumbers();
}

/**
 * 예산 계획 항목 삭제
 */
function removeBudgetItem(id) {
  const index = budgetItems.findIndex(item => item.id === id);
  if (index > -1) {
    budgetItems.splice(index, 1);
  }

  const itemDiv = document.querySelector(`.budget-item[data-id="${id}"]`);
  if (itemDiv) {
    itemDiv.remove();
  }

  updateBudgetItemNumbers();
  calculateBudgetTotal();
}

/**
 * 예산 항목 번호 재정렬
 */
function updateBudgetItemNumbers() {
  const container = document.querySelector('#budgetItems');
  if (!container) return;

  const items = container.querySelectorAll('.budget-item');
  items.forEach((itemDiv, index) => {
    const noDiv = itemDiv.querySelector('.budget-item-no');
    if (noDiv) {
      noDiv.textContent = index + 1;
    }

    // budgetItems 배열의 no도 업데이트
    const id = Number(itemDiv.dataset.id);
    const itemData = budgetItems.find(i => i.id === id);
    if (itemData) {
      itemData.no = index + 1;
    }
  });
}

/**
 * 예산 합계 자동 계산
 */
function calculateBudgetTotal(totalSelector = '#budgetTotal') {
  const total = budgetItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  const totalEl = document.querySelector(totalSelector);
  if (totalEl) {
    totalEl.textContent = formatCurrency(total);
  }

  return total;
}

/**
 * 예산 계획 데이터 가져오기
 */
function getBudgetItems() {
  return budgetItems;
}

/**
 * 예산 계획 데이터 설정
 */
function setBudgetItems(items) {
  budgetItems = items || [];
  const container = document.querySelector('#budgetItems');
  if (container) {
    container.innerHTML = '';
    items.forEach(() => addBudgetItem());

    // 값 채우기
    items.forEach((item, index) => {
      const itemDiv = container.children[index];
      if (!itemDiv) return;

      itemDiv.querySelector('[data-field="category"]').value = item.category || '';
      itemDiv.querySelector('[data-field="description"]').value = item.description || '';
      itemDiv.querySelector('[data-field="unit"]').value = item.unit || '';
      itemDiv.querySelector('[data-field="unitPrice"]').value = item.unitPrice || 0;
      itemDiv.querySelector('[data-field="quantity"]').value = item.quantity || 1;

      // 금액 자동 계산
      const event = new Event('input', { bubbles: true });
      itemDiv.querySelector('[data-field="unitPrice"]').dispatchEvent(event);
    });
  }
}

// ==================== 결재 라인 ====================

/**
 * 결재 라인 선택 처리
 */
function handleApprovalLineSelection(formSelector = '#approvalLineForm') {
  const form = document.querySelector(formSelector);
  if (!form) return;

  const radioButtons = form.querySelectorAll('input[name="approvalLine"]');
  radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const selectedLine = e.target.value;
      console.log('선택된 결재 라인:', selectedLine);
      // 추가 처리 로직
    });
  });
}

// ==================== 사업 신청 제출 ====================

/**
 * 사업 신청 임시저장
 */
async function saveProposalDraft(formData) {
  showLoading('임시저장 중...');

  try {
    // Mock 모드에서는 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 1000));

    const draftId = Math.floor(Math.random() * 1000);
    saveToStorage(`proposal_draft_${draftId}`, formData);

    alertMessage('임시저장되었습니다.', 'success');
    return { success: true, draftId };
  } catch (error) {
    alertMessage('임시저장에 실패했습니다.', 'danger');
    return { success: false, error };
  } finally {
    hideLoading();
  }
}

/**
 * 사업 신청 제출
 */
async function submitProposal(formData) {
  showLoading('제출 중...');

  try {
    // 유효성 검사
    if (!formData.businessName) {
      throw new Error('사업명을 입력해주세요.');
    }

    if (!budgetItems || budgetItems.length === 0) {
      throw new Error('예산 계획을 입력해주세요.');
    }

    // Mock 모드에서는 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 1500));

    const proposalId = Math.floor(Math.random() * 1000);

    alertMessage('사업 신청이 제출되었습니다.', 'success');
    return { success: true, proposalId };
  } catch (error) {
    alertMessage(error.message || '제출에 실패했습니다.', 'danger');
    return { success: false, error };
  } finally {
    hideLoading();
  }
}

// ==================== 사업 유형 탭 ====================

/**
 * 사업 유형 탭 처리
 */
function initProposalTypeTabs(tabSelector = '.proposal-type-item') {
  const tabs = document.querySelectorAll(tabSelector);

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();

      // 모든 탭 비활성화
      tabs.forEach(t => t.classList.remove('active'));

      // 현재 탭 활성화
      tab.classList.add('active');

      // 선택된 유형
      const selectedType = tab.dataset.type || tab.textContent;
      console.log('선택된 사업 유형:', selectedType);

      // URL 파라미터 업데이트
      setUrlParam('type', selectedType);

      // 목록 새로고침 (실제 구현에서는 API 호출)
      // reloadProposalList(selectedType);
    });
  });
}

// ==================== 파일 다운로드 ====================

/**
 * 첨부파일 다운로드
 */
function downloadAttachment(fileId, fileName) {
  // Mock 모드에서는 알림만
  alertMessage(`파일 다운로드: ${fileName} (Mock 모드)`, 'info');

  // 실제 구현
  // window.location.href = `/api/v1/files/download/${fileId}`;
}

// ==================== 결재 라인 선택 ====================

let selectedApprovalLine = [];
let approversData = null;

// 직급 우선순위 (숫자가 낮을수록 높은 직급)
const roleRank = {
  '교장': 1,
  '교감': 2,
  '교사': 3,
  '부장교사': 3
};

/**
 * 결재자 데이터 로드
 */
async function loadApprovers() {
  try {
    // Mock 데이터 먼저 시도
    approversData = await loadMockData('_templates/approvers.json');
    return approversData;
  } catch (error) {
    // API 호출로 대체 (운영 환경)
    console.log('Mock 데이터 로드 실패, API 호출로 전환', error);
    // const response = await fetch('/api/v1/approvers');
    // approversData = await response.json();
    // return approversData;
    return null;
  }
}

/**
 * 결재 라인 카드 렌더링 (기본값: 전체 선택)
 */
function renderApprovalLineCards(approvers, containerSelector = '#approvalLineCards') {
  const container = document.querySelector(containerSelector);
  if (!container) {
    console.error(`Container not found: ${containerSelector}`);
    return;
  }

  container.innerHTML = '';

  // 기안자 카드 먼저 추가 (고정, 선택 불가)
  if (approversData && approversData.currentUser) {
    const drafterCard = document.createElement('div');
    drafterCard.className = 'approver-card selected drafter-card'; // 기안자는 항상 선택됨
    drafterCard.dataset.id = approversData.currentUser.id;
    drafterCard.innerHTML = `
      <div class="approval-label drafter-label">기안</div>
      <div class="name">${approversData.currentUser.name}</div>
      <div class="role">${approversData.currentUser.role}</div>
    `;
    // 기안자는 클릭해도 선택 해제 불가
    drafterCard.style.cursor = 'default';
    container.appendChild(drafterCard);
  }

  if (!approvers || approvers.length === 0) {
    container.innerHTML += '<p class="text-muted">선택 가능한 결재자가 없습니다.</p>';
    return;
  }

  // 전체 선택 상태로 초기화
  selectedApprovalLine = [...approvers];

  approvers.forEach(approver => {
    const card = document.createElement('div');
    card.className = 'approver-card selected'; // 기본값: 선택됨
    card.dataset.id = approver.id;

    // 결재 라인 레이블 결정
    const approvalLabel = getApprovalLabelForCard(approver);

    card.innerHTML = `
      <div class="approval-label">${approvalLabel}</div>
      <div class="name">${approver.name}</div>
      <div class="role">${approver.role}</div>
    `;

    card.addEventListener('click', () => {
      toggleApprovalLineSelection(approver, card);
    });

    container.appendChild(card);
  });

  // 초기 카드 레이블 업데이트
  updateCardLabels();
}

/**
 * 카드의 결재 라인 레이블 결정
 */
function getApprovalLabelForCard(approver) {
  const finalApprover = determineApprover();

  if (finalApprover && finalApprover.id === approver.id) {
    return '결재';
  }

  return '검토';
}

/**
 * 모든 카드의 레이블 업데이트
 */
function updateCardLabels() {
  const container = document.querySelector('#approvalLineCards');
  if (!container) return;

  const cards = container.querySelectorAll('.approver-card');
  cards.forEach(card => {
    const approverId = Number(card.dataset.id);
    const approver = selectedApprovalLine.find(a => a.id === approverId);

    if (approver) {
      const label = getApprovalLabelForCard(approver);
      const labelElement = card.querySelector('.approval-label');
      if (labelElement) {
        labelElement.textContent = label;
      }
    }
  });
}

/**
 * 결재 라인 선택/해제 토글
 */
function toggleApprovalLineSelection(approver, cardElement) {
  const index = selectedApprovalLine.findIndex(a => a.id === approver.id);

  if (index > -1) {
    // 이미 선택됨 -> 해제
    selectedApprovalLine.splice(index, 1);
    cardElement.classList.remove('selected');
  } else {
    // 선택
    selectedApprovalLine.push(approver);
    cardElement.classList.add('selected');
  }

  // 카드 레이블 업데이트
  updateCardLabels();
}

/**
 * 최종 결재자 자동 결정 (가장 높은 직급)
 */
function determineApprover() {
  if (selectedApprovalLine.length === 0) {
    return null;
  }

  // 직급 순으로 정렬 (교장 > 교감 > 교사)
  const sorted = [...selectedApprovalLine].sort((a, b) => {
    const rankA = roleRank[a.role] || 99;
    const rankB = roleRank[b.role] || 99;
    return rankA - rankB;
  });

  return sorted[0]; // 가장 높은 직급자
}

/**
 * 결재 라인 미리보기 업데이트
 */
function updateApprovalPreview() {
  const container = document.querySelector('#approvalSteps');
  if (!container) return;

  container.innerHTML = '';

  // 기안자 (고정)
  if (approversData && approversData.currentUser) {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'approval-step';
    stepDiv.innerHTML = `
      <div class="approval-step-label">기안</div>
      <div class="approval-step-name">${approversData.currentUser.name} (${approversData.currentUser.role})</div>
    `;
    container.appendChild(stepDiv);
  }

  // 선택된 결재 라인 인원들 (검토자로 표시)
  selectedApprovalLine.forEach((person) => {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'approval-step';
    stepDiv.innerHTML = `
      <div class="approval-step-label">검토</div>
      <div class="approval-step-name">${person.name} (${person.role})</div>
    `;
    container.appendChild(stepDiv);
  });

  // 최종 결재자 자동 결정 및 표시 (가장 높은 직급자를 결재로 변경)
  const finalApprover = determineApprover();
  if (finalApprover) {
    // 마지막에 추가된 검토자 중 최종 결재자를 찾아서 레이블 변경
    const steps = container.querySelectorAll('.approval-step');
    for (let i = steps.length - 1; i >= 0; i--) {
      const stepName = steps[i].querySelector('.approval-step-name').textContent;
      if (stepName.includes(finalApprover.name)) {
        steps[i].querySelector('.approval-step-label').textContent = '결재';
        steps[i].classList.add('active');
        break;
      }
    }
  }
}

/**
 * 선택된 결재 라인 가져오기
 */
function getSelectedApprovalLine() {
  const approvalLine = [];

  // 기안자
  if (approversData && approversData.currentUser) {
    approvalLine.push({
      order: 1,
      label: '기안',
      userId: approversData.currentUser.id,
      name: approversData.currentUser.name,
      role: approversData.currentUser.role,
      isFinal: false
    });
  }

  // 선택된 결재 라인 인원들 (검토자로 표시)
  selectedApprovalLine.forEach((person, index) => {
    approvalLine.push({
      order: approvalLine.length + 1,
      label: '검토',
      userId: person.id,
      name: person.name,
      role: person.role,
      isFinal: false
    });
  });

  // 최종 결재자 자동 결정
  const finalApprover = determineApprover();
  if (finalApprover) {
    // 결재 라인에서 최종 결재자를 찾아서 isFinal과 label 변경
    const finalApproverInLine = approvalLine.find(step => step.userId === finalApprover.id);
    if (finalApproverInLine) {
      finalApproverInLine.label = '결재';
      finalApproverInLine.isFinal = true;
    }
  }

  return approvalLine;
}

/**
 * 결재 라인 초기화
 */
async function initApprovalLineSelection() {
  const data = await loadApprovers();
  if (!data) {
    console.error('결재자 데이터를 불러올 수 없습니다.');
    return;
  }

  // JSON에서 approvalLine 배열 불러오기
  const approvalLineData = data.approvalLine || [];
  renderApprovalLineCards(approvalLineData);
}

// ==================== 전역 노출 ====================

window.renderProposalList = renderProposalList;
window.renderStatusBadge = renderStatusBadge;
window.addBudgetItem = addBudgetItem;
window.removeBudgetItem = removeBudgetItem;
window.updateBudgetItemNumbers = updateBudgetItemNumbers;
window.calculateBudgetTotal = calculateBudgetTotal;
window.getBudgetItems = getBudgetItems;
window.setBudgetItems = setBudgetItems;
window.handleApprovalLineSelection = handleApprovalLineSelection;
window.saveProposalDraft = saveProposalDraft;
window.submitProposal = submitProposal;
window.initProposalTypeTabs = initProposalTypeTabs;
window.downloadAttachment = downloadAttachment;

// 결재 라인 선택 관련
window.loadApprovers = loadApprovers;
window.renderApprovalLineCards = renderApprovalLineCards;
window.getApprovalLabelForCard = getApprovalLabelForCard;
window.updateCardLabels = updateCardLabels;
window.toggleApprovalLineSelection = toggleApprovalLineSelection;
window.determineApprover = determineApprover;
window.getSelectedApprovalLine = getSelectedApprovalLine;
window.initApprovalLineSelection = initApprovalLineSelection;

console.log('✅ proposal.js 로드 완료');
