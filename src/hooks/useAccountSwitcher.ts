import { useAccountSwitcherContext } from '../components/AccountSwitcherProvider';

/**
 * Hook to access account switcher methods
 * Returns methods for switching accounts, adding accounts, and logging out
 */
export function useAccountSwitcher() {
  const {
    switchAccount,
    addAccount,
    logoutAccount,
    logoutAll,
    refresh,
  } = useAccountSwitcherContext();

  return {
    switchAccount,
    addAccount,
    logoutAccount,
    logoutAll,
    refresh,
  };
}
