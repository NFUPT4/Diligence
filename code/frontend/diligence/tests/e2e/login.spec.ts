import { test, expect} from "@playwright/test";

// 每个用例执行前，都先进入登录页，隔离用例，互不影响
test.beforeEach(async ({ page }) => {
    await page.goto("/auth");
});

// 1. 正常登录用例
test("正常登录：有效工号密码登录成功，跳转至主页", async ({ page }) => {
    // Mock登录接口：正确凭证返回成功，不依赖真实后端
    await page.route("/api/v1/auth/login", async route => {
        const request = route.request();
        const postData = request.postDataJSON().data;
        // 模拟正确的工号密码校验
        if (postData.username === "EXP20260001" && postData.password === "Aa123456") {
            await route.fulfill({
                status: 200,
                json: {
                    code: 0,
                    data: { token: "mock_token", username: "测试用户" },
                    msg: "登录成功"
                }
            });
            return;
        }
        // 其他情况走默认（错误用例处理）
        route.continue();
    });

    // 输入有效工号和密码
    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("Aa123456");

    // 点击登录
    await page.getByTestId("login-btn").click();

    // 跳转至主页 /
    await expect(page).toHaveURL("/");
});

// 2. 错误凭据用例
test("错误凭据：无效密码登录", async ({ page }) => {
    // 拦截登录接口
    await page.route("/api/v1/auth/login", async route => {
        await route.fulfill({
            status: 401,
            json: { code: 401, msg: "登录失败，请检查员工号和密码!" }
        });
    });

    await page.goto("/auth");

    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("Aa142453423");

    await page.getByTestId("login-btn").click();

    await expect(page).toHaveURL("/auth", { timeout: 5000 });
});

// 3. 表单验证用例
test("表单验证：空工号/空密码，出现校验错误提示且按钮禁用", async ({ page }) => {
    // 场景1：空工号 + 空密码

    // 手动触发工号输入框的失焦，产生校验错误
    await page.getByTestId("username-input").focus();
    await page.getByTestId("username-input").blur();

    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入员工号", { timeout: 3000 });

    // 手动触发密码输入框的失焦
    await page.getByTestId("password-input").focus();
    await page.getByTestId("password-input").blur();

    await expect(page.locator(".el-form-item__error").nth(1)).toHaveText("请输入密码", { timeout: 3000 });

    // 按钮应为禁用状态
    await expect(page.getByTestId("login-btn")).toBeDisabled();

    // 停留在登录页
    await expect(page).toHaveURL("/auth");

    // 场景2：有工号，空密码

    await page.getByTestId("username-input").fill("EXP20260001");
    // 失焦触发工号校验（合法，无错误）
    await page.getByTestId("username-input").blur();
    // 密码框失焦触发“请输入密码”错误
    await page.getByTestId("password-input").focus();
    await page.getByTestId("password-input").blur();

    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入密码", { timeout: 3000 });

    await expect(page.getByTestId("login-btn")).toBeDisabled();

    // 场景3：空工号，有密码

    await page.getByTestId("username-input").fill("");
    await page.getByTestId("username-input").blur();

    await page.getByTestId("password-input").fill("Aa123456");
    await page.getByTestId("password-input").blur();

    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入员工号", { timeout: 3000 });

    await expect(page.getByTestId("login-btn")).toBeDisabled();
});

// 4. 未登录访问主页用例
test("未登录访问主页：清除storage后直接访问主页，重定向到登录页/auth", async ({ page }) => {
    // 步骤1：清除所有本地存储，模拟未登录状态
    await page.context().clearCookies();
    await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    // 步骤2：直接访问主页 /
    await page.goto("/");

    // 验证：重定向到登录页 /auth
    await expect(page).toHaveURL("/auth");
});
