import { withApiBaseUrl } from '../config/api';

export default function LoginPage() {
  const handleKakaoLogin = () => {
    const loginUrl = new URL(withApiBaseUrl('/oauth2/authorization/kakao'), window.location.origin);
    loginUrl.searchParams.set('target', 'admin');
    window.location.href = loginUrl.toString();
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex items-center justify-center p-4">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          {/* Top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500" />

          <div className="p-8">
            {/* Logo area */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30 mb-5">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" focusable="false">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-white mb-1.5">AI-HUB Admin</h1>
              <p className="text-sm text-slate-400">관리자 계정으로 로그인하세요</p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-slate-500">OAuth2 인증</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Kakao Login Button */}
            <button
              type="button"
              onClick={handleKakaoLogin}
              className="
                group w-full flex items-center justify-center gap-3
                bg-[#FEE500] hover:bg-[#FFD700] active:bg-[#ECCC00]
                text-[#191919] font-semibold
                py-3.5 px-6 rounded-xl
                shadow-lg shadow-yellow-400/20
                transition-all duration-200
                hover:shadow-xl hover:shadow-yellow-400/30
                hover:-translate-y-0.5
                active:translate-y-0
              "
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
                <path
                  d="M10 2C5.582 2 2 4.993 2 8.666c0 2.342 1.524 4.4 3.824 5.563l-.98 3.643c-.085.32.295.576.567.382l4.383-2.948c.066.005.132.008.206.008 4.418 0 8-2.993 8-6.666C18 4.993 14.418 2 10 2z"
                  fill="#191919"
                />
              </svg>
              카카오로 로그인
            </button>

            {/* Info */}
            <div className="mt-6 bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" focusable="false">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <span className="text-amber-400 font-medium">ROLE_ADMIN</span> 권한이 있는 계정만 접속 가능합니다.
                  일반 사용자 계정으로 로그인하면 권한 없음 페이지로 이동합니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-600 mt-6">
          AI-HUB © 2025 · Admin Panel
        </p>
      </div>
    </div>
  );
}
