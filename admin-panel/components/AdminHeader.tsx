"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { Bell } from "lucide-react";

export default function AdminHeader() {
  const { user } = useUser();

  return (
    <header className="admin-topbar bg-blue-300">
      <div className="topbar-left">
        <h2 className="topbar-greeting">
          Welcome back, <span className="greeting-name">{user?.firstName ?? "Admin"}</span>
        </h2>
        <p className="topbar-date">
          {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="topbar-right">
        <button className="action-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-badge" />
        </button>
        <div className="divider" />
        <div className="user-profile">
          <div className="role-badge">Administrator</div>
          <div className="user-button-wrapper">
            <UserButton
              afterSignOutUrl="/sign-in"
              appearance={{
                elements: {
                  avatarBox: { width: 36, height: 36, border: "2px solid rgba(255,255,255,0.1)" }
                }
              }}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px 40px;
          background: rgba(9, 9, 11, 0.7);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-bottom: 1px solid var(--color-border);
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .topbar-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .topbar-greeting {
          font-size: 1.25rem;
          font-weight: 500;
          color: var(--color-text-muted);
          margin: 0;
          line-height: 1.2;
        }
        .greeting-name {
          color: var(--color-text);
          font-weight: 700;
        }
        .topbar-date {
          font-size: 0.8rem;
          color: var(--color-text-light);
          font-weight: 500;
        }
        .topbar-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .action-btn {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
          background: var(--color-surface-2);
          border: 1px solid var(--color-border);
          color: var(--color-text-muted);
          transition: all 0.2s;
          position: relative;
        }
        .action-btn:hover {
          color: var(--color-text);
          background: var(--color-surface-3);
          transform: translateY(-2px);
        }
        .notification-badge {
          position: absolute;
          top: 8px;
          right: 10px;
          width: 8px;
          height: 8px;
          background: var(--color-error);
          border-radius: 50%;
          border: 2px solid var(--color-surface);
          box-shadow: 0 0 8px var(--color-error);
        }
        .divider {
          width: 1px;
          height: 32px;
          background: var(--color-border);
        }
        .user-profile {
          display: flex;
          align-items: center;
          gap: 16px;
          background: var(--color-surface);
          padding: 6px 6px 6px 16px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-sm);
        }
        .role-badge {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--color-primary-light);
        }
        .user-button-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </header>
  );
}
