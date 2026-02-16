'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { UnauthorizedError } from '@/common/errors';
import { SignOutBodyType, SignOutError, useSignOut } from "@/queries";

interface SessionCheckProps {
  children: React.ReactNode;
}

const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export const SessionCheck: React.FC<SessionCheckProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [sessionDuration, setSessionDuration] = useState(0);
  const [idleDuration, setIdleDuration] = useState(0);

  const sessionStart = useRef<number>(0);
  const lastActivityTime = useRef<number>(Date.now());

  const onError = (e: SignOutError) => {
    console.error("Sign out error:", e.message);
    // If token is invalid, still clean up and redirect
    if (e.status_code === 401 || e.message?.includes("expired token")) {
      onSuccess(); // Fallback cleanup
    }
  };

  const onSuccess = () => {
    sessionStorage.clear();
    localStorage.clear();
    window.location.href = '/';
  };
  const SignOut = useSignOut(onError, onSuccess);

  const triggerSignOutApi = () => {
    const token = sessionStorage.getItem("AccessToken") || "";
    const body: SignOutBodyType = { access_token: token };
    SignOut.mutate({body}); // even if 401, it will redirect in interceptor
  };

  const handleSessionExpired = (reason = 'Session expired') => {
    console.warn(reason);
    if (pathname !== '/') {
      sessionStorage.setItem('redirectPath', pathname);
    }
    triggerSignOutApi(); // always trigger API
  };

  const checkTokenSession = () => {
    const accessToken = sessionStorage.getItem('AccessToken');
    const idToken = sessionStorage.getItem('IdToken') || sessionStorage.getItem('IDToken');

    if (!accessToken || !idToken) {
      throw new UnauthorizedError('Missing tokens');
    }

    const tokenData = JSON.parse(atob(accessToken.split('.')[1]));
    if ((tokenData.exp * 1000) - 300000 < Date.now()) {
      throw new UnauthorizedError('Token expired');
    }
  };

  const handleActivity = () => {
    lastActivityTime.current = Date.now();
    setIdleDuration(0);
  };

  useEffect(() => {
    if (pathname === '/') return;

    // try {
    //   checkTokenSession();
    // } catch {
    //   handleSessionExpired('Initial token/session check failed');
    //   return;
    // }

    if (!sessionStorage.getItem('loginTimestamp')) {
      sessionStorage.setItem('loginTimestamp', Date.now().toString());
    }
    sessionStart.current = parseInt(sessionStorage.getItem('loginTimestamp') || `${Date.now()}`, 10);

    const interval = setInterval(() => {
      const now = Date.now();
      setSessionDuration(Math.floor((now - sessionStart.current) / 1000));
      setIdleDuration(Math.floor((now - lastActivityTime.current) / 1000));

      try {
        checkTokenSession();
      } catch {
        handleSessionExpired('Token expired during interval check');
        return;
      }

      if (now - lastActivityTime.current > IDLE_TIMEOUT) {
        console.warn('🚨 Idle timeout triggered');
        handleSessionExpired('Idle timeout');
      }
    }, 1000);

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    events.forEach(event => document.addEventListener(event, handleActivity));

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        try {
          checkTokenSession();
        } catch {
          handleSessionExpired('Token expired on tab focus');
        }
      }
    });

    return () => {
      clearInterval(interval);
      events.forEach(event => document.removeEventListener(event, handleActivity));
    };
  }, [pathname]);

  return (
    <>
      <div> 
       {/* ⏱ Session: {sessionDuration}s | 💤 Idle: {idleDuration}s */}
      </div>
      {children}
    </>
  );
};
