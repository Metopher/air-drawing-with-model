import { useEffect, useState } from "react";
import { UserContext } from "../hooks/useUser";
import { api } from "../lib/api";

export default function UserProvider({ children }) {
  const [user, setUser] = useState(null);

  // Ask the server who is signed in when the app opens.
  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null));
  }, []);

  return <UserContext.Provider value={{ user, setUser }}>{children}</UserContext.Provider>;
}
