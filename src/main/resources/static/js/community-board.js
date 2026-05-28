// ── COMMUNITY BOARD LOGIC ──

let posts = [];

async function loadPosts() {

  const response = await fetch("http://localhost:8080/api/community/posts");

  posts = await response.json();

  renderBoard();
}

function openWriteModal() {

  if (!currentUser) {
    showToast("로그인이 필요합니다.", "🔐");
    openLogin();
    return;
  }

  document.getElementById('write-title').value = '';
  document.getElementById('write-content').value = '';
  document.getElementById('write-category').value = 'exam';

  document.getElementById('writeModal').classList.add('open');
}

// 모달 바깥 클릭 시 닫기
const writeModal = document.getElementById('writeModal');

if (writeModal) {
  writeModal.addEventListener('click', e => {
    if (e.target === writeModal) {
      writeModal.classList.remove('open');
    }
  });
}

async function submitPost() {
  const title = document.getElementById('write-title').value.trim();
  const content = document.getElementById('write-content').value.trim();
  const category = document.getElementById('write-category').value;

  if (!title || !content) {
    showToast("제목과 내용을 입력해주세요.", "⚠️");
    return;
  }

  try {
    const response = await fetch("http://localhost:8080/api/community/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: title,
        content: content,
        category: category,
        authorId: currentUser.id
      })
    });

    if (!response.ok) {
      throw new Error("게시글 등록 실패");
    }

    const savedPost = await response.json();

    posts.unshift(savedPost);
    renderBoard();

    document.getElementById('writeModal').classList.remove('open');
    showToast("게시글이 등록되었습니다!", "✍️");

  } catch (error) {
    console.error(error);
    showToast("게시글 등록 실패", "❌");
  }
}

function renderBoard(filter = 'all') {
  const list = document.getElementById('postList');
  const filtered = filter === 'all' ? posts : posts.filter(p => p.category === filter);
  const catNames = { exam: '족보공유', qna: '질문답변', career: '진로취업' };

  list.innerHTML = filtered.map(p => `
    <div class="post-item" onclick="viewPostDetail(${p.id})">
      <div class="post-stats">
        <div class="stat-val">${p.likes}</div><div class="stat-label">추천</div>
      </div>
      <div class="post-main">
        <div class="post-title"><span class="post-badge">${catNames[p.category]}</span> ${p.title}</div>
        <div class="post-info"><span>👤 ${p.author}</span><span>📅 ${p.date}</span><span>👁️ ${p.views}</span></div>
      </div>
      ${p.hasFile ? `<div class="file-badge">💾 족보 포함</div>` : ''}
    </div>
  `).join('');
}

function filterBoard(val, el) {
  document.querySelectorAll('.btab').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderBoard(val);
}

