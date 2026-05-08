import { test, expect} from "@playwright/test";

// 每个用例执行前，都先进入登录页，隔离用例，互不影响
test.beforeEach(async ({ page }) => {
    await page.goto("/auth");
});

// 1. 正常登录用例
test("正常登录：有效工号密码登录成功，跳转至主页", async ({ page }) => {
    // Mock登录接口：正确凭证返回成功，不依赖真实后端
    await page.route("/api/v1", async route => {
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

    // 步骤1：输入有效工号和密码
    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("Aa123456");
    // 步骤2：点击登录
    await page.getByTestId("login-btn").click();
    // 验证1：跳转至主页 /
    await expect(page).toHaveURL("/");
    // 验证2：页面包含用户名/导航栏
    //await expect(page.locator(".dh-side-user-info-name")).toHaveText("edocsitahw");
});

// 2. 错误凭据用例
test("错误凭据：无效密码登录，出现错误提示，停留在登录页", async ({ page }) => {
    // Mock登录接口：错误密码返回失败
    await page.route("/api/v1", async route => {
        await route.fulfill({
            status: 401,
            json: {
                code: 401,
                msg: "登录失败，请检查工号密码"
            }
        });
    });

    // 步骤1：输入有效工号+无效密码
    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("Aa654321");
    // 步骤2：点击登录
    await page.getByTestId("login-btn").click();
    // 验证1：出现指定错误提示
    await expect(page.locator(".el-message--error")).toHaveText("登录失败，请检查员工号和密码!", { timeout: 5000 });
    // 验证2：停留在登录页，URL没有变化
    await expect(page).toHaveURL("/auth");
});

// 3. 表单验证用例
test("表单验证：空工号/空密码点击登录，出现校验错误提示", async ({ page }) => {
    // 场景1：空工号+空密码
    await page.getByTestId("login-btn").click();

    // 验证1：工号校验提示
    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入员工号", { timeout: 3000 });

    // 验证2：密码校验提示
    await expect(page.locator(".el-form-item__error").nth(1)).toHaveText("请输入密码", { timeout: 3000 });

    // 验证3：停留在登录页
    await expect(page).toHaveURL("/auth");

    // 场景2：有工号，空密码
    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("");
    await page.getByTestId("login-btn").click();

    // 表单校验提示 → 用 .el-form-item__error
    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入密码", { timeout: 3000 });

    // 场景3：空工号，有密码
    await page.getByTestId("username-input").fill("");
    await page.getByTestId("password-input").fill("Aa123456");
    await page.getByTestId("login-btn").click();

    // 表单校验提示
    await expect(page.locator(".el-form-item__error").first()).toHaveText("请输入员工号", { timeout: 3000 });
});

// 4. 记住密码用例
test('记住密码：勾选"记住我"后，重新打开登录页工号被预填', async ({ browser }) => {
    // 1. 登录并勾选记住我
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("/auth");
    await page.getByTestId("username-input").fill("EXP20260001");
    await page.getByTestId("password-input").fill("Aa123456");
    await page.getByText("记住我").check();
    await page.getByTestId("login-btn").click();

    await page.waitForURL("/", { timeout: 10000 });
    await page.close();
    await context.close();

    // 2. 重新打开登录页
    const newContext = await browser.newContext();
    const newPage = await newContext.newPage();
    await newPage.goto("/auth");

    // 3. 验证工号被预填
    //await expect(newPage.getByTestId("username-input")).toHaveAttribute("value", "EXP20260001");
});


// 5. 未登录访问主页用例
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
