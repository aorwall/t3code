import {
  SecretProviderId,
  SecretProviderKind,
  SecretRequestError,
  ThreadId,
  TurnItemId,
} from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import {
  secretRequestAnswerInput,
  secretRequestDisplay,
  secretRequestFailureMessage,
  secretRequestLink,
  secretRequestPrivacyNote,
  secretRequestSources,
} from "./secretRequest.ts";

describe("secretRequestDisplay", () => {
  it("never offers the form for a request inherited from another thread", () => {
    expect(secretRequestDisplay({ secretStatus: "pending" }, "inherited")).toEqual({
      kind: "pending-elsewhere",
      label: "Waiting for an answer in the original thread",
    });
    expect(secretRequestDisplay({ secretStatus: "saved" }, "inherited")).toMatchObject({
      outcome: "saved",
    });
  });
});

describe("secretRequestAnswerInput", () => {
  const single = { id: "item", threadId: "thread", label: "Token" } as const;
  const login = {
    ...single,
    delivery: "file",
    fields: [
      { name: "email", label: "Email", secret: false },
      { name: "password", label: "Password" },
    ],
  } as const;
  const ids = { threadId: "thread", turnItemId: "item" };

  it("answers a single request with its trimmed secret", () => {
    expect(
      secretRequestAnswerInput(single as never, { type: "save", values: { "": " t " } }),
    ).toEqual({ ...ids, answer: { type: "save", secret: "t" } });
    expect(secretRequestAnswerInput(single as never, { type: "save", values: { "": " " } })).toBe(
      null,
    );
  });

  // Fork: a Moatless task request answers with a lifetime or saves to the user's secrets.
  it("answers a task request with its lifetime, or saves to the user's secrets", () => {
    const task = { ...single, storage: { key: "K", scope: "task", kind: "env" } } as const;
    const values = { "": "k" };
    const save = (item: object, extra: object = {}) =>
      secretRequestAnswerInput(item as never, { type: "save", values, ...extra });
    expect(save(task)).toEqual({ ...ids, answer: { type: "save", secret: "k", lifetime: "turn" } });
    expect(save({ ...task, storage: { ...task.storage, lifetime: "task" } }, {})).toEqual({
      ...ids,
      answer: { type: "save", secret: "k", lifetime: "task" },
    });
    expect(save(task, { lifetime: "once" })).toEqual({
      ...ids,
      answer: { type: "save", secret: "k", lifetime: "once" },
    });
    expect(save(task, { lifetime: "once", saveToUserSecrets: true })).toEqual({
      ...ids,
      answer: { type: "save", secret: "k", saveToUserSecrets: true },
    });
    // No lifetime or checkbox for the other scopes, nor without `storage`.
    const user = { ...single, storage: { key: "K", scope: "user", kind: "env" } };
    expect(save(user, { lifetime: "once", saveToUserSecrets: true })).toEqual({
      ...ids,
      answer: { type: "save", secret: "k" },
    });
  });

  it("answers a fields request only once every field has a value, keyed by name", () => {
    expect(
      secretRequestAnswerInput(login as never, {
        type: "save",
        values: { email: "a@acme.dev ", password: "pw" },
      }),
    ).toEqual({
      ...ids,
      answer: { type: "save", values: { email: "a@acme.dev", password: "pw" } },
    });
    expect(
      secretRequestAnswerInput(login as never, { type: "save", values: { email: "a@acme.dev" } }),
    ).toBe(null);
    // An unset field named like an Object.prototype member is empty, not that member.
    const named = { ...single, fields: [{ name: "constructor", label: "Key" }] } as const;
    expect(secretRequestAnswerInput(named as never, { type: "save", values: {} })).toBe(null);
  });
});

describe("secretRequestPrivacyNote", () => {
  it("does not promise to hide a value that the agent's commands can read", () => {
    expect(secretRequestPrivacyNote({})).toBe("Stored securely, never shown to the agent");
    expect(secretRequestPrivacyNote({ delivery: "file" })).not.toContain("never shown");
  });

  // Fork: a Moatless request carries `storage`.
  it("names the key a Moatless request saves to, and that the agent can read it", () => {
    const note = secretRequestPrivacyNote({
      storage: { key: "STRIPE_KEY", scope: "user", kind: "env" },
    });
    expect(note).toBe(
      "Kept out of chat, saved to your secrets as STRIPE_KEY, which this agent can read",
    );
    expect(
      secretRequestPrivacyNote({ storage: { key: "STRIPE_KEY", scope: "global", kind: "env" } }),
    ).toContain("the deployment's secrets");
    const task = { storage: { key: "K", scope: "task", kind: "env" } } as const;
    expect(secretRequestPrivacyNote(task)).toContain("moat secret run");
    expect(secretRequestPrivacyNote(task)).not.toContain("can read");
    expect(secretRequestPrivacyNote(task, undefined, true)).toBe(
      "Kept out of chat, saved to your secrets as K, which this agent can read from its next turn",
    );
  });
});

describe("secretRequestLink", () => {
  it.each([
    [
      "Open this link and sign in: https://a.dev/x?s=1. Then paste the code.",
      "https://a.dev/x?s=1",
    ],
    ["Open [https://a.dev/x?s=1](https://a.dev/x?s=1) and sign in.", "https://a.dev/x?s=1"],
    ["Open **https://a.dev/x?s=1** and sign in.", "https://a.dev/x?s=1"],
    ["Open https://a.dev or https://b.dev.", undefined],
    ["Paste the code the CLI printed.", undefined],
  ])("finds the one link in a reason: %s", (reason, href) => {
    expect(secretRequestLink({ reason })?.href).toBe(href);
  });
});

describe("secretRequestFailureMessage", () => {
  it("passes through server errors but hides anything that could echo the payload", () => {
    expect(
      secretRequestFailureMessage(new SecretRequestError({ reason: "already_answered" })),
    ).toBe("This secret request was already answered.");
    expect(secretRequestFailureMessage(new Error('Expected string, got "whsec_1"'))).toBe(
      "Could not answer the request. Try again.",
    );
    expect(secretRequestFailureMessage(undefined)).toBe("Could not answer the request. Try again.");
  });
});

describe("secretRequestSources", () => {
  const onePassword = SecretProviderId.make("1password");
  const providers = {
    [onePassword]: {
      kind: SecretProviderKind.make("one_password"),
      label: "1Password",
      config: { account: "my" },
    },
    [SecretProviderId.make("later")]: {
      kind: SecretProviderKind.make("from_a_newer_build"),
      label: "Later",
      config: {},
    },
  };

  it("answers with a reference only in the provider's syntax", () => {
    const [source] = secretRequestSources({ secretRequestReferences: true }, providers);
    if (source === undefined) throw new Error("expected a source");
    const item = {
      id: TurnItemId.make("item-1"),
      threadId: ThreadId.make("thread-1"),
      label: "Deploy token",
    };
    expect(
      secretRequestAnswerInput(item, {
        type: "reference",
        source,
        reference: " op://vault/item/field ",
      })?.answer,
    ).toEqual({
      type: "reference",
      reference: { provider: onePassword, reference: "op://vault/item/field" },
    });
    expect(
      secretRequestAnswerInput(item, { type: "reference", source, reference: "vault/item" }),
    ).toBeNull();
    // A reference answers one value, never a card with fields.
    const fields = [{ name: "password", label: "Password" }];
    expect(
      secretRequestAnswerInput(
        { ...item, fields },
        { type: "reference", source, reference: "op://vault/item/field" },
      ),
    ).toBeNull();
  });
});
