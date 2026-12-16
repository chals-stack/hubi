export type Role = "admin" | "responsable" | "visiteur";

export type Viewer = {
  id: string;
  name: string;
  email: string;
  role: Role;
  communityId: string | null;
};

export function isRole(value: string | null | undefined): value is Role {
  return value === "admin" || value === "responsable" || value === "visiteur";
}

export function roleLabel(role: Role) {
  if (role === "admin") return "Admin Institut";
  if (role === "responsable") return "Responsable communauté";
  return "Visiteur public";
}