function viewPostDetail(id) {
  const post = posts.find(p => Number(p.id) === Number(id));
  if (!post) {
    console.log("게시글을 찾지 못했습니다.", id, posts);
    return;
  }

  document.getElementById('board-list-view').style.display = 'none';
  document.getElementById('board-detail-view').style.display = 'block';

  document.getElementById('detail-content').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:24px;">
      <div>

        ${(() => {

          const categoryNames = {
            exam: '📂 시험/과제 족보',
            qna: '❓ 질문/답변',
            career: '🚀 진로/취업'
          };

          return `
            <span class="post-badge" style="margin-bottom:12px;">
              ${categoryNames[post.category] || '❓ 질문/답변'}
            </span>
          `;
        })()}

        <h2 style="font-size:26px; font-weight:800; color:var(--text);">
          ${post.title}
        </h2>

      </div>
      <div style="text-align:right;">
        <div style="font-size:14px; font-weight:700; color:var(--accent2);">${post.author}</div>
        <div style="font-size:12px; color:var(--text3);">${post.date}</div>
      </div>
    </div>
    <p style="font-size:15px; line-height:1.8; color:var(--text2); margin-bottom:24px; white-space:pre-wrap;">${post.content}</p>

    <div style="display:flex; gap:12px; margin-bottom:32px;">
      
      <button class="btn-outline"
        style="padding:10px 18px; font-size:13px;"
        onclick="likePost(${post.id})">
        👍 추천 ${post.likes}
      </button>

      <button class="btn-outline"
        style="padding:10px 18px; font-size:13px; border-color:rgba(252,129,129,0.3); color:var(--accent4);"
        onclick="reportPost(${post.id})">
        🚨 신고
      </button>

    </div>
    
    ${post.hasFile ? `
      <div style="background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
        <div style="display:flex; align-items:center; gap:12px;">
          <span style="font-size:24px;">📄</span>
          <div>
            <div style="font-size:14px; font-weight:600; color:var(--text);">${post.fileName}</div>
            <div style="font-size:11px; color:var(--text3);">다운로드 파일 제공됨</div>
          </div>
        </div>
        <button class="btn-primary" style="padding:8px 16px; font-size:13px;" onclick="downloadMockFile('${post.fileName}')">다운로드</button>
      </div>
    ` : ''}
  `;

  const comments = post.comments || [];

  document.getElementById('comment-count').textContent = comments.length;
  document.getElementById('comment-list').innerHTML = comments.length ? comments.map(c => `
    <div style="background:var(--surface); padding:16px; border-radius:12px; border-left:3px solid ${c.isSecret ? 'var(--accent4)' : 'var(--accent)'};">
      <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
        <span style="font-size:13px; font-weight:700; color:var(--text2);">${c.author} ${c.isSecret ? '🔒' : ''}</span>
        <span style="font-size:11px; color:var(--text3);">${c.date}</span>
      </div>
      <p style="font-size:14px; color:${c.isSecret ? 'var(--text3)' : 'var(--text)'}; font-style:${c.isSecret ? 'italic' : 'normal'};">
        ${c.isSecret ? '비밀 댓글입니다. 작성자와 게시글 주인만 볼 수 있습니다.' : c.text}
      </p>
    </div>
  `).join('') : '<div style="color:var(--text3); font-size:14px; text-align:center; padding:20px;">첫 댓글을 남겨보세요!</div>';

  document.getElementById('comment-list').innerHTML += `
    <div style="margin-top:20px; display:flex; flex-direction:column; gap:12px;">
      <textarea id="comment-input"
        placeholder="댓글을 입력하세요"
        rows="3"
        style="padding:12px; background:var(--surface); border:1px solid var(--border); border-radius:8px; color:var(--text); resize:none;"></textarea>

      <div style="display:flex; justify-content:flex-end;">
        <button class="btn-primary" style="padding:8px 18px; font-size:13px;"
          onclick="submitComment(${post.id})">
          댓글 등록
        </button>
      </div>
    </div>
  `;
}

async function submitComment(postId) {
  if (!currentUser) {
    showToast("로그인이 필요합니다.", "🔐");
    openLogin();
    return;
  }

  const input = document.getElementById('comment-input');
  const text = input.value.trim();

  if (!text) {
    showToast("댓글 내용을 입력해주세요.", "⚠️");
    return;
  }

  try {
    const response = await fetch("http://localhost:8080/api/community/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        postId: postId,
        authorId: currentUser.id,
        content: text
      })
    });

    if (!response.ok) {
      throw new Error("댓글 등록 실패");
    }

    const savedComment = await response.json();

    const post = posts.find(p => Number(p.id) === Number(postId));
    if (!post.comments) post.comments = [];
    post.comments.push(savedComment);

    showToast("댓글이 등록되었습니다.", "💬");
    viewPostDetail(postId);

  } catch (error) {
    console.error(error);
    showToast("댓글 등록 실패", "❌");
  }
}

function hideDetail() {
  document.getElementById('board-list-view').style.display = 'block';
  document.getElementById('board-detail-view').style.display = 'none';
}

function downloadMockFile(name) {
  const blob = new Blob(["CodeMind 시스템 족보 샘플 데이터입니다.\n다운로드 성공!"], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();

  showToast(name + ' 다운로드 시작!', '💾');
}

async function likePost(postId) {

  if (!currentUser) {
    showToast("로그인이 필요합니다.", "🔐");
    openLogin();
    return;
  }

  try {

    const response = await fetch(
      `http://localhost:8080/api/community/posts/${postId}/like?userId=${currentUser.id}`,
      {
        method: "POST"
      }
    );

    if (!response.ok) {

      const message = await response.text();
      throw new Error(message);
    }

    const updatedPost = await response.json();

    const index = posts.findIndex(
      p => Number(p.id) === Number(postId)
    );

    if (index !== -1) {
      posts[index] = updatedPost;
    }

    showToast("게시글을 추천했습니다.", "👍");

    viewPostDetail(postId);

  } catch (error) {

    console.error(error);

    showToast(
      error.message || "추천 실패",
      "❌"
    );
  }
}

async function reportPost(postId) {

  if (!currentUser) {
    showToast("로그인이 필요합니다.", "🔐");
    openLogin();
    return;
  }

  const input = prompt(
    `신고 사유를 선택하세요.

    1 = 스팸/광고
    2 = 욕설/비방
    3 = 부적절한 내용
    4 = 기타`
  );

  if (!input) return;

  let reason = "";

  switch (input.trim()) {

    case "1":
      reason = "SPAM";
      break;

    case "2":
      reason = "ABUSE";
      break;

    case "3":
      reason = "INAPPROPRIATE";
      break;

    case "4":
      reason = "ETC";
      break;

    default:
      showToast("올바른 번호를 입력해주세요.", "⚠️");
      return;
  }

  try {

    const response = await fetch(
      `http://localhost:8080/api/community/posts/${postId}/report?userId=${currentUser.id}&reason=${reason}`,
      {
        method: "POST"
      }
    );

    if (!response.ok) {

      const message = await response.text();

      throw new Error(message);
    }

    const updatedPost = await response.json();

    const index = posts.findIndex(
      p => Number(p.id) === Number(postId)
    );

    if (index !== -1) {
      posts[index] = updatedPost;
    }

    showToast("게시글이 신고되었습니다.", "🚨");

    viewPostDetail(postId);

  } catch (error) {

    console.error(error);

    showToast(
      error.message || "신고 실패",
      "❌"
    );
  }
}