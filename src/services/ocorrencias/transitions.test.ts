import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { OccurrenceStatus } from "../../lib/domain";
import { applyCancel, applyStaffStatus, staffStatusCommand } from "./transitions";

const statuses = ["pendente", "em_analise", "resolvido", "cancelada"] as const;

function sqlStatus(current: OccurrenceStatus, target: OccurrenceStatus): OccurrenceStatus | null {
  if (target === "cancelada") return null;
  if (current === "cancelada") return null;
  if (current === target) return null;
  return target;
}

describe("staff status", () => {
  it("calls set_occurrence_status for the three active statuses and refuses Cancelada", () => {
    for (const status of ["pendente", "em_analise", "resolvido"] as const) {
      assert.deepEqual(staffStatusCommand(status), {
        rpc: "set_occurrence_status",
        status,
      });
    }
    assert.deepEqual(staffStatusCommand("cancelada"), { rpc: null });
  });

  it("keeps the same status, keeps Cancelada, and moves among the three", async () => {
    for (const current of statuses) {
      for (const target of statuses) {
        const calls: string[] = [];
        const result = await applyStaffStatus(
          {
            async setOccurrenceStatus(_id, status) {
              calls.push("set_occurrence_status");
              return sqlStatus(current, status);
            },
            async readStatus() {
              return current;
            },
          },
          10,
          target,
        );

        if (target === "cancelada") {
          assert.deepEqual(calls, []);
          assert.equal(result.ok, false);
          if (current === "cancelada") assert.equal(result.reason, "cancelada");
          continue;
        }

        assert.deepEqual(calls, ["set_occurrence_status"]);
        if (current === target) {
          assert.equal(result.ok, false);
          if (!result.ok) assert.equal(result.reason, "unchanged");
          assert.equal(result.status, current);
        } else if (current === "cancelada") {
          assert.equal(result.ok, false);
          if (!result.ok) assert.equal(result.reason, "cancelada");
        } else {
          assert.equal(result.ok, true);
          if (result.ok) assert.equal(result.status, target);
        }
      }
    }
  });
});

describe("cancel occurrence", () => {
  it("calls cancel_occurrence and refuses a race against Resolvido", async () => {
    const calls: string[] = [];
    const resolved = await applyCancel(
      {
        async cancelOccurrence() {
          calls.push("cancel_occurrence");
          return null;
        },
        async readStatus() {
          return "resolvido";
        },
      },
      4,
      "morador",
      7,
    );
    assert.deepEqual(calls, ["cancel_occurrence"]);
    assert.equal(resolved.ok, false);
    if (!resolved.ok) {
      assert.equal(resolved.reason, "resolvido");
      assert.equal(resolved.status, "resolvido");
    }

    const cancelled = await applyCancel(
      {
        async cancelOccurrence() {
          return "cancelada";
        },
        async readStatus() {
          return "cancelada";
        },
      },
      4,
      "administracao",
      null,
    );
    assert.equal(cancelled.ok, true);
  });
});
