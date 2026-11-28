import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  SearchX,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users as UsersIcon,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { rolePermissions } from '../data/mockData'
import { USER_ROLES } from '../data/constants'
import { cn, exportToCSV, formatDate } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Pagination from '../components/ui/Pagination'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TableSkeleton } from '../components/ui/Skeleton'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import UserFormModal from '../components/users/UserFormModal'

const PAGE_SIZE = 8

const roleMeta = {
  Administrator: { variant: 'primary', icon: ShieldCheck },
  Teacher: { variant: 'info', icon: BookOpen },
  'Attendance Officer': { variant: 'warning', icon: UserCheck },
}

const roleCards = [
  { role: 'Administrator', icon: ShieldCheck, classes: 'bg-primary-50 text-primary-600' },
  { role: 'Teacher', icon: BookOpen, classes: 'bg-sky-50 text-sky-600' },
  { role: 'Attendance Officer', icon: UserCheck, classes: 'bg-amber-50 text-warning' },
]

export default function Users() {
  const { users, addUser, updateUser, deleteUser, toast } = useApp()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search, role, status])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return users.filter((user) => {
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query)
      const matchesRole = role === 'all' || user.role === role
      const matchesStatus = status === 'all' || user.status === status
      return matchesQuery && matchesRole && matchesStatus
    })
  }, [users, search, role, status])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = search || role !== 'all' || status !== 'all'

  const resetFilters = () => {
    setSearch('')
    setRole('all')
    setStatus('all')
  }

  const handleSubmit = (values) => {
    if (editing) {
      updateUser(editing.id, values)
      toast.success('User updated', `${values.name}’s account and role have been saved.`)
    } else {
      addUser({ ...values, id: `USR-${String(Date.now()).slice(-3)}` })
      toast.success('User added', `${values.name} has been invited as ${values.role}.`)
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteUser(deleting.id)
    toast.success('User removed', `${deleting.name} no longer has access to SmartAttend.`)
    setDeleting(null)
  }

  const handleExport = () => {
    const rows = filtered.map((user) => ({
      Name: user.name,
      Email: user.email,
      Role: user.role,
      Department: user.department,
      Status: user.status,
      'Last active': user.lastActive,
      Joined: user.joined,
    }))
    const done = exportToCSV('smartattend-users.csv', rows)
    if (done) toast.success('Export ready', `${rows.length} user accounts were exported.`)
    else toast.warning('Nothing to export', 'No users match the current filters.')
  }

  return (
    <div>
      <PageHeader
        title="User Management"
        description="Manage administrators, teachers and attendance officers, and control access to the platform."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'User Management' }]}
        icon={UsersIcon}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              Add user
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {roleCards.map((card) => {
          const count = users.filter((user) => user.role === card.role).length
          const info = rolePermissions.find((item) => item.role === card.role)
          const active = role === card.role
          return (
            <button
              key={card.role}
              type="button"
              onClick={() => setRole(active ? 'all' : card.role)}
              className={cn(
                'card flex items-start gap-3 p-4 text-left transition hover:shadow-lift',
                active && 'border-primary-300 ring-1 ring-primary-200',
              )}
            >
              <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', card.classes)}>
                <card.icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-ink">{card.role}</span>
                  <span className="text-[18px] font-bold leading-none text-ink">{count}</span>
                </span>
                <span className="mt-1 block text-[10.5px] leading-relaxed text-muted">{info?.description}</span>
              </span>
            </button>
          )
        })}
      </div>

      <Card className="mb-4 p-3.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email or department…"
            className="flex-1"
          />
          <div className="flex flex-wrap gap-2.5">
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="select h-10 w-[170px] text-[12.5px]"
              aria-label="Filter by role"
            >
              <option value="all">All roles</option>
              {USER_ROLES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="select h-10 w-[140px] text-[12.5px]"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={resetFilters}
              disabled={!hasFilters}
              className="h-10"
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="section-title">System users</h2>
            <p className="section-subtitle">Accounts with access to the attendance platform</p>
          </div>
          <Badge variant="neutral">{filtered.length} users</Badge>
        </div>

        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No users found"
            description="No user accounts match the selected role, status or search term."
            action={
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table min-w-[900px]">
              <thead>
                <tr>
                  <th className="th pl-5 sm:pl-6">User</th>
                  <th className="th">Role</th>
                  <th className="th">Department</th>
                  <th className="th">Status</th>
                  <th className="th">Last active</th>
                  <th className="th">Joined</th>
                  <th className="th pr-5 text-right sm:pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((user) => {
                  const meta = roleMeta[user.role] || roleMeta.Teacher
                  return (
                    <tr key={user.id} className="transition hover:bg-slate-50/60">
                      <td className="td pl-5 sm:pl-6">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={user.name} size="md" online={user.status === 'Active'} />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-ink">{user.name}</p>
                            <p className="mt-0.5 truncate text-[10.5px] text-muted">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="td">
                        <Badge variant={meta.variant} icon={meta.icon}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="td text-[12px]">{user.department}</td>
                      <td className="td">
                        <Badge variant={user.status === 'Active' ? 'success' : 'neutral'} dot>
                          {user.status}
                        </Badge>
                      </td>
                      <td className="td text-[12px]">{user.lastActive}</td>
                      <td className="td text-[12px]">{formatDate(user.joined)}</td>
                      <td className="td pr-5 sm:pr-6">
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(user)
                              setFormOpen(true)
                            }}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Edit user"
                            aria-label={`Edit ${user.name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(user)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-danger"
                            title="Remove user"
                            aria-label={`Remove ${user.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && visible.length > 0 && (
          <div className="border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              label="users"
            />
          </div>
        )}
      </Card>

      <UserFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        user={editing}
        onSubmit={handleSubmit}
        existingEmails={users.map((user) => user.email.toLowerCase())}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Remove system user?"
        description={
          deleting
            ? `${deleting.name} (${deleting.email}) will lose access immediately. Attendance records they created will be preserved.`
            : ''
        }
        confirmLabel="Remove user"
      />
    </div>
  )
}
