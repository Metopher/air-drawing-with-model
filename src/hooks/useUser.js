import { createContext, useContext } from "react";

// Shares the signed-in user with every page. Filled in by <UserProvider>.
export const UserContext = createContext(null);

/** Returns { user, setUser }. `user` is null when nobody is signed in. */
export const useUser = () => useContext(UserContext);
