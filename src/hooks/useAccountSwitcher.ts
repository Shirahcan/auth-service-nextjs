import { useAccountSwitcherContext } from '../components/AccountSwitcherProvider';

/**
 * Hook to access account switcher methods
 * Returns methods for switching accounts, adding accounts, managing account, updating avatar, and logging out
 */
export function useAccountSwitcher() {
  const {
    switchAccount,
    addAccount,
    manageAccount,
    updateAvatar,
    logoutAccount,
    logoutAll,
    refresh,
  } = useAccountSwitcherContext();

  return {
    switchAccount,
    addAccount,
    manageAccount,
    updateAvatar,
    logoutAccount,
    logoutAll,
    refresh,
  };
}
