import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../../services/api';
import './ManageUsers.css';

interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'OWNER';
  status: 'ACTIVE' | 'BLOCKED';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === 'string' && data) return data;
    if (isRecord(data)) {
      for (const key of ['message', 'detail', 'title', 'error'] as const) {
        const message = data[key];
        if (typeof message === 'string') return message;
      }
    }
    if (!error.response) return 'Unable to connect to the server.';
    return `Request failed (${error.response.status}). Please try again.`;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}

const ManageUsers = () => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setError('');
        const response = await api.get<ManagedUser[]>('/admin/users');
        setUsers(response.data);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    void loadUsers();
  }, []);

  const toggleBlock = async (user: ManagedUser) => {
    const action = user.status === 'BLOCKED' ? 'unblock' : 'block';
    try {
      setUpdatingUserId(user.id);
      setError('');
      const response = await api.put<ManagedUser>(`/admin/users/${user.id}/${action}`);
      setUsers((currentUsers) =>
        currentUsers.map((current) => current.id === user.id ? response.data : current)
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="manage-users">
      <h1>Manage Users</h1>
      <p>View and manage registered users and owners.</p>

      {error && <p className="users-error" role="alert">{error}</p>}

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading registered accounts...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5}>No users or owners have registered yet.</td></tr>
            ) : (
              users.map((user) => {
                const blocked = user.status === 'BLOCKED';
                return (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role === 'OWNER' ? 'Owner' : 'User'}</td>
                    <td>{blocked ? 'Blocked' : 'Active'}</td>
                    <td>
                      <button
                        className={blocked ? 'unblock-btn' : 'block-btn'}
                        onClick={() => toggleBlock(user)}
                        disabled={updatingUserId === user.id}
                      >
                        {updatingUserId === user.id
                          ? 'Saving...'
                          : blocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;
