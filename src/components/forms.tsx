"use client";

import { useActionState } from "react";
import type { FormState, LineOption, PersonOption, RoleOption } from "@/lib/types";
import { updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveLine } from "@/server/line-actions";
import { savePin } from "@/server/pin-actions";

const empty: FormState = { error: "" };

function ErrorLine({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="banner banner-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(login, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <input type="hidden" name="next" value={nextPath} />
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <label className="field">
        <span>Name</span>
        <input name="name" autoComplete="name" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Opening the desk…" : "Create a member desk"}
      </button>
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <label className="field">
        <span>Name</span>
        <input name="name" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" required />
      </label>
      <label className="field">
        <span>Subject</span>
        <input name="subject" required />
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" required minLength={12} />
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Send to the studio"}
      </button>
    </form>
  );
}

export function ProfileForm({
  initial,
}: {
  initial: { name: string; email: string; phone: string; address: string };
}) {
  const [state, action, pending] = useActionState(updateProfile, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <label className="field">
        <span>Name</span>
        <input name="name" defaultValue={initial.name} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" defaultValue={initial.email} required />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" defaultValue={initial.phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" defaultValue={initial.address} />
      </label>
      <label className="field">
        <span>New password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} />
      </label>
      <p className="muted small">Leave the password blank to keep the current one.</p>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function LineForm({
  returnTo,
  initial,
}: {
  returnTo: "/lines" | "/admin/lines";
  initial?: { id: string; text: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(saveLine, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <label className="field">
        <span>The line</span>
        <textarea name="text" defaultValue={initial?.text} required maxLength={160} rows={3} />
      </label>
      <p className="muted small">One short sentence in your own words. The desk does not draft it for you.</p>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={initial?.published ?? true} />
        <span>Published on the member shelf</span>
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Saving…" : initial ? "Save line" : "Add line"}
      </button>
    </form>
  );
}

export function PinForm({
  returnTo,
  lines,
  people,
  canAssign,
  initial,
  defaultDay,
  defaultLineId,
}: {
  returnTo: "/pins" | "/admin/pins";
  lines: LineOption[];
  people: PersonOption[];
  canAssign: boolean;
  initial?: { id: string; lineId: string; pinnedOn: string; note: string; userId: string };
  defaultDay: string;
  defaultLineId?: string;
}) {
  const [state, action, pending] = useActionState(savePin, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      {canAssign ? (
        <label className="field">
          <span>Member</span>
          <select name="userId" defaultValue={initial?.userId || people[0]?.id || ""} required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.email}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Line</span>
        <select name="lineId" defaultValue={initial?.lineId || defaultLineId || lines[0]?.id || ""} required>
          {lines.map((line) => (
            <option key={line.id} value={line.id}>
              {line.published ? "" : "(unpublished) "}
              {line.text}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Day</span>
        <input name="pinnedOn" type="date" defaultValue={initial?.pinnedOn || defaultDay} required />
      </label>
      <label className="field">
        <span>Note</span>
        <input name="note" defaultValue={initial?.note || ""} maxLength={400} />
      </label>
      <p className="muted small">A second pin on the same day replaces the first and still counts as one day.</p>
      <button className="btn btn-pin" type="submit" disabled={pending}>
        {pending ? "Pinning…" : initial ? "Save pin" : "Pin this day"}
      </button>
    </form>
  );
}

export function UserForm({
  roles,
  canEditRole,
  userRoleId,
  initial,
}: {
  roles: RoleOption[];
  canEditRole: boolean;
  userRoleId: string;
  initial?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnPin: boolean;
  };
}) {
  const [state, action, pending] = useActionState(saveUser, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" defaultValue={initial?.name} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" defaultValue={initial?.email} required />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" defaultValue={initial?.phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" defaultValue={initial?.address} />
      </label>
      {canEditRole ? (
        <label className="field">
          <span>Role</span>
          <select name="roleId" defaultValue={initial?.roleId || userRoleId} required>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <input type="hidden" name="roleId" value={initial?.roleId || userRoleId} />
          <p className="muted small">Staff accounts cannot edit roles. New people join as members.</p>
        </>
      )}
      <label className="field">
        <span>{initial ? "New password" : "Password"}</span>
        <input name="password" type="password" autoComplete="new-password" minLength={initial ? undefined : 8} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={initial?.active ?? true} />
        <span>Active</span>
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnPin" defaultChecked={initial?.notifyOnPin ?? true} />
        <span>Notice when the filed count changes</span>
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  initial,
}: {
  initial?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, empty);
  return (
    <form action={action} className="paper">
      <ErrorLine error={state.error} />
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <label className="field">
        <span>Title</span>
        <input name="title" defaultValue={initial?.title} required />
      </label>
      <label className="field">
        <span>Slug</span>
        <input name="slug" defaultValue={initial?.slug} />
      </label>
      <label className="field">
        <span>Excerpt</span>
        <textarea name="excerpt" defaultValue={initial?.excerpt} required />
      </label>
      <label className="field">
        <span>Author</span>
        <input name="authorName" defaultValue={initial?.authorName} />
      </label>
      <label className="field">
        <span>Post</span>
        <textarea name="content" defaultValue={initial?.content} required style={{ minHeight: "16rem" }} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={initial?.published ?? false} />
        <span>Published</span>
      </label>
      <button className="btn btn-coral" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
