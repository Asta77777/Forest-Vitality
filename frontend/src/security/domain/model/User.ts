// security/domain/model/User.ts
import type { UserRole } from "./UserRole";

export interface User {
  id: string;
  email?: string;
  name?: string;
  role: UserRole;
}
