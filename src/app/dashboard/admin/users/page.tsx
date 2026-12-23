'use client';

import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { PaginatedResponse, Role, User, UserStatus } from '@/types/api';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';

interface PendingAction {
  type: 'role' | 'status';
  user: User;
  nextValue: Role | UserStatus;
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-users', { q, roleFilter, statusFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (roleFilter) params.set('role', roleFilter);
      if (statusFilter) params.set('status', statusFilter);
      params.set('page', String(page));
      params.set('limit', '10');
      const res = await api.get<PaginatedResponse<User>>(
        `/admin/users?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const actionMutation = useMutation({
    mutationFn: async (action: PendingAction) => {
      if (action.type === 'role') {
        await api.patch(`/admin/users/${action.user.id}/role`, {
          role: action.nextValue,
        });
      } else {
        await api.patch(`/admin/users/${action.user.id}/status`, {
          status: action.nextValue,
        });
      }
    },
    onSuccess: () => {
      toast.success('User updated.');
      setPendingAction(null);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-users'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
      setPendingAction(null);
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Users
        </h1>
        <p className="mt-1 text-sm text-muted">
          Search accounts, change roles, or block access.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[8px] border border-border bg-surface p-4 sm:grid-cols-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search name or email"
          aria-label="Search users"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by role"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All roles</option>
          <option value="attendee">Attendee</option>
          <option value="organizer">Organizer</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-[8px] border border-border bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load users.'
          }
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <div className="hidden overflow-hidden rounded-[8px] border border-border bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-alt text-xs font-medium text-muted">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.data.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-surface-alt/40">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{u.name}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) =>
                            setPendingAction({
                              type: 'role',
                              user: u,
                              nextValue: e.target.value as Role,
                            })
                          }
                          className="min-h-[36px] rounded-[6px] border border-border bg-surface px-2 text-sm text-ink disabled:opacity-50"
                        >
                          <option value="attendee">attendee</option>
                          <option value="organizer">organizer</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={u.status === 'active' ? 'success' : 'danger'}
                        >
                          {u.status === 'active' ? 'Active' : 'Blocked'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isSelf ? (
                          <span className="text-xs text-muted">
                            Your account
                          </span>
                        ) : (
                          <Button
                            variant={u.status === 'active' ? 'danger' : 'secondary'}
                            onClick={() =>
                              setPendingAction({
                                type: 'status',
                                user: u,
                                nextValue:
                                  u.status === 'active' ? 'blocked' : 'active',
                              })
                            }
                            className="min-h-[36px] px-3 text-xs"
                          >
                            {u.status === 'active' ? 'Block' : 'Unblock'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.data.map((u) => {
              const isSelf = currentUser?.id === u.id;
              return (
                <div
                  key={u.id}
                  className="space-y-3 rounded-[8px] border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-ink">{u.name}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </div>
                    <Badge tone={u.status === 'active' ? 'success' : 'danger'}>
                      {u.status === 'active' ? 'Active' : 'Blocked'}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <select
                      aria-label={`Role for ${u.name}`}
                      value={u.role}
                      disabled={isSelf}
                      onChange={(e) =>
                        setPendingAction({
                          type: 'role',
                          user: u,
                          nextValue: e.target.value as Role,
                        })
                      }
                      className="min-h-[44px] flex-1 rounded-[8px] border border-border bg-surface px-3 text-base text-ink disabled:opacity-50"
                    >
                      <option value="attendee">attendee</option>
                      <option value="organizer">organizer</option>
                      <option value="admin">admin</option>
                    </select>

                    {isSelf ? (
                      <span className="text-xs text-muted">Your account</span>
                    ) : (
                      <Button
                        variant={u.status === 'active' ? 'danger' : 'secondary'}
                        onClick={() =>
                          setPendingAction({
                            type: 'status',
                            user: u,
                            nextValue:
                              u.status === 'active' ? 'blocked' : 'active',
                          })
                        }
                      >
                        {u.status === 'active' ? 'Block' : 'Unblock'}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            page={data.meta.page}
            limit={data.meta.limit}
            total={data.meta.total}
            totalPages={data.meta.totalPages}
            onPageChange={setPage}
          />
        </>
      ) : (
        <EmptyState message="No users match these filters." />
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'role'
            ? 'Change user role?'
            : pendingAction?.nextValue === 'blocked'
              ? 'Block user account?'
              : 'Unblock user account?'
        }
        description={
          pendingAction
            ? pendingAction.type === 'role'
              ? `Change ${pendingAction.user.name}'s role to ${pendingAction.nextValue}.`
              : `${pendingAction.nextValue === 'blocked' ? 'Block' : 'Unblock'} ${pendingAction.user.name} (${pendingAction.user.email}).`
            : ''
        }
        confirmLabel="Confirm"
        danger={pendingAction?.nextValue === 'blocked'}
        loading={actionMutation.isPending}
        onConfirm={() => {
          if (pendingAction) {
            actionMutation.mutate(pendingAction);
          }
        }}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
