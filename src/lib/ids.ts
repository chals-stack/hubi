export const TOGODEV_ID = "c1000000-0000-4000-8000-000000000001";

export const DEMO_PEOPLE = [
  {
    email: "admin@hubi.tg",
    name: "Ama Mensah",
    role: "admin" as const,
    roleLabel: "Admin Institut",
    communityId: null as string | null,
  },
  {
    email: "responsable@hubi.tg",
    name: "Kodjo Afanou",
    role: "responsable" as const,
    roleLabel: "Responsable communauté",
    communityId: TOGODEV_ID,
  },
  {
    email: "visiteur@hubi.tg",
    name: "Awa Lawson",
    role: "visiteur" as const,
    roleLabel: "Visiteur public",
    communityId: null as string | null,
  },
];
