import { useState } from 'react'
import {
  Bell,
  Camera,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Monitor,
  ScanFace,
  Settings as SettingsIcon,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { currentUser } from '../data/mockData'
import { cn } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Toggle from '../components/ui/Toggle'
import { Input, Select, Textarea } from '../components/ui/Input'
import { Card, CardBody, CardHeader } from '../components/ui/Card'

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserRound, description: 'Personal details' },
  { id: 'security', label: 'Account & Security', icon: ShieldCheck, description: 'Password and sessions' },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal, description: 'Language and layout' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Alerts and digests' },
  { id: 'recognition', label: 'Recognition', icon: ScanFace, description: 'System configuration' },
]

function PasswordField({ label, value, onChange, error, hint }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn('input pr-10', error && 'input-error')}
          autoComplete="new-password"
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 transition hover:text-slate-600"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

function SectionCard({ title, subtitle, children, footer, action }) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      <CardBody className="pt-0">{children}</CardBody>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5 sm:px-6">
          {footer}
        </div>
      )}
    </Card>
  )
}

export default function Settings() {
  const { toast } = useApp()
  const [tab, setTab] = useState('profile')

  const [profile, setProfile] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: currentUser.phone,
    department: currentUser.department,
    title: 'Associate Professor',
    bio: 'Faculty member in the Department of Computing. Teaching data structures, artificial intelligence and software engineering.',
  })
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [security, setSecurity] = useState({ twoFactor: true })
  const [preferences, setPreferences] = useState({
    theme: 'light',
    language: 'English (US)',
    timezone: 'UTC+01:00 — Central European Time',
    dateFormat: 'MMM D, YYYY',
    pageSize: '10',
    compactSidebar: false,
    reduceMotion: false,
  })
  const [notifications, setNotifications] = useState({
    email: true,
    lowAttendance: true,
    faceRegistration: true,
    sessionReminder: true,
    weeklyDigest: false,
    smsCritical: false,
  })
  const [system, setSystem] = useState({
    threshold: 0.75,
    autoMark: true,
    liveness: true,
    lateAfter: '15',
    retention: '1 year',
  })

  const save = (section = 'Settings') => {
    toast.success(`${section} saved`, 'Your changes have been applied to this prototype workspace.')
  }

  const updateProfile = (field) => (event) => {
    setProfile((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const savePassword = () => {
    const errors = {}
    if (!passwords.current) errors.current = 'Enter your current password.'
    if (!passwords.next) errors.next = 'Enter a new password.'
    else if (passwords.next.length < 8) errors.next = 'Use at least 8 characters.'
    if (passwords.next !== passwords.confirm) errors.confirm = 'Passwords do not match.'
    setPasswordErrors(errors)
    if (Object.keys(errors).length > 0) return
    setPasswords({ current: '', next: '', confirm: '' })
    toast.success('Password updated', 'Your password was changed successfully.')
  }

  const signOutOthers = () => {
    toast.info('Sessions ended', 'All other active sessions have been signed out.')
  }

  const toggleNotification = (key) => (value) => {
    setNotifications((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your account, personalise the workspace and configure the recognition service."
        breadcrumb={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Settings' }]}
        icon={SettingsIcon}
        actions={
          <Button icon={Check} onClick={() => save('Settings')}>
            Save changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <Card className="h-fit p-2 lg:sticky lg:top-20">
          <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Settings sections">
            {tabs.map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition lg:w-full',
                    active ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-ink',
                  )}
                >
                  <item.icon size={16} className={active ? 'text-primary-600' : 'text-slate-400'} />
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-medium">{item.label}</span>
                    <span className="hidden text-[10px] text-slate-400 lg:block">{item.description}</span>
                  </span>
                </button>
              )
            })}
          </nav>
        </Card>

        <div className="space-y-5">
          {tab === 'profile' && (
            <>
              <SectionCard
                title="Profile information"
                subtitle="This information appears on attendance reports and audit logs."
                footer={
                  <>
                    <Button variant="secondary" onClick={() => setProfile({
                      name: currentUser.name,
                      email: currentUser.email,
                      phone: currentUser.phone,
                      department: currentUser.department,
                      title: 'Associate Professor',
                      bio: 'Faculty member in the Department of Computing. Teaching data structures, artificial intelligence and software engineering.',
                    })}>
                      Reset
                    </Button>
                    <Button icon={Check} onClick={() => save('Profile')}>
                      Save profile
                    </Button>
                  </>
                }
              >
                <div className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
                  <Avatar name={profile.name} size="2xl" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-ink">{profile.name}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">{profile.title} · {profile.department}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge variant="primary">Administrator</Badge>
                      <Badge variant="outline">Account active</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Camera}
                      onClick={() => toast.info('Photo upload', 'Profile photo uploads are disabled in this prototype.')}
                    >
                      Change photo
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label="Full name" value={profile.name} onChange={updateProfile('name')} />
                  <Input label="Email address" type="email" value={profile.email} onChange={updateProfile('email')} />
                  <Input label="Phone number" value={profile.phone} onChange={updateProfile('phone')} />
                  <Select
                    label="Department"
                    value={profile.department}
                    onChange={updateProfile('department')}
                  >
                    <option>Faculty of Computing</option>
                    <option>Faculty of Engineering</option>
                    <option>Faculty of Science</option>
                    <option>Information Systems</option>
                    <option>Mathematics & Data</option>
                  </Select>
                  <Input label="Job title" value={profile.title} onChange={updateProfile('title')} />
                  <Input label="Staff ID" value="STF-2019-014" disabled readOnly />
                </div>

                <div className="mt-4">
                  <Textarea label="Short biography" rows={3} value={profile.bio} onChange={updateProfile('bio')} />
                </div>
              </SectionCard>

              <SectionCard
                title="Workspace role"
                subtitle="Roles determine which modules and actions are available."
                action={<Badge variant="primary">Administrator</Badge>}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { role: 'Administrator', detail: 'Full platform access', active: true },
                    { role: 'Teacher', detail: 'Course-level access', active: false },
                    { role: 'Attendance Officer', detail: 'Recognition stations', active: false },
                  ].map((item) => (
                    <div
                      key={item.role}
                      className={cn(
                        'rounded-lg border p-3',
                        item.active ? 'border-primary-200 bg-primary-50/60' : 'border-slate-200 bg-white',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[12px] font-semibold text-ink">{item.role}</p>
                        {item.active && <Check size={14} className="text-primary-600" />}
                      </div>
                      <p className="mt-1 text-[10.5px] text-muted">{item.detail}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
                  Role changes are managed from User Management and are recorded in the audit log.
                </p>
              </SectionCard>
            </>
          )}

          {tab === 'security' && (
            <>
              <SectionCard
                title="Change password"
                subtitle="Use at least 8 characters with a mix of letters, numbers and symbols."
                footer={
                  <Button icon={KeyRound} onClick={savePassword}>
                    Update password
                  </Button>
                }
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2 sm:max-w-sm">
                    <PasswordField
                      label="Current password"
                      value={passwords.current}
                      onChange={(value) => setPasswords((prev) => ({ ...prev, current: value }))}
                      error={passwordErrors.current}
                    />
                  </div>
                  <PasswordField
                    label="New password"
                    value={passwords.next}
                    onChange={(value) => setPasswords((prev) => ({ ...prev, next: value }))}
                    error={passwordErrors.next}
                    hint="Minimum 8 characters."
                  />
                  <PasswordField
                    label="Confirm new password"
                    value={passwords.confirm}
                    onChange={(value) => setPasswords((prev) => ({ ...prev, confirm: value }))}
                    error={passwordErrors.confirm}
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={cn(
                        'h-1 flex-1 rounded-full',
                        passwords.next.length >= bar * 3
                          ? bar <= 2
                            ? 'bg-warning'
                            : 'bg-success'
                          : 'bg-slate-200',
                      )}
                    />
                  ))}
                  <span className="w-16 text-right text-[10px] text-muted">
                    {passwords.next.length === 0
                      ? '—'
                      : passwords.next.length < 8
                        ? 'Weak'
                        : passwords.next.length < 12
                          ? 'Good'
                          : 'Strong'}
                  </span>
                </div>
              </SectionCard>

              <SectionCard
                title="Two-factor authentication"
                subtitle="Add an extra layer of protection to your administrator account."
                action={<Badge variant={security.twoFactor ? 'success' : 'warning'} dot>{security.twoFactor ? 'Enabled' : 'Disabled'}</Badge>}
                footer={<Button icon={Check} onClick={() => save('Security')}>Save security settings</Button>}
              >
                <Toggle
                  label="Authenticator app"
                  description="Require a 6-digit code from your authenticator app when signing in."
                  checked={security.twoFactor}
                  onChange={(value) => setSecurity((prev) => ({ ...prev, twoFactor: value }))}
                />
                <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3">
                  <div>
                    <p className="text-[11.5px] font-medium text-slate-700">Recovery codes</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">8 unused recovery codes · generated 3 months ago</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toast.success('Recovery codes', 'New recovery codes were generated and downloaded.')}
                  >
                    Regenerate
                  </Button>
                </div>
              </SectionCard>

              <SectionCard
                title="Active sessions"
                subtitle="Devices currently signed in to your account."
                action={
                  <Button variant="ghost" size="sm" onClick={signOutOthers}>
                    Sign out other sessions
                  </Button>
                }
              >
                <div className="divide-y divide-slate-100">
                  {[
                    { icon: Monitor, device: 'Windows · Chrome', location: 'University Office · 192.168.1.24', time: 'Active now', current: true },
                    { icon: Smartphone, device: 'iPhone 15 · Safari', location: 'Campus Library · 10.0.4.18', time: '2 hours ago', current: false },
                    { icon: Laptop, device: 'MacBook Air · Firefox', location: 'Home network · 82.14.22.9', time: 'Yesterday', current: false },
                  ].map((session) => (
                    <div key={session.device} className="flex items-center gap-3 py-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                        <session.icon size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium text-ink">{session.device}</p>
                        <p className="mt-0.5 text-[10.5px] text-muted">{session.location}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10.5px] text-slate-500">{session.time}</p>
                        {session.current ? (
                          <Badge variant="success" className="mt-1 px-1.5 py-0 text-[9px]">
                            This device
                          </Badge>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toast.info('Session ended', `${session.device} has been signed out.`)}
                            className="mt-1 text-[10px] font-medium text-danger hover:underline"
                          >
                            Sign out
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {tab === 'preferences' && (
            <>
              <SectionCard
                title="Appearance"
                subtitle="Choose how SmartAttend looks on this device."
                footer={<Button icon={Check} onClick={() => save('Preferences')}>Save preferences</Button>}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { id: 'light', label: 'Light', description: 'Default workspace', disabled: false },
                    { id: 'dark', label: 'Dark', description: 'Coming soon', disabled: true },
                    { id: 'system', label: 'System', description: 'Coming soon', disabled: true },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      disabled={theme.disabled}
                      onClick={() => setPreferences((prev) => ({ ...prev, theme: theme.id }))}
                      className={cn(
                        'rounded-xl border p-3 text-left transition',
                        preferences.theme === theme.id
                          ? 'border-primary-300 bg-primary-50/60 ring-1 ring-primary-200'
                          : 'border-slate-200 bg-white hover:border-slate-300',
                        theme.disabled && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <div
                        className={cn(
                          'mb-2 h-12 rounded-lg border',
                          theme.id === 'light'
                            ? 'border-slate-200 bg-slate-50'
                            : theme.id === 'dark'
                              ? 'border-slate-700 bg-slate-900'
                              : 'border-slate-300 bg-gradient-to-r from-slate-50 to-slate-800',
                        )}
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-ink">{theme.label}</span>
                        {preferences.theme === theme.id && <Check size={14} className="text-primary-600" />}
                      </div>
                      <p className="mt-0.5 text-[10px] text-muted">{theme.description}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    label="Language"
                    value={preferences.language}
                    onChange={(event) => setPreferences((prev) => ({ ...prev, language: event.target.value }))}
                  >
                    <option>English (US)</option>
                    <option>English (UK)</option>
                    <option>Français</option>
                    <option>العربية</option>
                  </Select>
                  <Select
                    label="Timezone"
                    value={preferences.timezone}
                    onChange={(event) => setPreferences((prev) => ({ ...prev, timezone: event.target.value }))}
                  >
                    <option>UTC+01:00 — Central European Time</option>
                    <option>UTC+00:00 — Greenwich Mean Time</option>
                    <option>UTC+03:00 — East Africa Time</option>
                    <option>UTC-05:00 — Eastern Standard Time</option>
                  </Select>
                  <Select
                    label="Date format"
                    value={preferences.dateFormat}
                    onChange={(event) => setPreferences((prev) => ({ ...prev, dateFormat: event.target.value }))}
                  >
                    <option>MMM D, YYYY</option>
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </Select>
                  <Select
                    label="Rows per page"
                    value={preferences.pageSize}
                    onChange={(event) => setPreferences((prev) => ({ ...prev, pageSize: event.target.value }))}
                  >
                    <option value="10">10 rows</option>
                    <option value="25">25 rows</option>
                    <option value="50">50 rows</option>
                  </Select>
                </div>
              </SectionCard>

              <SectionCard
                title="Interface preferences"
                subtitle="Fine-tune the workspace for your workflow."
                footer={<Button icon={Check} onClick={() => save('Preferences')}>Save preferences</Button>}
              >
                <div className="space-y-4">
                  <Toggle
                    label="Compact sidebar"
                    description="Reduce navigation width to show more content on smaller screens."
                    checked={preferences.compactSidebar}
                    onChange={(value) => setPreferences((prev) => ({ ...prev, compactSidebar: value }))}
                  />
                  <div className="h-px bg-slate-100" />
                  <Toggle
                    label="Reduce motion"
                    description="Minimise transitions and animated charts across the application."
                    checked={preferences.reduceMotion}
                    onChange={(value) => setPreferences((prev) => ({ ...prev, reduceMotion: value }))}
                  />
                </div>
              </SectionCard>
            </>
          )}

          {tab === 'notifications' && (
            <SectionCard
              title="Notification preferences"
              subtitle="Choose which events should trigger an alert for your account."
              action={<Badge variant="primary">Administrator</Badge>}
              footer={<Button icon={Check} onClick={() => save('Notification preferences')}>Save preferences</Button>}
            >
              <div className="mb-4">
                <Input
                  label="Notification email"
                  type="email"
                  value={profile.email}
                  onChange={updateProfile('email')}
                  hint="Alerts are sent to this address."
                />
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { key: 'email', label: 'Email notifications', description: 'Receive important account and system alerts by email.' },
                  { key: 'lowAttendance', label: 'Low attendance alerts', description: 'Notify me when a student drops below the 75% threshold.' },
                  { key: 'faceRegistration', label: 'Face registration events', description: 'Notify me when a student completes or updates face enrolment.' },
                  { key: 'sessionReminder', label: 'Session reminders', description: 'Send a reminder 30 minutes before a scheduled class session.' },
                  { key: 'weeklyDigest', label: 'Weekly attendance digest', description: 'Receive a weekly summary every Monday at 8:00 AM.' },
                  { key: 'smsCritical', label: 'Critical SMS alerts', description: 'Send an SMS for recognition service outages or security events.' },
                ].map((item) => (
                  <div key={item.key} className="py-3.5 first:pt-0 last:pb-0">
                    <Toggle
                      label={item.label}
                      description={item.description}
                      checked={notifications[item.key]}
                      onChange={toggleNotification(item.key)}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === 'recognition' && (
            <>
              <SectionCard
                title="Recognition service"
                subtitle="ArcFace v2.4 · 512-dimensional embeddings · liveness detection"
                action={<Badge variant="success" dot>Online</Badge>}
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Model', value: 'ArcFace v2.4' },
                    { label: 'Embedding size', value: '512-d' },
                    { label: 'Avg. latency', value: '184 ms' },
                    { label: 'Registered faces', value: '1,074' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                      <p className="text-[9.5px] font-medium uppercase tracking-wider text-slate-400">{item.label}</p>
                      <p className="mt-1 text-[12px] font-semibold text-slate-700">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-primary-100 bg-primary-50/60 px-3 py-2.5 text-[10.5px] leading-relaxed text-primary-800/80">
                  <Sparkles size={13} className="mt-0.5 shrink-0 text-primary-600" />
                  The recognition engine is simulated in this frontend prototype. Settings below illustrate the
                  production configuration surface.
                </div>
              </SectionCard>

              <SectionCard
                title="Matching configuration"
                subtitle="Tune recognition sensitivity and automatic attendance behaviour."
                footer={<Button icon={Check} onClick={() => save('Recognition settings')}>Save configuration</Button>}
              >
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[12px] font-medium text-ink">Similarity threshold</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">Higher values reduce false positives but may reject valid faces.</p>
                    </div>
                    <span className="rounded-md bg-primary-50 px-2 py-1 font-mono text-[12px] font-semibold text-primary-700">
                      {Number(system.threshold).toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="0.95"
                    step="0.01"
                    value={system.threshold}
                    onChange={(event) => setSystem((prev) => ({ ...prev, threshold: event.target.value }))}
                    className="mt-3 w-full accent-primary-600"
                    aria-label="Similarity threshold"
                  />
                  <div className="mt-1 flex justify-between text-[9.5px] text-slate-400">
                    <span>0.60 · Lenient</span>
                    <span>0.75 · Recommended</span>
                    <span>0.95 · Strict</span>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <Toggle
                    label="Automatically mark attendance"
                    description="Confirm a recognised student without requiring teacher approval."
                    checked={system.autoMark}
                    onChange={(value) => setSystem((prev) => ({ ...prev, autoMark: value }))}
                  />
                  <div className="h-px bg-slate-100" />
                  <Toggle
                    label="Liveness detection"
                    description="Reject photos, screens and masks presented to the camera."
                    checked={system.liveness}
                    onChange={(value) => setSystem((prev) => ({ ...prev, liveness: value }))}
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    label="Late arrival threshold"
                    value={system.lateAfter}
                    onChange={(event) => setSystem((prev) => ({ ...prev, lateAfter: event.target.value }))}
                    hint="Minutes after the session start time."
                  >
                    <option value="10">10 minutes</option>
                    <option value="15">15 minutes</option>
                    <option value="20">20 minutes</option>
                    <option value="30">30 minutes</option>
                  </Select>
                  <Select
                    label="Embedding retention"
                    value={system.retention}
                    onChange={(event) => setSystem((prev) => ({ ...prev, retention: event.target.value }))}
                    hint="Retention applies after a student graduates."
                  >
                    <option>6 months</option>
                    <option>1 year</option>
                    <option>2 years</option>
                    <option>Indefinite</option>
                  </Select>
                </div>
              </SectionCard>

              <SectionCard
                title="Data maintenance"
                subtitle="Administrative actions for the facial embedding store."
              >
                <div className="space-y-3">
                  <div className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[11.5px] font-medium text-slate-700">Recalculate embeddings</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">Re-run feature extraction for all registered students.</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toast.info('Recalculation queued', 'Embedding recalculation is disabled in this prototype.')}
                    >
                      Start recalculation
                    </Button>
                  </div>
                  <div className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[11.5px] font-medium text-red-800">Delete all face embeddings</p>
                      <p className="mt-0.5 text-[10.5px] text-red-600/80">Irreversible. Students will need to re-register their faces.</p>
                    </div>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => toast.warning('Action blocked', 'Bulk deletion is disabled in the frontend prototype.')}
                    >
                      Delete embeddings
                    </Button>
                  </div>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
