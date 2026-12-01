import { EnvironmentId } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { parseMoatlessThreadHref } from "./moatlessThreadHref";

const ORIGIN = "https://moatless.example.com";
const TASK = "60040382-7be1-41b6-ae45-06255c3bedec";
const ENV = EnvironmentId.make("moatless-65e765221f33baf0");

describe("parseMoatlessThreadHref", () => {
  it("reads a task URL as a thread in the message's environment", () => {
    expect(parseMoatlessThreadHref(`${ORIGIN}/tasks/${TASK}`, ENV, ORIGIN)).toEqual({
      environmentId: null,
      threadId: TASK,
    });
    expect(parseMoatlessThreadHref(`${ORIGIN}/tasks/${TASK.toUpperCase()}/`, null, ORIGIN)).toEqual(
      { environmentId: null, threadId: TASK },
    );
  });

  it("reads a thread route URL only for the message's environment", () => {
    expect(parseMoatlessThreadHref(`${ORIGIN}/${ENV}/${TASK}`, ENV, ORIGIN)).toEqual({
      environmentId: ENV,
      threadId: TASK,
    });
    expect(
      parseMoatlessThreadHref(`${ORIGIN}/${ENV}/${TASK}`, EnvironmentId.make("other"), ORIGIN),
    ).toBeNull();
    expect(parseMoatlessThreadHref(`${ORIGIN}/${ENV}/${TASK}`, null, ORIGIN)).toBeNull();
  });

  it("leaves app routes, other origins and other paths as ordinary links", () => {
    expect(parseMoatlessThreadHref(`${ORIGIN}/settings/general`, ENV, ORIGIN)).toBeNull();
    expect(
      parseMoatlessThreadHref(`https://elsewhere.example.com/tasks/${TASK}`, ENV, ORIGIN),
    ).toBeNull();
    expect(parseMoatlessThreadHref(`${ORIGIN}/tasks/not-a-task`, ENV, ORIGIN)).toBeNull();
    expect(parseMoatlessThreadHref(`${ORIGIN}/tasks/${TASK}?tab=diff`, ENV, ORIGIN)).toBeNull();
    expect(parseMoatlessThreadHref(`${ORIGIN}/api/v1/tasks/${TASK}`, ENV, ORIGIN)).toBeNull();
    expect(parseMoatlessThreadHref(`${ORIGIN}/tasks/${TASK}`, ENV, null)).toBeNull();
    expect(parseMoatlessThreadHref("not a url", ENV, ORIGIN)).toBeNull();
  });
});
