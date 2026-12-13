import { expect, test, type Page } from "@playwright/test";

test.skip(!process.env.E2E_BASE_URL, "Start the production app and set E2E_BASE_URL.");

async function hydrated(page: Page, selector: string) {
  await page.waitForFunction(
    (css) => {
      const element = document.querySelector(css);
      return Boolean(element && Object.keys(element).some((key) => key.startsWith("__reactProps")));
    },
    selector,
  );
}

async function move(page: Page, from: string, to: string) {
  await page.getByRole("button", { name: from, exact: true }).click();
  await page.getByRole("button", { name: to }).click();
}

test("game review opens on the game board with accuracy, badges, book skip, arrows and move detail", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/play/local");
  await hydrated(page, "button");
  await page.getByRole("button", { name: "Start game" }).click();
  await hydrated(page, "[data-square=e2]");

  // Scholar's mate: three book moves, then four engine-rated moves.
  await move(page, "White pawn on e2", "e4, empty");
  await move(page, "Black pawn on e7", "e5, empty");
  await move(page, "White bishop on f1", "c4, empty");
  await move(page, "Black knight on b8", "c6, empty");
  await move(page, "White queen on d1", "h5, empty");
  await move(page, "Black knight on g8", "f6, empty");
  await move(page, "White queen on h5", "Black pawn on f7");

  await expect(page.getByRole("heading", { name: /Checkmate/ })).toBeVisible();
  await page.getByRole("button", { name: "Game review · free" }).click();

  // The review replaces the game layout: the board stays, the details go to the side panel.
  await expect(page.getByRole("heading", { name: "Game review" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Back to board" })).toBeVisible();
  const panel = page.locator("aside");

  // Accuracy appears for both players once the engine finishes.
  const accuracy = panel.getByRole("region", { name: "Accuracy" });
  await expect(accuracy).toBeVisible({ timeout: 30_000 });
  await expect(accuracy.getByText("accuracy")).toHaveCount(2);
  await expect(accuracy.getByText(/^\d+(\.\d)?%$/)).toHaveCount(2, { timeout: 30_000 });

  // Book moves are rated without a search and show a book badge, not a letter.
  const moveList = panel.getByRole("region", { name: "Move list" });
  await expect(moveList.getByRole("button")).toHaveCount(7);
  await expect(moveList.getByText("Book move", { exact: true })).toHaveCount(3);
  await expect(moveList.locator("svg")).toHaveCount(3);

  // A rated move shows the engine's best move and a badge on the board.
  await moveList.getByRole("button", { name: /Qxf7#/ }).click();
  await expect(panel.getByText("Engine best:")).toBeVisible();
  // The badge sits on the corner of the square the move landed on.
  const boardBadge = page.locator('span[class*="z-20"] [role="img"]');
  await expect(boardBadge).toHaveCount(1);
  await expect(boardBadge).toHaveAttribute("aria-label", /Best|Brilliant|Great|Excellent|Good/);
  await expect(panel.getByText(/^Evaluation after the move:/)).toBeVisible();

  // `<` and `>` step through every move.
  await expect(panel.getByText("7 of 7")).toBeVisible();
  await page.getByRole("button", { name: "Previous move" }).click();
  await expect(panel.getByText("6 of 7")).toBeVisible();
  await expect(page.locator('span[class*="z-20"] [role="img"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Next move" }).click();
  await expect(panel.getByText("7 of 7")).toBeVisible();

  // A book move says the engine skipped it.
  await moveList.getByRole("button").filter({ hasText: "e4" }).first().click();
  await expect(panel.getByText(/known opening line/)).toBeVisible();
  await expect(panel.getByText("Engine best:")).toHaveCount(0);
});
