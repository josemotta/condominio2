import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canCancelOccurrence,
  canChangeStatus,
  canRemoveComment,
} from "./predicates";

const resident = { kind: "morador" as const, residentId: 7 };
const other = { kind: "morador" as const, residentId: 8 };
const staff = { kind: "administracao" as const };

describe("canChangeStatus", () => {
  it("shows the control only to staff and never on a cancelled occurrence", () => {
    assert.equal(canChangeStatus(staff, "pendente"), true);
    assert.equal(canChangeStatus(staff, "em_analise"), true);
    assert.equal(canChangeStatus(staff, "resolvido"), true);
    assert.equal(canChangeStatus(staff, "cancelada"), false);
    assert.equal(canChangeStatus(resident, "pendente"), false);
  });
});

describe("canCancelOccurrence", () => {
  it("allows only the author, and only while pending or under analysis", () => {
    assert.equal(
      canCancelOccurrence(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      true
    );
    assert.equal(
      canCancelOccurrence(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "em_analise",
      }),
      true
    );
    assert.equal(
      canCancelOccurrence(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "resolvido",
      }),
      false
    );
    assert.equal(
      canCancelOccurrence(other, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      false
    );
    assert.equal(
      canCancelOccurrence(staff, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      false
    );
    assert.equal(
      canCancelOccurrence(staff, {
        authorKind: "administracao",
        residentId: null,
        status: "em_analise",
      }),
      true
    );
    assert.equal(
      canCancelOccurrence(resident, {
        authorKind: "administracao",
        residentId: null,
        status: "pendente",
      }),
      false
    );
  });
});

describe("canRemoveComment", () => {
  it("allows only the author, and only while pending or under analysis", () => {
    assert.equal(
      canRemoveComment(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      true
    );
    assert.equal(
      canRemoveComment(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "em_analise",
      }),
      true
    );
    assert.equal(
      canRemoveComment(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "resolvido",
      }),
      false
    );
    assert.equal(
      canRemoveComment(resident, {
        authorKind: "morador",
        residentId: 7,
        status: "cancelada",
      }),
      false
    );
    assert.equal(
      canRemoveComment(other, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      false
    );
    assert.equal(
      canRemoveComment(staff, {
        authorKind: "morador",
        residentId: 7,
        status: "pendente",
      }),
      false
    );
    assert.equal(
      canRemoveComment(staff, {
        authorKind: "administracao",
        residentId: null,
        status: "pendente",
      }),
      true
    );
    assert.equal(
      canRemoveComment(resident, {
        authorKind: "administracao",
        residentId: null,
        status: "pendente",
      }),
      false
    );
  });
});
