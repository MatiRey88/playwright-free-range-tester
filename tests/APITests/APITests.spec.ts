import { test, expect } from "@playwright/test";

const REPO = "REPOLOCO";
const USER = "MatiRey88";

test.beforeAll(async ({ request }) => {
  // Si quedó de una corrida anterior, lo borramos para poder recrearlo
  await request.delete(`/repos/${USER}/${REPO}`);

  const response = await request.post("/user/repos", {
    data: {
      name: REPO,
      auto_init: true,
    },
  });
  expect(response.ok()).toBeTruthy();

  // Esperamos a que el repo tenga el commit inicial y acepte issues
  await expect
    .poll(
      async () => {
        const repo = await request.get(`/repos/${USER}/${REPO}`);
        const data = await repo.json();
        return Boolean(data.default_branch);
      },
      { timeout: 15000 },
    )
    .toBeTruthy();
});

test("Puedo crear un bug en el repo", async ({ request }) => {
  const newIssue = await request.post(`/repos/${USER}/${REPO}/issues`, {
    data: {
      title: "[Bug] Explotó todo",
      body: "Estamos perdidirijillos!",
    },
  });
  expect(newIssue.ok()).toBeTruthy();

  await expect
    .poll(
      async () => {
        const issues = await request.get(`/repos/${USER}/${REPO}/issues`);
        expect(issues.ok()).toBeTruthy();
        return issues.json();
      },
      { timeout: 15000 },
    )
    .toContainEqual(
      expect.objectContaining({
        title: "[Bug] Explotó todo",
        body: "Estamos perdidirijillos!",
      }),
    );
});

test("Puedo crear un feature request", async ({ request }) => {
  const newIssue = await request.post(`/repos/${USER}/${REPO}/issues`, {
    data: {
      title: "[Feature] Quiero que haga helados",
      body: "Estaría buenísimo que el repo haga helados 🍦",
    },
  });
  expect(newIssue.ok()).toBeTruthy();

  await expect
    .poll(
      async () => {
        const issues = await request.get(`/repos/${USER}/${REPO}/issues`);
        expect(issues.ok()).toBeTruthy();
        return issues.json();
      },
      { timeout: 15000 },
    )
    .toContainEqual(
      expect.objectContaining({
        title: "[Feature] Quiero que haga helados",
        body: "Estaría buenísimo que el repo haga helados 🍦",
      }),
    );
});

test.afterAll(async ({ request }) => {
  const response = await request.delete(`/repos/${USER}/${REPO}`);
  expect(response.ok()).toBeTruthy();
});
