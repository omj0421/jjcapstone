// 마이페이지 탭 전환 함수
function switchMyPageTab(tabId, element) {
  // 1. 탭 활성화 UI 변경
  const tabs = document.querySelectorAll('#mypage-tabs .btab');
  tabs.forEach(tab => tab.classList.remove('active'));
  if (element) {
    element.classList.add('active');
  }

  // 2. 콘텐츠 영역 토글
  const sections = document.querySelectorAll('.mypage-section');
  sections.forEach(sec => sec.style.display = 'none');
  
  const targetSection = document.getElementById(`mypage-content-${tabId}`);
  if (targetSection) {
    targetSection.style.display = 'block';
  }

  // 3. 해당 탭의 더미 데이터 렌더링 (추후 fetch API로 대체)
  renderMyPageMockData(tabId);
}

// 백엔드 연동 전 UI 테스트를 위한 더미 데이터 렌더링
function renderMyPageMockData(tabId) {
  if (tabId === 'pdf') {
    const pdfList = document.getElementById('mypage-pdf-list');
    // 기존 오답노트(.note-card) 스타일 재활용
    pdfList.innerHTML = `
      <div class="note-card" style="--ncolor: var(--accent);">
        <div class="note-meta">
          <span class="note-subject" style="background:rgba(99,179,237,0.1); color:var(--accent);">운영체제</span>
          <span class="note-date">2026.05.28</span>
        </div>
        <div class="note-title">CPU 스케줄링 및 데드락 챕터 요약</div>
        <div class="note-q" style="background:var(--bg); border:1px solid var(--border);">
          핵심 키워드: 프로세스, 선점형 스케줄링, 교착상태 4가지 조건...
        </div>
        <button class="btn-secondary" style="margin-top:14px; width:100%;">요약본 다시 보기</button>
      </div>
      <div class="note-card" style="--ncolor: var(--accent);">
        <div class="note-meta">
          <span class="note-subject" style="background:rgba(99,179,237,0.1); color:var(--accent);">프로젝트 기획</span>
          <span class="note-date">2026.05.20</span>
        </div>
        <div class="note-title">지역 관광 활성화 캐시백 정책 자료</div>
        <div class="note-q" style="background:var(--bg); border:1px solid var(--border);">
          핵심 키워드: 방문자 통계, 인센티브 구조, 문제 정의...
        </div>
        <button class="btn-secondary" style="margin-top:14px; width:100%;">요약본 다시 보기</button>
      </div>
    `;
  } 
  else if (tabId === 'quiz') {
    const quizList = document.getElementById('mypage-quiz-list');
    quizList.innerHTML = `
      <div class="note-card" style="--ncolor: var(--accent3);">
        <div class="note-meta">
          <span class="note-subject" style="background:rgba(246,173,85,0.1); color:var(--accent3);">알고리즘</span>
          <span class="note-date">2026.05.25</span>
        </div>
        <div class="note-title">트리 탐색 서술형 3문제 세트</div>
        <div class="note-q" style="background:var(--bg); border:1px solid var(--border);">
          생성 난이도: 어려움 (Hard)<br>맞춘 문제: 2 / 3
        </div>
        <button class="btn-secondary" style="margin-top:14px; width:100%;">결과 리포트 보기</button>
      </div>
    `;
  }
  else if (tabId === 'posts') {
    const postList = document.getElementById('mypage-post-list');
    // 기존 커뮤니티 게시판(.post-item) 스타일 재활용
    postList.innerHTML = `
      <div class="post-item">
        <div class="post-stats">
          <div class="stat-box"><div class="stat-val">12</div><div class="stat-label">조회</div></div>
        </div>
        <div class="post-main">
          <div class="post-title">
            스프링부트(Spring Boot) 웹소켓 연결 시 403 에러 해결하신 분 있나요? 
            <span class="post-badge">❓ 질문/답변</span>
          </div>
          <div class="post-info">
            <span>2026.04.15</span>
            <span style="color:var(--accent); font-weight:bold;">💬 댓글 3</span>
          </div>
        </div>
      </div>
      <div class="post-item">
        <div class="post-stats">
          <div class="stat-box"><div class="stat-val">45</div><div class="stat-label">조회</div></div>
        </div>
        <div class="post-main">
          <div class="post-title">
            캡스톤 WBS 작성해봤는데 이정도면 교수님 통과 가능할까요?
            <span class="post-badge">📂 과제 족보</span>
          </div>
          <div class="post-info">
            <span>2026.03.10</span>
            <span style="color:var(--accent); font-weight:bold;">💬 댓글 5</span>
          </div>
        </div>
      </div>
    `;
  }
  else if (tabId === 'comments') {
    const commentList = document.getElementById('mypage-comment-list');
    commentList.innerHTML = `
      <div class="post-item">
        <div class="post-main">
          <div style="font-size:13px; color:var(--text2); margin-bottom:6px;">
            원문: <span style="text-decoration:underline; cursor:pointer;">실시간 수어-자막 변환 모델에 MediaPipe 써보신 분?</span>
          </div>
          <div class="post-title" style="font-weight:500; font-size:15px; line-height:1.6;">
            저도 파이썬 환경에서 OpenCV랑 같이 물려서 쓰고 있는데, AI Hub 데이터셋 전처리 과정에서 프레임 드랍 잡는 게 꽤 까다롭더라고요. 로컬에서 먼저 테스트해보세요!
          </div>
          <div class="post-info" style="margin-top:8px;">
            <span>2026.03.22 작성</span>
          </div>
        </div>
      </div>
    `;
  }
}

// 페이지 로드 시 기본 탭 데이터 미리 렌더링
document.addEventListener('DOMContentLoaded', () => {
  renderMyPageMockData('pdf');
});