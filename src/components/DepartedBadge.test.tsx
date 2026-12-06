import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DepartedBadge } from "./DepartedBadge";
import { I18nProvider } from "../i18n";
import type { BoardRow } from "../lib/board";

/** design.md §4 시나리오 — I18nProvider 감싸 렌더 (jsdom, vite.config test 설정 재사용) */
function renderBadge(row: Pick<BoardRow, "deltaMin" | "status">) {
  return render(
    <I18nProvider>
      <DepartedBadge row={row} />
    </I18nProvider>,
  );
}

describe("DepartedBadge (011 REQ-BOARD-10)", () => {
  afterEach(cleanup);
  beforeEach(() => {
    localStorage.removeItem("unistbusinfo.lang");
  });

  it("지난 scheduled 행에 '출발'을 표시한다", () => {
    renderBadge({ deltaMin: -2, status: "scheduled" });
    expect(screen.getByText("출발")).toBeTruthy();
  });

  it("출발 분(deltaMin 0) origin-wait 행에도 표시한다", () => {
    renderBadge({ deltaMin: 0, status: "origin-wait" });
    expect(screen.getByText("출발")).toBeTruthy();
  });

  it("미래 행(deltaMin > 0)에는 표시하지 않는다", () => {
    renderBadge({ deltaMin: 5, status: "scheduled" });
    expect(screen.queryByText("출발")).toBeNull();
  });

  it("approaching 행은 deltaMin 0이어도 표시하지 않는다 (방어 게이트)", () => {
    renderBadge({ deltaMin: 0, status: "approaching" });
    expect(screen.queryByText("출발")).toBeNull();
  });

  it("estimate 행(513 도착예상)은 지난 시각이어도 표시하지 않는다", () => {
    renderBadge({ deltaMin: -2, status: "estimate" });
    expect(screen.queryByText("출발")).toBeNull();
  });

  it("EN 모드에서는 'Departed'로 표시한다", () => {
    localStorage.setItem("unistbusinfo.lang", "en");
    renderBadge({ deltaMin: -2, status: "scheduled" });
    expect(screen.getByText("Departed")).toBeTruthy();
  });
});
