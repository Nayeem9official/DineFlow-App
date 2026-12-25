import { X, Check } from 'lucide-react';
import { StaffMember } from '../../types/dineflow';

interface StaffSwitchModalProps {
  open: boolean;
  staff: StaffMember[];
  activeStaffId: string;
  onSelect: (staffId: string) => void;
  onClose: () => void;
}

export function StaffSwitchModal({
  open,
  staff,
  activeStaffId,
  onSelect,
  onClose,
}: StaffSwitchModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--df-text)]">Switch staff account</h2>
            <p className="text-xs text-[var(--df-muted)] mt-1">
              Local workspace mode is active. Choose a staff profile to operate as.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
            aria-label="Close staff switcher"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {staff.map((member) => {
            const isActive = member.id === activeStaffId;
            return (
              <button
                key={member.id}
                type="button"
                disabled={!member.active}
                onClick={() => {
                  onSelect(member.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors disabled:opacity-45 ${
                  isActive
                    ? 'border-[var(--df-accent)] bg-[var(--df-accent-soft)]'
                    : 'border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)]'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-[var(--df-surface-2)] text-[var(--df-text)] text-xs font-bold flex items-center justify-center shrink-0">
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[var(--df-text)] truncate">{member.name}</div>
                  <div className="text-xs text-[var(--df-muted)] truncate">
                    {member.role} · {member.email}
                  </div>
                </div>
                {isActive && <Check className="w-4 h-4 text-[var(--df-accent)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
