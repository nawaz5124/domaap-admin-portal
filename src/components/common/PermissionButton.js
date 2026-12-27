// ===================================================================
// PermissionButton.js: a normal button that respects the user's role
// -------------------------------------------------------------------
// Usage: <PermissionButton action="deleteDonor" onClick={handleDelete}>
//          Delete
//        </PermissionButton>
// Allowed     -> behaves exactly like a normal <button>
// Not allowed -> greyed out, and a click shows the "Ask an Owner" message
// ===================================================================

import { usePermission } from '@/context/CurrentUserContext';
import { NO_PERMISSION_MESSAGE } from '@/utils/permissions';

const GREYED_OUT_STYLE = {
  opacity: 0.45,
  filter: 'grayscale(1)',
  cursor: 'not-allowed',
};

export default function PermissionButton({ action, children, ...buttonProps }) {
  const isAllowed = usePermission(action);

  if (isAllowed) {
    return <button {...buttonProps}>{children}</button>;
  }

  const showNoPermission = (event) => {
    event.preventDefault();
    event.stopPropagation();
    window.alert(NO_PERMISSION_MESSAGE);
  };

  return (
    <button
      {...buttonProps}
      type="button"
      disabled={false}
      aria-disabled="true"
      title={NO_PERMISSION_MESSAGE}
      style={{ ...buttonProps.style, ...GREYED_OUT_STYLE }}
      onClick={showNoPermission}
    >
      {children}
    </button>
  );
}