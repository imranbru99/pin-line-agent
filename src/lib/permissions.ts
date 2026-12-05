export const PERMISSIONS = [
  {
    key: "lines.read",
    name: "Read the board",
    description: "View published and unpublished lines.",
  },
  {
    key: "lines.write",
    name: "Add and edit lines",
    description: "Write a short line in the house's own words. Staff may add lines.",
  },
  {
    key: "pins.read.own",
    name: "Read own pins",
    description: "View the signed-in member's pins and filed week count.",
  },
  {
    key: "pins.write.own",
    name: "Pin own days",
    description: "Pin one line to a calendar day. A second pin on that day replaces the first.",
  },
  {
    key: "pins.read.all",
    name: "Read every pin",
    description: "View pins and week counts for every person on this install.",
  },
  {
    key: "pins.write.all",
    name: "Edit every pin",
    description: "Add, replace, and remove pins for any member.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Staff cannot edit roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admins only. Staff cannot delete users.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot edit roles.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the PIN_COUNT queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due PIN_COUNT jobs and enqueue a member week.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the pinEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.pins",
    name: "Export every board",
    description: "Download a CSV of every person's pins, lines, and week counts.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["pins.read.own", "pins.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
