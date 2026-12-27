// ===================================================================
// CurrentUserContext.js: the signed-in user, shared with every page
// -------------------------------------------------------------------
// Layout.js loads the user once and passes it in here.
// Usage: const canDelete = usePermission('deleteDonor');
// ===================================================================

import { createContext, useContext } from 'react';
import { canDo } from '@/utils/permissions';

const CurrentUserContext = createContext(null);

export function CurrentUserProvider({ user, children }) {
  return (
    <CurrentUserContext.Provider value={user}>
      {children}
    </CurrentUserContext.Provider>
  );
}

// The signed-in user, or null if it is not loaded yet
export function useCurrentUser() {
  return useContext(CurrentUserContext);
}

// true or false: may the signed-in user do this action?
export function usePermission(action) {
  const currentUser = useCurrentUser();
  return canDo(currentUser?.role, action);
}