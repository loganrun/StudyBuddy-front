// A link's status in plain words.
const LABELS = {
  assigned: 'Not invited yet',
  invited: 'Invited',
  awaiting_parent: 'Waiting for parent',
  active: 'Active',
  declined: 'Declined',
  expired: 'Expired',
  revoked: 'Ended',
};

export const statusLabel = (status) => LABELS[status] || status;
