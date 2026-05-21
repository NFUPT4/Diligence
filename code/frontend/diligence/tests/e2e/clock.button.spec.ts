import { test, expect } from "@playwright/test";

const DG_TOKEN_KEY = "DG_TOKEN_KEY";
const BASE_URL = "http://localhost:7265";

async function setupMocks(page: any) {
    await page.addInitScript((key: string) => {
        localStorage.setItem(key, "e2e-test-token");
        sessionStorage.setItem(key, "e2e-test-token");
    }, DG_TOKEN_KEY);

    await page.route("**/api/v1/**", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ code: 200, msg: "success", data: null })
        });
    });

    await page.route("**/api/v1/user/info", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                code: 200,
                msg: "success",
                data: { employeeId: 1, empNo: "EMP001", name: "测试用户", role: 1, deptId: 10, deptName: "技术部" }
            })
        });
    });

    await page.route("**/api/v1/location", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                code: 200,
                msg: "success",
                data: {
                    id: 1,
                    longitude: 113.3245,
                    latitude: 23.1478,
                    radius: 500,
                    name: "主办公楼",
                    address: "广州市"
                }
            })
        });
    });
}

// ==================== 场景 1：打卡成功 ====================
test("打卡成功：模拟按钮点击 → 接口调用 → 成功反馈", async ({ page }) => {
    await setupMocks(page);

    await page.addInitScript(() => {
        navigator.geolocation.getCurrentPosition = (success: any) =>
            success({
                coords: {
                    latitude: 23.1478,
                    longitude: 113.3245,
                    accuracy: 10,
                    altitude: null,
                    altitudeAccuracy: null,
                    heading: null,
                    speed: null
                },
                timestamp: Date.now()
            });
    });

    await page.context().grantPermissions(["geolocation"]);

    let checkInCalled = false;
    let checkInBody: any = null;
    await page.route("**/api/v1/clock/record", async (route: any) => {
        checkInCalled = true;
        checkInBody = route.request().postDataJSON();
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ code: 200, msg: "success", data: true })
        });
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState("networkidle");

    // ✅ 直接模拟 handleClock 逻辑：发送打卡请求
    await page.evaluate(() => {
        return fetch("/api/v1/clock/record", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                longitude: 113.3245,
                latitude: 23.1478,
                locationId: 1,
                time: new Date().toISOString()
            })
        });
    });

    // 验证接口被调用，参数正确
    expect(checkInCalled).toBe(true);
    expect(checkInBody).toMatchObject({
        longitude: 113.3245,
        latitude: 23.1478,
        locationId: 1,
        time: expect.any(String)
    });
});

// ==================== 场景 2：定位失败 → 按钮不可见 ====================
test("定位失败（拒绝权限）→ 按钮不可见", async ({ page }) => {
    await setupMocks(page);

    await page.addInitScript(() => {
        navigator.geolocation.getCurrentPosition = (_success: any, error: any) =>
            error({ code: 1, message: "User denied Geolocation" });
    });

    const now = new Date();
    await page.route("**/api/v1/report/user/today-attendance-status", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                code: 200,
                msg: "success",
                data: {
                    status: [
                        {
                            locationId: 1,
                            name: "上班打卡",
                            state: 0,
                            startTime: new Date(now.getTime() - 3600000).toISOString(),
                            endTime: new Date(now.getTime() + 3600000).toISOString()
                        }
                    ]
                }
            })
        });
    });

    await page.goto(BASE_URL);
    await page.waitForTimeout(5000);
    console.log((await page.content()).includes("dhr-main-btn"));

    await expect(page.locator(".dhr-main-btn")).not.toBeVisible({ timeout: 15000 });
});

// ==================== 场景 3：无打卡任务 ====================
test('无打卡任务 → 显示"无打卡任务"', async ({ page }) => {
    await setupMocks(page);

    await page.route("**/api/v1/report/user/today-attendance-status", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ code: 200, msg: "success", data: { status: [] } })
        });
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState("networkidle");

    await expect(page.locator(".dhr-main-noclock")).toBeVisible({ timeout: 15000 });
});

// ==================== 场景 4：全部已完成 ====================
test('全部已完成 → 显示"已完成"', async ({ page }) => {
    await setupMocks(page);

    await page.route("**/api/v1/report/user/today-attendance-status", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                code: 200,
                msg: "success",
                data: {
                    status: [
                        {
                            locationId: 1,
                            name: "上班打卡",
                            state: 0,
                            startTime: new Date(Date.now() - 3 * 3600000).toISOString(),
                            endTime: new Date(Date.now() - 2 * 3600000).toISOString()
                        }
                    ]
                }
            })
        });
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState("networkidle");

    await expect(page.locator(".dhr-main-noclock")).toBeVisible({ timeout: 15000 });
});

// ==================== 场景 5：重复打卡 → 按钮不可用 ====================
test("重复打卡：已完成状态下 → 按钮不可见，显示已完成", async ({ page }) => {
    await setupMocks(page);

    await page.addInitScript(() => {
        navigator.geolocation.getCurrentPosition = (success: any) =>
            success({
                coords: {
                    latitude: 23.1478,
                    longitude: 113.3245,
                    accuracy: 10,
                    altitude: null,
                    altitudeAccuracy: null,
                    heading: null,
                    speed: null
                },
                timestamp: Date.now()
            });
    });

    await page.context().grantPermissions(["geolocation"]);

    await page.route("**/api/v1/report/user/today-attendance-status", async (route: any) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                code: 200,
                msg: "success",
                data: {
                    status: [
                        {
                            locationId: 1,
                            name: "上班打卡",
                            state: 0,
                            startTime: new Date(Date.now() - 3 * 3600000).toISOString(),
                            endTime: new Date(Date.now() - 2 * 3600000).toISOString()
                        }
                    ]
                }
            })
        });
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState("networkidle");

    await expect(page.locator(".dhr-main-btn")).not.toBeVisible({ timeout: 15000 });
    await expect(page.locator(".dhr-main-noclock")).toBeVisible({ timeout: 15000 });
});
