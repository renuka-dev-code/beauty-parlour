import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AdminDashboard from '../components/AdminDashboard';
import AdminLogin from '../components/AdminLogin';
import {
  getAdminSessionState,
  signOutAdmin,
  subscribeToAuthChanges,
  verifyAdminAccess,
} from '../services/bookingService';

export default function AdminPage() {
  const [authState, setAuthState] = useState({
    checking: true,
    session: null,
    isAuthorized: false,
    error: '',
  });

  useEffect(() => {
    let active = true;

    getAdminSessionState()
      .then(async ({ session, isAuthorized }) => {
        if (!active) return;

        if (session && !isAuthorized) {
          await signOutAdmin().catch(() => {});
          if (!active) return;
          setAuthState({
            checking: false,
            session: null,
            isAuthorized: false,
            error: 'Access denied: This account is not authorized to access the admin dashboard.',
          });
          return;
        }

        setAuthState({
          checking: false,
          session,
          isAuthorized,
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setAuthState({
          checking: false,
          session: null,
          isAuthorized: false,
          error: err?.message || 'Unable to verify admin session.',
        });
      });

    let unsubscribe = () => {};
    try {
      unsubscribe = subscribeToAuthChanges(async (nextSession) => {
        if (!active) return;
        if (!nextSession?.user) {
          setAuthState((prev) => ({
            checking: false,
            session: null,
            isAuthorized: false,
            error: prev.error,
          }));
          return;
        }

        try {
          const allowed = await verifyAdminAccess(nextSession.user);
          if (!active) return;
          if (!allowed) {
            await signOutAdmin().catch(() => {});
            if (!active) return;
            setAuthState({
              checking: false,
              session: null,
              isAuthorized: false,
              error: 'Access denied: This account is not authorized as an admin.',
            });
            return;
          }

          setAuthState({
            checking: false,
            session: nextSession,
            isAuthorized: true,
            error: '',
          });
        } catch (err) {
          if (!active) return;
          setAuthState({
            checking: false,
            session: null,
            isAuthorized: false,
            error: err?.message || 'Failed to verify admin permissions.',
          });
        }
      });
    } catch {
      // Handled by initial getAdminSessionState catch
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (authState.checking) {
    return (
      <div className="admin-auth-shell">
        <div className="admin-loading-card">
          <Loader2 size={28} className="btn-spinner" aria-hidden="true" />
          <p>Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!authState.session || !authState.isAuthorized) {
    return (
      <AdminLogin
        initialError={authState.error}
        onSuccess={(session) =>
          setAuthState({
            checking: false,
            session,
            isAuthorized: true,
            error: '',
          })
        }
      />
    );
  }

  return (
    <AdminDashboard
      adminEmail={authState.session.user?.email || 'Admin'}
      onSignedOut={() =>
        setAuthState({
          checking: false,
          session: null,
          isAuthorized: false,
          error: '',
        })
      }
    />
  );
}
