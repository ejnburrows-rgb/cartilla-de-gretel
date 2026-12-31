import { expect, test } from "@playwright/test";

const keepers = [
  { path: "/cartilla/juego/cow-game-m", label: "Vaca mu" },
  { path: "/cartilla/juego/payaso-chano-ss", label: "Comprobar", beforeChano: "Sombrilla: comprobar la palabra" },
  { path: "/cartilla/juego/mariposas-p", label: "Mariposa: comprobar la palabra" },
  { path: "/cartilla/juego/palabras-minuto-p", label: "Empezar 1 minuto" },
  { path: "/cartilla/practica?family=1&lesson=9&activity=piano", label: "Comenzar micrófono" },
] as const;

const retired = [
  "vocal-a", "fonetica-p", "rima-p", "dibujos-o",
  "silabas-o", "silabas-m", "silabas-p", "completar-palabras", "constructor",
];

for (const keeper of keepers) {
  test(`${keeper.path} still opens`, async ({ page }) => {
    await page.goto(keeper.path, { waitUntil: "commit" });
    const control = page.getByRole("button", { name: keeper.label, exact: true });
    await expect("beforeChano" in keeper
      ? control.or(page.getByRole("button", { name: keeper.beforeChano, exact: true }))
      : control).toBeVisible({ timeout: 60_000 });
  });
}

for (const slug of retired) {
  test(`retired game path stays unavailable: ${slug}`, async ({ page }) => {
    await page.goto(`/cartilla/juego/${slug}`, { waitUntil: "commit" });
    await expect(page.getByText("Juego no encontrado.")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole("link", { name: "Volver a práctica" })).toHaveAttribute("href", "/cartilla/practica");
  });
}
