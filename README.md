# 장기렌트·리스 상담 랜딩 페이지

법인, 개인사업자, 개인의 장기렌트·리스 상담 신청을 받는 한 페이지 사이트입니다. 빌드 도구 없이 HTML, CSS, JavaScript만 씁니다.

**지금은 시안입니다.** 상담 신청이 아직 저장되거나 전송되지 않습니다.

## 실행

Python 3가 필요합니다.

```bash
python3 .claude/preview-server.py
```

브라우저에서 <http://localhost:4173>을 엽니다. 글꼴(Pretendard)은 CDN에서 불러오므로 인터넷 연결이 필요합니다.

`python3 -m http.server`는 쓰지 마세요. 사진을 한꺼번에 부를 때 일부가 빠집니다.

## 자주 쓰는 명령

| 할 일 | 명령 |
|---|---|
| 차량 자료 점검 (Node.js 필요) | `node tools/check-data.mjs` |
| 업로드용 폴더 만들기 | `sh tools/make-dist.sh` |

## 문서

- [HANDOVER.md](HANDOVER.md): 현재 상태, 남은 일, 파일 설명, 배포 방법. **이어서 작업한다면 먼저 읽으세요.**
- [CLAUDE.md](CLAUDE.md): 코드와 콘텐츠를 고칠 때 지킬 규칙. Claude Code가 자동으로 읽습니다.
